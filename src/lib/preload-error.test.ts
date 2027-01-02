import { afterEach, describe, expect, it, vi } from 'vitest';
import { reloadOnPreloadError, takePage } from './preload-error';

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
});

describe('reloadOnPreloadError', () => {
  it('reloads once when a page chunk fails twice', () => {
    const target = new EventTarget();
    const reload = vi.fn();
    reloadOnPreloadError(target, sessionStorage, reload);

    target.dispatchEvent(new Event('vite:preloadError', { cancelable: true }));
    target.dispatchEvent(new Event('vite:preloadError', { cancelable: true }));

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not reload without a connection', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const target = new EventTarget();
    const reload = vi.fn();
    reloadOnPreloadError(target, sessionStorage, reload);

    target.dispatchEvent(new Event('vite:preloadError', { cancelable: true }));

    expect(reload).not.toHaveBeenCalled();
  });

  it('does not reload again when the failed file arrives as undefined', () => {
    const target = new EventTarget();
    const reload = vi.fn();
    reloadOnPreloadError(target, sessionStorage, reload);
    const fail = () => target.dispatchEvent(new Event('vite:preloadError', { cancelable: true }));

    fail();
    expect(() => takePage(undefined as never, 'Login' as never, sessionStorage)).toThrow();
    fail();
    expect(reload).toHaveBeenCalledTimes(1);

    takePage({ Login: 'page' }, 'Login', sessionStorage);
    fail();
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
