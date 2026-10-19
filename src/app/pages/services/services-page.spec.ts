import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { GuestService } from '@hapu/guest-contracts';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import { StayContext } from '../../core/stay/stay-context';
import { provideAppIcons } from '../../ui/icons';
import { makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { ServicesPage } from './services-page';

function makeService(overrides: Partial<GuestService> = {}): GuestService {
  return {
    id: 's1',
    name: 'Late check-out',
    description: 'Stay until 14:00.',
    pricing: 'fixed',
    priceMinor: 2500,
    currency: 'EUR',
    paymentNote: 'Pay the host in cash.',
    requiresDate: true,
    requests: [],
    ...overrides,
  };
}

async function render(services: GuestService[]) {
  const api = { services: vi.fn().mockResolvedValue(services), requestService: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      provideRouter([]),
      { provide: GuestApi, useValue: api },
    ],
  });
  TestBed.inject(StayContext).stay.set(makeStay());
  const fixture = TestBed.createComponent(ServicesPage);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  const button = (label: string) =>
    [...element.querySelectorAll('button')].find((b) => text(b).startsWith(label))!;
  return { fixture, element, api, button };
}

describe('ServicesPage', () => {
  it('lists extras with prices in the guest’s format and says payment is with the host', async () => {
    const { element } = await render([
      makeService(),
      makeService({
        id: 's2',
        name: 'Crib',
        pricing: 'free',
        priceMinor: null,
        requiresDate: false,
      }),
      makeService({
        id: 's3',
        name: 'Transfer',
        pricing: 'per_person',
        priceMinor: 150000,
        currency: 'ALL',
      }),
    ]);
    const cards = [...element.querySelectorAll('article')].map((a) => text(a));
    expect(cards[0]).toContain('€25');
    expect(cards[1]).toContain('Free');
    expect(cards[2]).toMatch(/ALL\s?1,500 per person|1,500 ALL per person/);
    expect(text(element)).toContain('Hapu does not take payments');
  });

  it('sends a request with a date inside the stay and shows it as waiting', async () => {
    const { fixture, element, api, button } = await render([makeService()]);
    button('Request').click();
    await settle(fixture);
    const date = element.querySelector<HTMLInputElement>('input[type=date]')!;
    expect(date.min).toBe('2026-07-12');
    expect(date.max).toBe('2026-07-15');
    expect(document.activeElement).toBe(element.querySelector('form input'));

    date.value = '2026-07-15';
    date.dispatchEvent(new Event('input'));
    api.requestService.mockResolvedValue([
      makeService({
        requests: [
          {
            id: 'q1',
            status: 'requested',
            quantity: 1,
            date: '2026-07-15',
            note: null,
            createdAt: '2026-07-01T10:00:00.000Z',
          },
        ],
      }),
    ]);
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
    expect(api.requestService).toHaveBeenCalledWith('s1', {
      quantity: 1,
      date: '2026-07-15',
      note: null,
    });
    expect(text(element.querySelector('[aria-live]'))).toBe(
      'Request sent. Your host will confirm it.',
    );
    expect(text(element)).toContain('Waiting for your host');
    expect(document.activeElement?.id).toBe('service-s1-heading');
  });

  it('needs a date before sending when the extra asks for one', async () => {
    const { fixture, element, api, button } = await render([makeService()]);
    button('Request').click();
    await settle(fixture);
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
    expect(api.requestService).not.toHaveBeenCalled();
    expect(element.querySelector('input[type=date]')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('keeps the form and explains a failure in plain words', async () => {
    const { fixture, element, api, button } = await render([makeService({ requiresDate: false })]);
    api.requestService.mockRejectedValue(new ApiError(0, 'internal_error', 'offline'));
    button('Request').click();
    await settle(fixture);
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
    expect(text(element.querySelector('[role=alert]'))).toContain('We could not connect.');
    expect(element.querySelector('form')).not.toBeNull();
  });
});
