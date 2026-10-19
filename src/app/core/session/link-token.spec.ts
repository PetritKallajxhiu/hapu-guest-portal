import { captureLinkToken, normaliseLinkToken, takeCapturedLinkToken } from './link-token';

const TOKEN = 'a'.repeat(21) + '_-' + 'B9'.repeat(10);

describe('captureLinkToken', () => {
  afterEach(() => takeCapturedLinkToken());

  it('takes the secret out of the address bar before anything else runs', () => {
    const history = { replaceState: vi.fn() } as unknown as History;
    expect(captureLinkToken({ pathname: `/g/${TOKEN}` }, history)).toBe(true);
    expect(history.replaceState).toHaveBeenCalledWith(null, '', '/open');
    expect(takeCapturedLinkToken()).toBe(TOKEN);
  });

  it('hands the token over once', () => {
    captureLinkToken({ pathname: `/g/${TOKEN}` }, { replaceState: vi.fn() } as unknown as History);
    expect(takeCapturedLinkToken()).toBe(TOKEN);
    expect(takeCapturedLinkToken()).toBeNull();
  });

  it('leaves other pages alone', () => {
    const history = { replaceState: vi.fn() } as unknown as History;
    expect(captureLinkToken({ pathname: '/stay/access' }, history)).toBe(false);
    expect(history.replaceState).not.toHaveBeenCalled();
    expect(takeCapturedLinkToken()).toBeNull();
  });

  it('never writes the token to browser storage', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    captureLinkToken({ pathname: `/g/${TOKEN}` }, { replaceState: vi.fn() } as unknown as History);
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });
});

describe('normaliseLinkToken', () => {
  it('accepts a 43-character base64url secret', () => {
    expect(TOKEN).toHaveLength(43);
    expect(normaliseLinkToken(TOKEN)).toBe(TOKEN);
  });

  it('drops punctuation that mail apps glue to links', () => {
    expect(normaliseLinkToken(`${TOKEN}.`)).toBe(TOKEN);
    expect(normaliseLinkToken(`${TOKEN})`)).toBe(TOKEN);
  });

  it('rejects a cut-short or edited link without calling anyone', () => {
    expect(normaliseLinkToken(TOKEN.slice(0, 30))).toBeNull();
    expect(normaliseLinkToken(`${TOKEN}x`)).toBeNull();
    expect(normaliseLinkToken('')).toBeNull();
  });
});
