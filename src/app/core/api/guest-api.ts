import { HttpClient } from '@angular/common/http';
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
import { firstValueFrom } from 'rxjs';
import { guestUrl } from './api';

const id = encodeURIComponent;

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
    return firstValueFrom(this.http.post<GuestSession>(guestUrl('/sessions'), body));
  }

  session(): Promise<GuestSession> {
    return firstValueFrom(this.http.get<GuestSession>(guestUrl('/session')));
  }

  endSession(): Promise<void> {
    return firstValueFrom(this.http.delete<void>(guestUrl('/session')));
  }

  updatePreferences(body: GuestPreferencesRequest): Promise<GuestSession> {
    return firstValueFrom(this.http.patch<GuestSession>(guestUrl('/preferences'), body));
  }

  stay(): Promise<GuestStay> {
    return firstValueFrom(this.http.get<GuestStay>(guestUrl('/stay')));
  }

  checkIn(): Promise<GuestCheckIn> {
    return firstValueFrom(this.http.get<GuestCheckIn>(guestUrl('/check-in')));
  }

  addGuest(body: AddGuestRequest): Promise<GuestCheckIn> {
    return firstValueFrom(this.http.post<GuestCheckIn>(guestUrl('/check-in/guests'), body));
  }

  updateGuest(guestId: string, body: UpdateGuestRequest): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.put<GuestCheckIn>(guestUrl(`/check-in/guests/${id(guestId)}`), body),
    );
  }

  removeGuest(guestId: string): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.delete<GuestCheckIn>(guestUrl(`/check-in/guests/${id(guestId)}`)),
    );
  }

  uploadDocument(guestId: string, side: DocumentSide, file: Blob): Promise<GuestCheckIn> {
    const form = new FormData();
    form.append('side', side);
    form.append('file', file);
    return firstValueFrom(
      this.http.post<GuestCheckIn>(guestUrl(`/check-in/guests/${id(guestId)}/documents`), form),
    );
  }

  removeDocument(guestId: string, documentId: string): Promise<GuestCheckIn> {
    return firstValueFrom(
      this.http.delete<GuestCheckIn>(
        guestUrl(`/check-in/guests/${id(guestId)}/documents/${id(documentId)}`),
      ),
    );
  }

  submitCheckIn(body: SubmitCheckInRequest): Promise<GuestCheckIn> {
    return firstValueFrom(this.http.post<GuestCheckIn>(guestUrl('/check-in/submit'), body));
  }

  concierge(): Promise<GuestConcierge> {
    return firstValueFrom(this.http.get<GuestConcierge>(guestUrl('/concierge')));
  }

  access(): Promise<GuestAccess> {
    return firstValueFrom(this.http.get<GuestAccess>(guestUrl('/access')));
  }

  sendVerificationCode(): Promise<SendVerificationCodeResponse> {
    return firstValueFrom(
      this.http.post<SendVerificationCodeResponse>(guestUrl('/access/verification'), {}),
    );
  }

  confirmVerification(body: ConfirmVerificationRequest): Promise<GuestAccess> {
    return firstValueFrom(
      this.http.post<GuestAccess>(guestUrl('/access/verification/confirm'), body),
    );
  }

  /** `idempotencyKey` must be new for every tap; reuse it only to retry the same tap. */
  unlock(accessPointId: string, idempotencyKey: string): Promise<GuestUnlockResult> {
    return firstValueFrom(
      this.http.post<GuestUnlockResult>(
        guestUrl(`/access/${id(accessPointId)}/unlock`),
        {},
        { headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey } },
      ),
    );
  }

  command(commandId: string): Promise<GuestUnlockResult> {
    return firstValueFrom(
      this.http.get<GuestUnlockResult>(guestUrl(`/access/commands/${id(commandId)}`)),
    );
  }

  revealPin(accessPointId: string): Promise<GuestPinReveal> {
    return firstValueFrom(
      this.http.post<GuestPinReveal>(guestUrl(`/access/${id(accessPointId)}/pin`), {}),
    );
  }

  services(): Promise<GuestService[]> {
    return firstValueFrom(this.http.get<GuestService[]>(guestUrl('/services')));
  }

  requestService(serviceId: string, body: CreateServiceRequestBody): Promise<GuestService[]> {
    return firstValueFrom(
      this.http.post<GuestService[]>(guestUrl(`/services/${id(serviceId)}/requests`), body),
    );
  }
}
