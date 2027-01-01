import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import '../i18n/config';
import { useAuthStore } from '../store/auth-store';
import { ProtectedRoute } from './protected-route';

function accessToken() {
  const claims = { sub: '1', email: 'a@b.com', role: 'USER', exp: Date.now() / 1000 + 900 };
  return `x.${btoa(JSON.stringify(claims))}.x`;
}

afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    user: null,
    refreshFailed: false,
  });
});

describe('ProtectedRoute boot', () => {
  it('offers a retry after a failed renewal and shows the content once the API is back', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 503 }));
    useAuthStore.setState({ accessToken: null, refreshToken: 'first', user: null });
    await useAuthStore.getState().refresh();

    render(
      <MemoryRouter initialEntries={['/notes']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/notes" element={<p>Protected content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();

    vi.stubGlobal('fetch', async () =>
      Response.json({ accessToken: accessToken(), refreshToken: 'next' }),
    );
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Protected content')).toBeInTheDocument();
  });
});
