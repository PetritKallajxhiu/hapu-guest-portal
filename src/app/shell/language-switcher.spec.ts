import { TestBed } from '@angular/core/testing';
import { GuestApi } from '../core/api/guest-api';
import { I18n } from '../core/i18n/i18n';
import { LinkExchange } from '../core/session/link-exchange';
import { GuestSessionState } from '../core/session/session-state';
import { provideAppIcons } from '../ui/icons';
import { makeSession, settle } from '../../testing/fixtures';
import { provideTestI18n } from '../../testing/i18n';
import { LanguageSwitcher } from './language-switcher';

async function render({ session = true, linkPending = false } = {}) {
  const api = { updatePreferences: vi.fn().mockResolvedValue(makeSession()) };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      { provide: GuestApi, useValue: api },
      { provide: LinkExchange, useValue: { holdsLink: () => linkPending } },
    ],
  });
  if (session) TestBed.inject(GuestSessionState).refresh(makeSession());
  const use = vi.spyOn(TestBed.inject(I18n), 'use').mockImplementation(() => undefined);
  const fixture = TestBed.createComponent(LanguageSwitcher);
  await settle(fixture);
  const select = (fixture.nativeElement as HTMLElement).querySelector('select')!;
  const pick = async (language: string) => {
    select.value = language;
    select.dispatchEvent(new Event('change'));
    await settle(fixture);
  };
  return { api, use, pick, select };
}

describe('LanguageSwitcher', () => {
  it('has a label and lists each language in its own name', async () => {
    const { select } = await render();
    expect(select.labels?.[0]?.textContent?.trim()).toBe('Language');
    expect([...select.options].find((o) => o.value === 'sq')?.textContent?.trim()).toBe('Shqip');
  });

  it('tells the API the closest language hosts write in, then switches the interface', async () => {
    const { api, use, pick } = await render();
    await pick('de');
    expect(api.updatePreferences).toHaveBeenCalledWith({ language: 'en' });
    expect(use).toHaveBeenCalledWith('de');
  });

  it('asks the API for Albanian when the guest picks Albanian', async () => {
    const { api, pick } = await render();
    await pick('sq');
    expect(api.updatePreferences).toHaveBeenCalledWith({ language: 'sq' });
  });

  it('switches without calling the API when there is no session', async () => {
    const { api, use, pick } = await render({ session: false });
    await pick('fr');
    expect(api.updatePreferences).not.toHaveBeenCalled();
    expect(use).toHaveBeenCalledWith('fr');
  });

  it('does not reload while a guest link waits to be exchanged', async () => {
    const { api, use, pick } = await render({ session: false, linkPending: true });
    await pick('it');
    expect(api.updatePreferences).not.toHaveBeenCalled();
    expect(use).toHaveBeenCalledWith('it', { reload: false });
  });
});
