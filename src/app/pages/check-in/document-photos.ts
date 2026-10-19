import { HttpEventType } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import {
  DOCUMENT_UPLOAD_CONTENT_TYPES,
  DOCUMENT_UPLOAD_MAX_BYTES,
  DOCUMENTS_PER_GUEST_MAX,
  type DocumentSide,
  type GuestCheckIn,
  type GuestDocumentImage,
  type GuestPerson,
} from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import type { Subscription } from 'rxjs';
import { toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { Formatter } from '../../core/format/formatter';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { StayContext } from '../../core/stay/stay-context';
import { Button } from '../../ui/button';
import { DialogService } from '../../ui/dialog';
import { CheckInStore } from './check-in-store';
import { DocumentImageError, formatMegabytes, prepareDocumentImage } from './document-image';

type SlotStatus = 'idle' | 'preparing' | 'uploading' | 'failed';

interface Slot {
  readonly status: SlotStatus;
  readonly percent: number;
  readonly error: string | null;
  /** The prepared photo, kept in memory for a retry and the preview; never stored. */
  readonly blob: Blob | null;
  readonly preview: string | null;
}

const IDLE: Slot = { status: 'idle', percent: 0, error: null, blob: null, preview: null };
const ACCEPT = DOCUMENT_UPLOAD_CONTENT_TYPES.join(',');

/**
 * Photos of one guest's travel document: a slot per side the document needs,
 * each with "Take photo" (rear camera) and "Choose file", a preview, upload
 * progress, retry, replace and remove.
 */
@Component({
  selector: 'app-document-photos',
  imports: [Button, NgIcon, TranslatePipe],
  host: { class: 'block' },
  templateUrl: './document-photos.html',
})
export class DocumentPhotos {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly dialogs = inject(DialogService);
  private readonly store = inject(CheckInStore);
  private readonly stayContext = inject(StayContext);
  private readonly format = inject(Formatter);

  readonly guest = input.required<GuestPerson>();
  readonly sides = input.required<readonly DocumentSide[]>();
  readonly editable = input(true);
  /** The document type decides the sides and has not been chosen yet. */
  readonly needsType = input(false);

  protected readonly accept = ACCEPT;
  private readonly slots = signal<Readonly<Partial<Record<DocumentSide, Slot>>>>({});
  private readonly uploads = new Map<DocumentSide, Subscription>();
  protected readonly announcement = signal('');

  /** Sides to show: those the document needs, plus any already uploaded (so they can be removed). */
  protected readonly shown = computed(() => {
    const sides = new Set<DocumentSide>(this.sides());
    for (const document of this.guest().documents) sides.add(document.side);
    return [...sides];
  });

  protected readonly atLimit = computed(
    () => this.guest().documents.length >= DOCUMENTS_PER_GUEST_MAX,
  );

  protected readonly limitText = this.i18n.plural(
    'checkIn.documents.limit',
    DOCUMENTS_PER_GUEST_MAX,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const upload of this.uploads.values()) upload.unsubscribe();
      for (const slot of Object.values(this.slots()))
        if (slot?.preview) URL.revokeObjectURL(slot.preview);
    });
  }

  protected slot(side: DocumentSide): Slot {
    return this.slots()[side] ?? IDLE;
  }

  protected uploaded(side: DocumentSide): GuestDocumentImage | null {
    const matching = this.guest().documents.filter((d) => d.side === side);
    return matching.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))[0] ?? null;
  }

  protected sideKey(side: DocumentSide) {
    return `checkIn.documents.sides.${side}` as const;
  }

  /** When the photo was uploaded, like every time in the portal in the property's time zone. */
  protected uploadedAt(document: GuestDocumentImage): string {
    const zone =
      this.stayContext.stay.value()?.property.timezone ??
      Intl.DateTimeFormat().resolvedOptions().timeZone;
    return this.format.instant(document.uploadedAt, zone);
  }

  protected async picked(side: DocumentSide, event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.update(side, { ...IDLE, status: 'preparing' });
    this.announcement.set(this.i18n.t('checkIn.documents.preparing'));
    try {
      const blob = await prepareDocumentImage(file);
      this.replacePreview(side, blob);
      this.upload(side, blob);
    } catch (error) {
      const message =
        error instanceof DocumentImageError && error.problem === 'wrong_type'
          ? this.i18n.t('checkIn.documents.wrongType')
          : this.i18n.t('checkIn.documents.tooLarge', {
              size: formatMegabytes(
                this.i18n.locale,
                DOCUMENT_UPLOAD_MAX_BYTES,
                this.i18n.localeFallback,
              ),
            });
      this.update(side, { ...this.slot(side), status: 'failed', error: message, blob: null });
    }
  }

  protected retry(side: DocumentSide): void {
    const blob = this.slot(side).blob;
    if (blob) this.upload(side, blob);
  }

  protected async remove(document: GuestDocumentImage): Promise<void> {
    const confirmed = await this.dialogs.confirm({
      heading: this.i18n.t('checkIn.documents.removeConfirm.title'),
      message: this.i18n.t('checkIn.documents.removeConfirm.text'),
      confirmLabel: this.i18n.t('checkIn.documents.removeConfirm.action'),
      tone: 'danger',
    });
    if (!confirmed) return;
    try {
      this.store.set(await this.api.removeDocument(this.guest().id, document.id));
      this.replacePreview(document.side, null);
      this.update(document.side, IDLE);
      void this.stayContext.refresh();
    } catch (error) {
      this.update(document.side, {
        ...this.slot(document.side),
        status: 'failed',
        error: this.i18n.t(errorTextKey(toApiError(error))),
      });
    }
  }

  private upload(side: DocumentSide, blob: Blob): void {
    const guestId = this.guest().id;
    const previous = this.uploaded(side);
    this.uploads.get(side)?.unsubscribe();
    this.update(side, { ...this.slot(side), status: 'uploading', percent: 0, error: null, blob });
    const subscription = this.api.uploadDocument(guestId, side, blob).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          const percent = Math.min(99, Math.round((event.loaded / event.total) * 100));
          this.update(side, { ...this.slot(side), percent });
        } else if (event.type === HttpEventType.Response && event.body) {
          void this.finish(side, event.body, previous);
        }
      },
      error: (error: unknown) => {
        this.update(side, {
          ...this.slot(side),
          status: 'failed',
          error: this.i18n.t(errorTextKey(toApiError(error))),
        });
      },
    });
    this.uploads.set(side, subscription);
  }

  /** Stores the new check-in; a replaced photo is deleted only once its successor is safe. */
  private async finish(
    side: DocumentSide,
    checkIn: GuestCheckIn,
    previous: GuestDocumentImage | null,
  ): Promise<void> {
    this.store.set(checkIn);
    this.update(side, {
      ...this.slot(side),
      status: 'idle',
      percent: 100,
      error: null,
      blob: null,
    });
    this.announcement.set(
      this.i18n.t('checkIn.documents.uploadedMessage', { side: this.i18n.t(this.sideKey(side)) }),
    );
    const guest = checkIn.guests.find((g) => g.id === this.guest().id);
    if (previous && guest?.documents.some((d) => d.id === previous.id)) {
      try {
        this.store.set(await this.api.removeDocument(guest.id, previous.id));
      } catch {
        // The old photo stays next to the new one; the guest can remove it by hand.
      }
    }
    void this.stayContext.refresh();
  }

  private replacePreview(side: DocumentSide, blob: Blob | null): void {
    const old = this.slot(side).preview;
    if (old) URL.revokeObjectURL(old);
    this.update(side, { ...this.slot(side), preview: blob ? URL.createObjectURL(blob) : null });
  }

  private update(side: DocumentSide, slot: Slot): void {
    this.slots.update((slots) => ({ ...slots, [side]: slot }));
  }
}
