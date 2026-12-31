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
});
