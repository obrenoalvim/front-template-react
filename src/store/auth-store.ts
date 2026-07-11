import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFetch, ApiError } from '../lib/api-client';
import { decodeAccessToken } from '../lib/jwt';

type User = { id: string; email: string; role: 'USER' | 'ADMIN' };
type TokenResponse = { accessToken: string; refreshToken: string };

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  setTokens: (tokens: TokenResponse) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<boolean>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,

      setTokens: (tokens) => {
        const claims = decodeAccessToken(tokens.accessToken);
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: claims ? { id: claims.sub, email: claims.email, role: claims.role } : null,
        });
      },

      logout: async () => {
        const { refreshToken } = get();
        if (refreshToken) {
          try {
            await apiFetch('/auth/logout', { method: 'POST', body: { refreshToken } });
          } catch {
            // best-effort — clear local state regardless
          }
        }
        set({ accessToken: null, refreshToken: null, user: null });
      },

      refresh: async () => {
        const { refreshToken } = get();
        if (!refreshToken) return false;
        try {
          const tokens = await apiFetch<TokenResponse>('/auth/refresh', {
            method: 'POST',
            body: { refreshToken },
          });
          get().setTokens(tokens);
          return true;
        } catch (error) {
          if (error instanceof ApiError) set({ accessToken: null, refreshToken: null, user: null });
          return false;
        }
      },
    }),
    { name: 'auth-storage', partialize: (state) => ({ refreshToken: state.refreshToken }) },
  ),
);
