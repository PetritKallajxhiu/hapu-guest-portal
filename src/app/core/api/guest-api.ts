import { HttpClient, type HttpEvent } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  type AddGuestRequest,
  type ConfirmVerificationRequest,
  type CreateGuestSessionRequest,
  type CreateServiceRequestBody,
  type DocumentSide,
  type GuestAccess,
  type GuestCheckIn,
  type GuestConcierge,
  type GuestPinReveal,
  type GuestPreferencesRequest,
  type GuestService,
  type GuestSession,
  type GuestStay,
  type GuestUnlockResult,
  IDEMPOTENCY_KEY_HEADER,
  type SendVerificationCodeResponse,
  type SubmitCheckInRequest,
  type UpdateGuestRequest,
} from '@hapu/guest-contracts';
import { firstValueFrom, type Observable } from 'rxjs';
import { guestUrl } from './api';

const id = encodeURIComponent;

/*
 * Timeouts. A phone on roaming data can hang for minutes; a guest in front of
 * a door needs an answer instead. A timed-out request fails like an offline
 * one (status 0), and pages offer a retry.
 */
const READ_TIMEOUT = 20_000;
const WRITE_TIMEOUT = 30_000;
/** The API waits for the lock's confirmation itself; this only bounds a dead connection. */
const UNLOCK_TIMEOUT = 45_000;
const UPLOAD_TIMEOUT = 180_000;

/**
 * Typed client for the guest API. Every call is same-origin (`/api/v1/guest`,
 * proxied by this site), authenticated by the httpOnly guest session cookie,
 * with the XSRF header added by HttpClient. No call carries a reservation id:
 * the session decides which stay is visible.
 */
@Service()
export class GuestApi {
  private readonly http = inject(HttpClient);

  createSession(body: CreateGuestSessionRequest): Promise<GuestSession> {
    return firstValueFrom(
      this.http.post<GuestSession>(guestUrl('/sessions'), body, { timeout: WRITE_TIMEOUT }),
    );
  }

  session(): Promise<GuestSession> {
    return firstValueFrom(
      this.http.get<GuestSession>(guestUrl('/session'), { timeout: READ_TIMEOUT }),
    );
  }

  endSession(): Promise<void> {
    return firstValueFrom(this.http.delete<void>(guestUrl('/session'), { timeout: WRITE_TIMEOUT }));
  }

  updatePreferences(body: GuestPreferencesRequest): Promise<GuestSession> {
    return firstValueFrom(
      this.http.patch<GuestSession>(guestUrl('/preferences'), body, { timeout: WRITE_TIMEOUT }),
    );
  }

  stay(): Promise<GuestStay> {
    return firstValueFrom(this.http.get<GuestStay>(guestUrl('/stay'), { timeout: READ_TIMEOUT }));
  }

  checkIn(): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.get<GuestCheckIn>(guestUrl('/check-in'), { timeout: READ_TIMEOUT }),
    );
  }

  addGuest(body: AddGuestRequest): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.post<GuestCheckIn>(guestUrl('/check-in/guests'), body, { timeout: WRITE_TIMEOUT }),
    );
  }

  updateGuest(guestId: string, body: UpdateGuestRequest): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.put<GuestCheckIn>(guestUrl(`/check-in/guests/${id(guestId)}`), body, {
        timeout: WRITE_TIMEOUT,
      }),
    );
  }

  removeGuest(guestId: string): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.delete<GuestCheckIn>(guestUrl(`/check-in/guests/${id(guestId)}`), {
        timeout: WRITE_TIMEOUT,
      }),
    );
  }

  /** Upload with progress events; the last event carries the updated check-in. */
  uploadDocument(
    guestId: string,
    side: DocumentSide,
    file: Blob,
  ): Observable<HttpEvent<GuestCheckIn>> {
    const form = new FormData();
    form.append('side', side);
    form.append('file', file);
    return this.http.post<GuestCheckIn>(
      guestUrl(`/check-in/guests/${id(guestId)}/documents`),
      form,
      { observe: 'events', reportProgress: true, timeout: UPLOAD_TIMEOUT },
    );
  }

  removeDocument(guestId: string, documentId: string): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.delete<GuestCheckIn>(
        guestUrl(`/check-in/guests/${id(guestId)}/documents/${id(documentId)}`),
        { timeout: WRITE_TIMEOUT },
      ),
    );
  }

  submitCheckIn(body: SubmitCheckInRequest): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.post<GuestCheckIn>(guestUrl('/check-in/submit'), body, { timeout: WRITE_TIMEOUT }),
    );
  }

  concierge(): Promise<GuestConcierge> {
    return firstValueFrom(
      this.http.get<GuestConcierge>(guestUrl('/concierge'), { timeout: READ_TIMEOUT }),
    );
  }

  access(): Promise<GuestAccess> {
    return firstValueFrom(
      this.http.get<GuestAccess>(guestUrl('/access'), { timeout: READ_TIMEOUT }),
    );
  }

  sendVerificationCode(): Promise<SendVerificationCodeResponse> {
    return firstValueFrom(
      this.http.post<SendVerificationCodeResponse>(
        guestUrl('/access/verification'),
        {},
        { timeout: WRITE_TIMEOUT },
      ),
    );
  }

  confirmVerification(body: ConfirmVerificationRequest): Promise<GuestAccess> {
    return firstValueFrom(
      this.http.post<GuestAccess>(guestUrl('/access/verification/confirm'), body, {
        timeout: WRITE_TIMEOUT,
      }),
    );
  }

  /** `idempotencyKey` must be new for every tap; reuse it only to retry the same tap. */
  unlock(accessPointId: string, idempotencyKey: string): Promise<GuestUnlockResult> {
    return firstValueFrom(
      this.http.post<GuestUnlockResult>(
        guestUrl(`/access/${id(accessPointId)}/unlock`),
        {},
        { headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey }, timeout: UNLOCK_TIMEOUT },
      ),
    );
  }

  command(commandId: string): Promise<GuestUnlockResult> {
    return firstValueFrom(
      this.http.get<GuestUnlockResult>(guestUrl(`/access/commands/${id(commandId)}`), {
        timeout: READ_TIMEOUT,
      }),
    );
  }

  revealPin(accessPointId: string): Promise<GuestPinReveal> {
    return firstValueFrom(
      this.http.post<GuestPinReveal>(
        guestUrl(`/access/${id(accessPointId)}/pin`),
        {},
        { timeout: WRITE_TIMEOUT },
      ),
    );
  }

  services(): Promise<GuestService[]> {
    return firstValueFrom(
      this.http.get<GuestService[]>(guestUrl('/services'), { timeout: READ_TIMEOUT }),
    );
  }

  requestService(serviceId: string, body: CreateServiceRequestBody): Promise<GuestService[]> {
    return firstValueFrom(
      this.http.post<GuestService[]>(guestUrl(`/services/${id(serviceId)}/requests`), body, {
        timeout: WRITE_TIMEOUT,
      }),
    );
  }
}
