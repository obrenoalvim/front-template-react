import { expect, it, vi } from 'vitest';
import { lazy, Suspense, type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import '../i18n/config';
import { PageBoundary } from './page-boundary';

it('shows an error with a retry button when the page file does not load, until the address changes', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const Broken = lazy(() => Promise.reject(new Error('offline')));
  const page = (path: string, content: ReactNode) => (
    <>
      <header>Menu</header>
      <PageBoundary path={path}>
        <Suspense fallback={null}>{content}</Suspense>
      </PageBoundary>
    </>
  );
  const { rerender } = render(page('/notes', <Broken />));

  expect(await screen.findByRole('alert')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  expect(screen.getByText('Menu')).toBeInTheDocument();

  rerender(page('/', <p>Home</p>));
  expect(await screen.findByText('Home')).toBeInTheDocument();
  vi.restoreAllMocks();
});
