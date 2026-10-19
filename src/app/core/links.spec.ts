import { mailtoHref, mapsHref, safeExternalUrl, telHref, whatsappHref } from './links';

describe('links from host data', () => {
  it('accepts only absolute http(s) URLs', () => {
    expect(safeExternalUrl('https://host.example/privacy')).toBe('https://host.example/privacy');
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(safeExternalUrl('data:text/html,hi')).toBeNull();
    expect(safeExternalUrl('/relative')).toBeNull();
    expect(safeExternalUrl(null)).toBeNull();
  });

  it('builds tel: links from numbers as hosts write them', () => {
    expect(telHref('+355 69 123 4567')).toBe('tel:+355691234567');
    expect(telHref('(069) 123-4567')).toBe('tel:0691234567');
    expect(telHref('112')).toBe('tel:112');
    expect(telHref('call me')).toBeNull();
  });

  it('builds WhatsApp links from E.164 numbers', () => {
    expect(whatsappHref('+355691234567')).toBe('https://wa.me/355691234567');
    expect(whatsappHref('12')).toBeNull();
  });

  it('builds mailto: links only for addresses', () => {
    expect(mailtoHref('ana@example.com')).toBe('mailto:ana@example.com');
    expect(mailtoHref('ana@example.com?bcc=x@evil.example')).toBeNull();
    expect(mailtoHref('not an email')).toBeNull();
  });

  it('builds map links only for real coordinates', () => {
    expect(mapsHref({ lat: 41.3275, lng: 19.8187 })).toBe(
      'https://www.google.com/maps/search/?api=1&query=41.327500,19.818700',
    );
    expect(mapsHref({ lat: 120, lng: 0 })).toBeNull();
    expect(mapsHref(null)).toBeNull();
  });
});
