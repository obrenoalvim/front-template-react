import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from '../lib/api-client';
import { useAuthStore } from './auth-store';

function accessToken() {
  const claims = { sub: '1', email: 'a@b.com', role: 'USER', exp: Date.now() / 1000 + 900 };
  return `x.${btoa(JSON.stringify(claims))}.x`;
}

afterEach(() => vi.unstubAllGlobals());

describe('auth store refresh', () => {
  it('uses the refresh token once when two refreshes start together', async () => {
    const used = new Set<string>();
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      const { refreshToken } = JSON.parse(init.body as string);
      if (used.has(refreshToken)) return new Response('{}', { status: 401 });
      used.add(refreshToken);
      return Response.json({ accessToken: accessToken(), refreshToken: 'next' });
    });
    useAuthStore.setState({ accessToken: null, refreshToken: 'first', user: null });

    const { refresh } = useAuthStore.getState();
    await Promise.all([refresh(), refresh()]);

    expect(useAuthStore.getState().user?.email).toBe('a@b.com');
    expect(useAuthStore.getState().refreshToken).toBe('next');
  });

  it('renews an expired access token and repeats the request', async () => {
    const renewed = accessToken();
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      if (url.endsWith('/auth/refresh'))
        return Response.json({ accessToken: renewed, refreshToken: 'next' });
      const { Authorization } = init.headers as Record<string, string>;
      return Authorization === `Bearer ${renewed}`
        ? Response.json([{ id: 'n1' }])
        : new Response('{}', { status: 401 });
    });
    useAuthStore.setState({ accessToken: 'expired', refreshToken: 'first', user: null });

    await expect(apiFetch('/api/notes', { accessToken: 'expired' })).resolves.toEqual([
      { id: 'n1' },
    ]);
  });

  it('gives up after one retry when the request is refused again', async () => {
    let calls = 0;
    vi.stubGlobal('fetch', async (url: string) => {
      if (url.endsWith('/auth/refresh'))
        return Response.json({ accessToken: accessToken(), refreshToken: 'next' });
      calls++;
      return new Response('{}', { status: 401 });
    });
    useAuthStore.setState({ accessToken: 'expired', refreshToken: 'first', user: null });

    await expect(
      apiFetch('/account/password', { method: 'PATCH', accessToken: 'expired' }),
    ).rejects.toMatchObject({ status: 401 });
    expect(calls).toBe(2);
  });

  it('keeps the session and flags the failure when the API answers 503', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 503 }));
    useAuthStore.setState({ accessToken: null, refreshToken: 'first', user: null });

    await expect(useAuthStore.getState().refresh()).resolves.toBe(false);

    expect(useAuthStore.getState().refreshToken).toBe('first');
    expect(useAuthStore.getState().refreshFailed).toBe(true);
  });

  it('ends the session when the refresh token is refused with 401', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 401 }));
    useAuthStore.setState({ accessToken: null, refreshToken: 'first', user: null });

    await expect(useAuthStore.getState().refresh()).resolves.toBe(false);

    expect(useAuthStore.getState().refreshToken).toBeNull();
    expect(useAuthStore.getState().refreshFailed).toBe(false);
  });

  it('sends the newer refresh token saved by another tab', async () => {
    let sent: string | undefined;
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      sent = JSON.parse(init.body as string).refreshToken;
      return Response.json({ accessToken: accessToken(), refreshToken: 'next' });
    });
    useAuthStore.setState({ accessToken: null, refreshToken: 'old', user: null });
    localStorage.setItem(
      'auth-storage',
      JSON.stringify({ state: { refreshToken: 'newer' }, version: 0 }),
    );

    await useAuthStore.getState().refresh();

    expect(sent).toBe('newer');
  });

  it('tries again with the token another tab saved while this one was being refused', async () => {
    const save = (refreshToken: string) =>
      localStorage.setItem('auth-storage', JSON.stringify({ state: { refreshToken }, version: 0 }));
    const sent: string[] = [];
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      const { refreshToken } = JSON.parse(init.body as string);
      sent.push(refreshToken);
      if (refreshToken === 'new')
        return Response.json({ accessToken: accessToken(), refreshToken: 'newer' });
      save('new');
      return new Response('{}', { status: 401 });
    });
    useAuthStore.setState({ accessToken: null, refreshToken: 'old', user: null });

    await expect(useAuthStore.getState().refresh()).resolves.toBe(true);

    expect(sent).toEqual(['old', 'new']);
    expect(useAuthStore.getState().refreshToken).toBe('newer');
  });

  it('ends the session without calling the API when another tab signed out', async () => {
    const fetchSpy = vi.fn(async () => new Response('{}', { status: 401 }));
    vi.stubGlobal('fetch', fetchSpy);
    useAuthStore.setState({ accessToken: null, refreshToken: 'first', user: null });
    localStorage.setItem(
      'auth-storage',
      JSON.stringify({ state: { refreshToken: null }, version: 0 }),
    );

    await expect(useAuthStore.getState().refresh()).resolves.toBe(false);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(useAuthStore.getState().refreshToken).toBeNull();
  });
});
