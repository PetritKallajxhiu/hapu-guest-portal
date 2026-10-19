import { HttpEventType, HttpResponse, type HttpEvent } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import type { DocumentSide, GuestCheckIn, GuestPerson } from '@hapu/guest-contracts';
import { Subject } from 'rxjs';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import { StayContext } from '../../core/stay/stay-context';
import { DialogService } from '../../ui/dialog';
import { provideAppIcons } from '../../ui/icons';
import { makeCheckIn, makePerson, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { CheckInStore } from './check-in-store';
import { DocumentPhotos } from './document-photos';

const GUEST = makePerson({ documentPolicy: 'required' });

async function render(guest: GuestPerson = GUEST, sides: DocumentSide[] = ['photo_page']) {
  const uploads: Subject<HttpEvent<GuestCheckIn>>[] = [];
  const api = {
    uploadDocument: vi.fn((_guestId: string, _side: DocumentSide, _file: Blob) => {
      const upload = new Subject<HttpEvent<GuestCheckIn>>();
      uploads.push(upload);
      return upload;
    }),
    removeDocument: vi.fn(),
    stay: vi.fn().mockResolvedValue(makeStay()),
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      CheckInStore,
      { provide: GuestApi, useValue: api },
      { provide: DialogService, useValue: { confirm: vi.fn().mockResolvedValue(true) } },
    ],
  });
  TestBed.inject(StayContext).stay.set(makeStay());
  const fixture = TestBed.createComponent(DocumentPhotos);
  fixture.componentRef.setInput('guest', guest);
  fixture.componentRef.setInput('sides', sides);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  const pick = async (file: File, camera = false) => {
    const input = element.querySelector<HTMLInputElement>(
      camera ? 'input[type=file][capture]' : 'input[type=file]:not([capture])',
    )!;
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change'));
    await settle(fixture);
  };
  return { fixture, element, api, uploads, pick };
}

const photo = () => new File([new Uint8Array(2048)], 'document.jpg', { type: 'image/jpeg' });

beforeEach(() => {
  URL.createObjectURL ??= () => 'blob:preview';
  URL.revokeObjectURL ??= () => undefined;
});

describe('DocumentPhotos', () => {
  it('offers the rear camera and a file picker for each side, with a photo tip', async () => {
    const { element } = await render();
    expect(text(element.querySelector('h3'))).toBe('Photo page');
    const camera = element.querySelector<HTMLInputElement>('input[capture]')!;
    expect(camera.getAttribute('capture')).toBe('environment');
    expect(camera.accept).toBe('image/jpeg,image/png,image/webp');
    expect(text(element)).toContain('Place the document on a dark surface');
    expect(text(element)).toContain('Take photo');
    expect(text(element)).toContain('Choose file');
  });

  it('shows upload progress, then announces the stored photo', async () => {
    const { fixture, element, api, uploads, pick } = await render();
    await pick(photo(), true);
    expect(api.uploadDocument).toHaveBeenCalledWith('g1', 'photo_page', expect.any(Blob));
    uploads[0]!.next({ type: HttpEventType.UploadProgress, loaded: 512, total: 1024 });
    await settle(fixture);
    expect(text(element)).toContain('Uploading… 50%');

    const stored = makeCheckIn({
      guests: [
        {
          ...GUEST,
          documents: [{ id: 'd1', side: 'photo_page', uploadedAt: '2026-07-01T10:00:00.000Z' }],
        },
      ],
    });
    uploads[0]!.next(new HttpResponse({ body: stored }));
    uploads[0]!.complete();
    await settle(fixture);
    expect(TestBed.inject(CheckInStore).checkIn.value()).toEqual(stored);
    expect(text(element.querySelector('[aria-live]'))).toBe('Photo uploaded: Photo page.');
  });

  it('keeps a failed photo for a retry without asking the guest to take it again', async () => {
    const { fixture, element, api, uploads, pick } = await render();
    await pick(photo());
    uploads[0]!.error(new ApiError(0, 'internal_error', 'offline'));
    await settle(fixture);
    const alert = element.querySelector('[role=alert]')!;
    expect(text(alert)).toContain('The photo could not be uploaded.');
    expect(text(alert)).toContain('We could not connect.');
    alert.querySelector('button')!.click();
    await settle(fixture);
    expect(api.uploadDocument).toHaveBeenCalledTimes(2);
    expect(api.uploadDocument.mock.calls[1]![2]).toBe(api.uploadDocument.mock.calls[0]![2]);
  });

  it('refuses files that are not photos before uploading anything', async () => {
    const { element, api, pick } = await render();
    await pick(new File(['%PDF'], 'scan.pdf', { type: 'application/pdf' }));
    expect(api.uploadDocument).not.toHaveBeenCalled();
    expect(text(element.querySelector('[role=alert]'))).toContain(
      'Use a photo in JPEG, PNG or WebP format.',
    );
  });
});
