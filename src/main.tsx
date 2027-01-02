import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import './index.css';
import './i18n/config';
import App from './App.tsx';
import { reloadOnPreloadError } from './lib/preload-error';

reloadOnPreloadError(window, sessionStorage, () => window.location.reload());

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster richColors closeButton />
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
