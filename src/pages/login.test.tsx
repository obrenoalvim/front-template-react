import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import '../i18n/config';
import { useAuthStore } from '../store/auth-store';
import { Login } from './login';

function Where() {
  return <output>{useLocation().pathname}</output>;
}

async function loginWith(redirectTo: string) {
  vi.stubGlobal('fetch', async () => Response.json({ accessToken: 'x.x.x', refreshToken: 'r' }));
  render(
    <MemoryRouter initialEntries={[`/login?redirectTo=${encodeURIComponent(redirectTo)}`]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
  const user = userEvent.setup();
  await user.type(document.getElementById('email')!, 'a@b.com');
  await user.type(document.getElementById('password')!, 'password123');
  await user.click(document.querySelector('button[type=submit]')!);
  await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());
  return screen.getByRole('status').textContent;
}

afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.setState({ accessToken: null, refreshToken: null, user: null });
});

describe('Login redirect', () => {
  it('goes back to the page that asked for the login', async () => {
    expect(await loginWith('/notes')).toBe('/notes');
  });

  it.each(['//example.com', '/\\example.com', 'https://example.com'])(
    'ignores %s, which points to another site',
    async (target) => {
      expect(await loginWith(target)).toBe('/');
    },
  );
});
