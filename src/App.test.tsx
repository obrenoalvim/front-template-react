import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import './i18n/config';
import App from './App';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('unknown address', () => {
  it('shows the not found page for /xyz', async () => {
    render(
      <MemoryRouter initialEntries={['/xyz']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
  });

  it('shows the not found page in Portuguese for /pt/xyz', async () => {
    render(
      <MemoryRouter initialEntries={['/pt/xyz']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Página não encontrada')).toBeInTheDocument();
  });

  it('shows the not found page for /en/xyz', async () => {
    render(
      <MemoryRouter initialEntries={['/en/xyz']}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
  });
});
