import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { GuestCheckIn } from '@hapu/guest-contracts';
import { GuestApi } from '../../core/api/guest-api';
import { DialogService } from '../../ui/dialog';
import { provideAppIcons } from '../../ui/icons';
import { makeCheckIn, makePerson, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { CheckInOverview } from './check-in-overview';
import { CheckInStore } from './check-in-store';

const LEAD_READY = makePerson({
  complete: true,
  missingFields: [],
  data: { firstName: 'Ana', lastName: 'Demo' },
});
const COMPANION = makePerson({ id: 'g2', isLead: false, data: { firstName: 'Ben' } });

async function render(checkIn: GuestCheckIn) {
  const api = {
    checkIn: vi.fn().mockResolvedValue(checkIn),
    addGuest: vi.fn(),
    removeGuest: vi.fn(),
    stay: vi.fn().mockResolvedValue(makeStay()),
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      provideRouter([]),
      CheckInStore,
      { provide: GuestApi, useValue: api },
      { provide: DialogService, useValue: { confirm: vi.fn().mockResolvedValue(true) } },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(CheckInOverview);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  const primary = () => element.querySelector('[data-variant=primary]');
  return { fixture, element, api, navigate, primary };
}

describe('CheckInOverview', () => {
  it('lists guests with their progress and continues with the next one missing details', async () => {
    const { element, primary } = await render(
      makeCheckIn({ guests: [LEAD_READY, COMPANION], expectedGuests: { adults: 2, children: 0 } }),
    );
    const rows = [...element.querySelectorAll('ul li')].map((li) => text(li));
    expect(rows[0]).toContain('Ana Demo');
    expect(rows[0]).toContain('Main guest · Ready');
    expect(rows[1]).toContain('Ben');
    expect(text(element)).toContain('1 of 2 guests ready');
    expect(text(primary())).toBe('Continue with Ben');
    expect(element.querySelectorAll('[data-variant=primary]')).toHaveLength(1);
  });

  it('adds the next expected guest when everyone listed is ready', async () => {
    const { fixture, api, primary, navigate } = await render(
      makeCheckIn({ guests: [LEAD_READY], expectedGuests: { adults: 1, children: 1 } }),
    );
    expect(text(primary())).toBe('Add a child');
    const added = makePerson({ id: 'g9', isLead: false, category: 'child' });
    api.addGuest.mockResolvedValue(makeCheckIn({ guests: [LEAD_READY, added] }));
    (primary() as HTMLButtonElement).click();
    await settle(fixture);
    expect(api.addGuest).toHaveBeenCalledWith({ category: 'child' });
    expect(navigate).toHaveBeenCalledWith(['/stay/check-in/guests', 'g9']);
  });

  it('leads to the review once every guest is ready', async () => {
    const { primary } = await render(
      makeCheckIn({ guests: [LEAD_READY], expectedGuests: { adults: 1, children: 0 } }),
    );
    expect(text(primary())).toBe('Review and send');
    expect(primary()?.getAttribute('href')).toBe('/review');
  });

  it('is read-only once sent, with the details still one tap away', async () => {
    const { element, primary } = await render(
      makeCheckIn({
        status: 'submitted',
        editable: false,
        submittedAt: '2026-07-01T10:00:00.000Z',
        guests: [LEAD_READY],
      }),
    );
    expect(text(element)).toContain('Check-in sent');
    expect(primary()).toBeNull();
    expect(element.querySelector('ul a')).toBeNull();
    expect(text(element)).not.toContain('Remove');
    const details = [...element.querySelectorAll('a')].find((a) =>
      text(a).includes('See the details you sent'),
    );
    expect(details?.getAttribute('href')).toBe('/review');
  });
});
