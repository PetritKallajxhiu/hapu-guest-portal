import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import { GuestSessionState } from '../../core/session/session-state';
import { StayContext } from '../../core/stay/stay-context';
import { DialogService } from '../../ui/dialog';
import { provideAppIcons } from '../../ui/icons';
import { makeCheckIn, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { HelpPage } from './help-page';

async function render(checkIn: () => Promise<unknown> = () => Promise.resolve(makeCheckIn())) {
  const api = { checkIn: vi.fn(checkIn), endSession: vi.fn().mockResolvedValue(undefined) };
  const dialogs = { confirm: vi.fn().mockResolvedValue(true) };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      provideRouter([]),
      { provide: GuestApi, useValue: api },
      { provide: DialogService, useValue: dialogs },
    ],
  });
  TestBed.inject(StayContext).stay.set(makeStay());
  const fixture = TestBed.createComponent(HelpPage);
  await settle(fixture);
  return { fixture, element: fixture.nativeElement as HTMLElement, api, dialogs };
}

describe('HelpPage', () => {
  it('lists the host’s contacts, the emergency number and the booking reference', async () => {
    const { element } = await render();
    expect(text(element.querySelector('h1'))).toBe('Help');
    const links = [...element.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(
      expect.arrayContaining(['tel:+355690000001', 'mailto:host@example.com', 'tel:112']),
    );
    expect(element.querySelector<HTMLInputElement>('app-copy-field input')?.value).toBe('HP-7K2M');
  });

  it('says who receives the guest’s data, links the host’s privacy notice, and what this browser keeps', async () => {
    const { element } = await render();
    const privacy = element.querySelector('[aria-labelledby=help-privacy-heading]')!;
    expect(text(privacy.querySelector('h2'))).toBe('Your data');
    expect(text(privacy)).toContain('Villa Demo sh.p.k.');
    expect(text(privacy)).toContain('Kept for 5 years after departure.');
    expect(text(privacy)).toContain('Hapu keeps only your language choice');
    const notice = privacy.querySelector<HTMLAnchorElement>(
      'a[href="https://host.example/privacy"]',
    );
    expect(text(notice)).toContain('Read your host’s privacy notice');
    expect(notice?.rel).toBe('noopener noreferrer');
  });

  it('offers a retry when the privacy texts cannot load', async () => {
    let attempt = 0;
    const { fixture, element, api } = await render(() =>
      ++attempt === 1
        ? Promise.reject(new ApiError(0, 'internal_error', 'offline'))
        : Promise.resolve(makeCheckIn()),
    );
    const privacy = () => element.querySelector('[aria-labelledby=help-privacy-heading]')!;
    expect(text(privacy())).toContain('We could not load the privacy information');
    privacy().querySelector('button')!.click();
    await settle(fixture);
    expect(api.checkIn).toHaveBeenCalledTimes(2);
    expect(text(privacy())).toContain('Villa Demo sh.p.k.');
  });

  it('signs out on this device after confirmation', async () => {
    const { fixture, element, api, dialogs } = await render();
    const button = [...element.querySelectorAll('button')].find((b) =>
      text(b).includes('Sign out on this device'),
    )!;
    button.click();
    await settle(fixture);
    expect(dialogs.confirm).toHaveBeenCalledOnce();
    expect(api.endSession).toHaveBeenCalledOnce();
    expect(TestBed.inject(GuestSessionState).problem()).toBe('signed_out');
  });
});
