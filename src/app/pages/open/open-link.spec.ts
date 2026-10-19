import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import { captureLinkToken, takeCapturedLinkToken } from '../../core/session/link-token';
import { provideAppIcons } from '../../ui/icons';
import { makeSession, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { OpenLink } from './open-link';

const TOKEN = 'Q'.repeat(43);

async function open(createSession: () => Promise<unknown>) {
  const api = { createSession: vi.fn(createSession), updatePreferences: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      provideRouter([]),
      { provide: GuestApi, useValue: api },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  captureLinkToken({ pathname: `/g/${TOKEN}` }, { replaceState: vi.fn() } as unknown as History);
  const fixture = TestBed.createComponent(OpenLink);
  await settle(fixture);
  return { fixture, element: fixture.nativeElement as HTMLElement, api, navigate };
}

afterEach(() => takeCapturedLinkToken());

describe('OpenLink', () => {
  it('exchanges the link and continues to the stay, replacing the history entry', async () => {
    const { api, navigate } = await open(() => Promise.resolve(makeSession()));
    expect(api.createSession).toHaveBeenCalledWith({ token: TOKEN, language: 'en' });
    expect(navigate).toHaveBeenCalledWith('/stay', { replaceUrl: true });
  });

  it('never renders the secret', async () => {
    const { element } = await open(() => new Promise(() => undefined));
    expect(element.innerHTML).not.toContain(TOKEN);
    expect(text(element.querySelector('h1'))).toBe('Opening your stay');
  });

  it.each([
    ['guest_link_invalid', 'This link is not valid'],
    ['guest_link_expired', 'This stay has ended'],
    ['guest_link_revoked', 'This link is no longer active'],
  ] as const)('explains %s', async (code, heading) => {
    const { element, navigate } = await open(() => Promise.reject(new ApiError(401, code, 'x')));
    expect(text(element.querySelector('h1'))).toBe(heading);
    expect(TestBed.inject(Title).getTitle()).toBe(`${heading} · Hapu`);
    expect(navigate).not.toHaveBeenCalled();
    expect(element.querySelector('button')).toBeNull();
  });

  it('offers a retry when offline and moves focus to the new message', async () => {
    let attempt = 0;
    const { fixture, element, api, navigate } = await open(() =>
      ++attempt === 1
        ? Promise.reject(new ApiError(0, 'internal_error', 'offline'))
        : Promise.resolve(makeSession()),
    );
    expect(text(element.querySelector('h1'))).toBe('We could not open your stay');
    expect(document.activeElement).toBe(element.querySelector('h1'));
    element.querySelector('button')!.click();
    await settle(fixture);
    expect(api.createSession).toHaveBeenCalledTimes(2);
    expect(navigate).toHaveBeenCalledWith('/stay', { replaceUrl: true });
  });
});
