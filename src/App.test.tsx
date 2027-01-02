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
  it('shows the not found page for /xyz', () => {
    render(
      <MemoryRouter initialEntries={['/xyz']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });

  it('shows the not found page in Portuguese for /pt/xyz', () => {
    render(
      <MemoryRouter initialEntries={['/pt/xyz']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument();
  });

  it('shows the not found page for /en/xyz', () => {
    render(
      <MemoryRouter initialEntries={['/en/xyz']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });
});
