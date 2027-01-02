import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import '../i18n/config';
import { useAuthStore } from '../store/auth-store';
import { Admin } from './admin';

afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    user: null,
    refreshFailed: false,
  });
});

describe('Admin users list', () => {
  it('shows an alert when the list fails and loads the users again on retry', async () => {
    const user = userEvent.setup();
    let calls = 0;
    vi.stubGlobal('fetch', async () => {
      calls += 1;
      return calls === 1
        ? new Response('{}', { status: 500 })
        : Response.json([{ id: '2', email: 'bob@b.com', role: 'USER' }]);
    });
    useAuthStore.setState({
      accessToken: 'x',
      user: { id: '1', email: 'a@b.com', role: 'ADMIN' },
    });

    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <MemoryRouter>
          <Admin />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.',
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('cell', { name: 'bob@b.com' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
