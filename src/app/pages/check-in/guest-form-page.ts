import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import type {
  DocumentType,
  FieldError,
  GuestFieldKey,
  GuestFormField,
  GuestPerson,
} from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import type { Subscription } from 'rxjs';
import { focusQuietly } from '../../core/a11y/page-focus';
import { type ApiError, toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { localDateIn } from '../../core/format/format';
import { I18n, TranslatePipe, TranslatePluralPipe } from '../../core/i18n/i18n';
import { StayContext } from '../../core/stay/stay-context';
import { LoadError } from '../../shell/load-error';
import { Callout } from '../../ui/callout';
import { Button } from '../../ui/button';
import { Field } from '../../ui/field';
import { SelectInput, TextInput } from '../../ui/form-controls';
import { Skeleton } from '../../ui/skeleton';
import { applyServerErrors, focusFirstInvalid } from '../../ui/validation';
import { guestFieldPath } from './check-in-errors';
import { CheckInStore } from './check-in-store';
import { DocumentPhotos } from './document-photos';
import {
  applyNationality,
  autocapitalizeFor,
  autocompleteFor,
  buildGuestForm,
  documentSides,
  type GuestForm,
  hiddenByNationality,
  personalData,
} from './guest-fields';
import { guestLabel } from './guest-label';

/**
 * `/stay/check-in/guests/:guestId`: one guest's form, built from the fields
 * the API asks for (the jurisdiction decides which; the portal only labels
 * them in the guest's language), then their document photos. "Save and
 * continue" stores the form and moves on to the next guest or the review.
 */
@Component({
  selector: 'app-guest-form-page',
  imports: [
    Button,
    Callout,
    DocumentPhotos,
    Field,
    LoadError,
    NgIcon,
    ReactiveFormsModule,
    RouterLink,
    SelectInput,
    Skeleton,
    TextInput,
    TranslatePipe,
    TranslatePluralPipe,
  ],
  templateUrl: './guest-form-page.html',
})
export class GuestFormPage {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly router = inject(Router);
  private readonly stayContext = inject(StayContext);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly announcer = inject(LiveAnnouncer);
  protected readonly store = inject(CheckInStore);

  readonly guestId = input.required<string>();

  protected readonly checkIn = this.store.checkIn.value;
  protected readonly person = computed(() => {
    this.checkIn();
    return this.store.guest(this.guestId());
  });
  protected readonly name = computed(() => {
    const person = this.person();
    if (!person) return '';
    return guestLabel(this.i18n, person, this.store.guests().indexOf(person));
  });
  protected readonly editable = computed(() => this.checkIn()?.editable ?? false);

  protected readonly form = signal<GuestForm | null>(null);
  protected readonly documentType = signal<DocumentType | ''>('');
  /** The nationality chosen in the form; the property's country hides foreign-only fields. */
  private readonly nationality = signal('');
  protected readonly dirty = signal(false);
  protected readonly saving = signal(false);
  protected readonly invalidCount = signal(0);
  protected readonly saveError = signal<ApiError | null>(null);
  protected readonly photosNeeded = signal(false);
  protected readonly status = signal('');

  protected readonly countries = this.i18n.countries();
  protected readonly today = localDateIn(Intl.DateTimeFormat().resolvedOptions().timeZone);

  protected readonly visibleFields = computed(() =>
    (this.person()?.fields ?? []).filter(
      (field) => !hiddenByNationality(field, this.nationality()),
    ),
  );
  protected readonly hasTypeField = computed(
    () => this.person()?.fields.some((f) => f.key === 'documentType') ?? false,
  );
  protected readonly sides = computed(() =>
    documentSides(this.documentType(), this.hasTypeField()),
  );
  protected readonly saveErrorText = computed(() => {
    const error = this.saveError();
    return error ? this.i18n.t(errorTextKey(error)) : null;
  });

  private builtFor: string | null = null;
  private formEvents: Subscription | null = null;

  constructor() {
    this.store.ensureLoaded();

    // Build the form once per guest. Later updates of the check-in (a photo
    // uploaded, a save) must not reset what the guest is typing.
    effect(() => {
      const person = this.person();
      if (!person || person.id === this.builtFor) return;
      this.builtFor = person.id;
      this.setUp(person);
    });

    inject(DestroyRef).onDestroy(() => this.formEvents?.unsubscribe());
  }

  protected label(field: GuestFormField): string {
    return this.i18n.t(`checkIn.fields.${field.key}`);
  }

  protected hint(field: GuestFormField): string | null {
    return this.i18n.find(`checkIn.hints.${field.key}`);
  }

  protected optionLabel(field: GuestFormField, value: string): string {
    return this.i18n.find(`checkIn.options.${field.key}.${value}`) ?? value;
  }

  protected autocomplete(field: GuestFormField): string {
    return autocompleteFor(field.key, this.person()?.isLead ?? false);
  }

  protected autocapitalize(key: GuestFieldKey): string | null {
    return autocapitalizeFor(key);
  }

  /** Keeps a stored country that is not in the list selectable (e.g. a historic code). */
  protected countriesFor(field: GuestFormField) {
    const value = this.form()?.controls[field.key]?.value;
    if (!value || this.countries.some((c) => c.code === value)) return this.countries;
    return [{ code: value, name: value }, ...this.countries];
  }

  protected async save(formElement: HTMLFormElement): Promise<void> {
    const form = this.form();
    const person = this.person();
    if (!form || !person || this.saving() || !this.editable()) return;
    this.saveError.set(null);
    this.status.set('');
    if (form.invalid) {
      form.markAllAsTouched();
      this.invalidCount.set(Object.values(form.controls).filter((c) => c.invalid).length);
      focusFirstInvalid(formElement, this.injector);
      return;
    }
    this.invalidCount.set(0);
    this.saving.set(true);
    try {
      const updated = await this.api.updateGuest(person.id, { data: personalData(person, form) });
      this.store.set(updated);
      form.markAsPristine();
      this.dirty.set(false);
      void this.stayContext.refresh();
      const saved = this.i18n.t('checkIn.form.saved');
      this.status.set(saved);
      // Announced app-wide: the next step is usually another page (or another guest's form).
      void this.announcer.announce(saved, 'polite');
      await this.continue(person.id);
    } catch (error) {
      const apiError = toApiError(error);
      const unmatched = applyServerErrors(form, this.ownErrors(apiError.fieldErrors));
      const invalid = Object.values(form.controls).filter((c) => c.invalid).length;
      if (invalid && !unmatched.length) {
        this.invalidCount.set(invalid);
        focusFirstInvalid(formElement, this.injector);
      } else {
        this.saveError.set(apiError);
      }
    } finally {
      this.saving.set(false);
    }
  }

  private setUp(person: GuestPerson): void {
    const form = buildGuestForm(person, this.today);
    this.formEvents?.unsubscribe();
    this.formEvents = form.events.subscribe(() => {
      this.dirty.set(form.dirty);
      this.documentType.set((form.controls['documentType']?.value ?? '') as DocumentType | '');
      this.followNationality(person, form);
    });
    this.documentType.set((form.controls['documentType']?.value ?? '') as DocumentType | '');
    this.followNationality(person, form);
    this.form.set(form);
    this.invalidCount.set(0);
    this.saveError.set(null);
    this.photosNeeded.set(false);

    // Errors from a refused submit, carried over from the review page.
    const pending = this.store.takePendingErrors(person.id);
    if (pending.length) {
      applyServerErrors(form, this.ownErrors(pending));
      this.invalidCount.set(Object.values(form.controls).filter((c) => c.invalid).length);
      afterNextRender(
        {
          read: () => {
            const element = this.host.querySelector<HTMLFormElement>('form');
            if (element) focusFirstInvalid(element);
          },
        },
        { injector: this.injector },
      );
    }
  }

  /** Shows or hides the fields only foreign guests are asked for, as the nationality changes. */
  private followNationality(person: GuestPerson, form: GuestForm): void {
    const nationality = form.controls['nationality']?.value ?? '';
    if (nationality === this.nationality() && this.form() === form) return;
    applyNationality(person, form);
    this.nationality.set(nationality);
  }

  private ownErrors(errors: readonly FieldError[]): FieldError[] {
    return errors.map((e) => ({ field: guestFieldPath(e.field), message: e.message }));
  }

  /** Next guest still missing something, else the overview (to add guests) or the review. */
  private async continue(currentId: string): Promise<void> {
    const me = this.store.guest(currentId);
    if (me && !me.complete && !me.missingFields.length && me.documentPolicy === 'required') {
      // Everything typed is in; only the photos are missing, and they are on this page.
      this.photosNeeded.set(true);
      afterNextRender(
        {
          read: () => {
            const heading = this.host.querySelector<HTMLElement>('#documents-heading');
            if (heading) {
              heading.scrollIntoView({ block: 'start' });
              focusQuietly(heading);
            }
          },
        },
        { injector: this.injector },
      );
      return;
    }
    const next = this.store.nextIncomplete(currentId);
    const checkIn = this.checkIn();
    if (next && (checkIn?.registrationScope !== 'lead_guest' || next.isLead)) {
      await this.router.navigate(['/stay/check-in/guests', next.id]);
    } else if ((checkIn?.guests.length ?? 0) < this.store.requiredGuests()) {
      await this.router.navigate(['/stay/check-in']);
    } else {
      await this.router.navigate(['/stay/check-in/review']);
    }
  }
}
