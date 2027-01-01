import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFetch, ApiError, setRefreshHandler } from '../lib/api-client';
import { decodeAccessToken } from '../lib/jwt';

type User = { id: string; email: string; role: 'USER' | 'ADMIN' };
type TokenResponse = { accessToken: string; refreshToken: string };

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  refreshFailed: boolean;
  setTokens: (tokens: TokenResponse) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<boolean>;
};

const STORAGE_SYNC_MS = 300;

let refreshing: Promise<boolean> | null = null;

function savedRefreshToken(): { token: string | null } | null {
  try {
    const saved = JSON.parse(localStorage.getItem('auth-storage') ?? 'null');
    return saved?.state && 'refreshToken' in saved.state
      ? { token: saved.state.refreshToken }
      : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      refreshFailed: false,

      setTokens: (tokens) => {
        const claims = decodeAccessToken(tokens.accessToken);
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: claims ? { id: claims.sub, email: claims.email, role: claims.role } : null,
          refreshFailed: false,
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
        set({ accessToken: null, refreshToken: null, user: null, refreshFailed: false });
      },

      refresh: () => {
        refreshing ??= (async () => {
          const run = async (refused?: string): Promise<boolean> => {
            const saved = savedRefreshToken();
            const refreshToken = saved ? saved.token : get().refreshToken;
            if (!refreshToken || refreshToken === refused) {
              set({ accessToken: null, refreshToken: null, user: null, refreshFailed: false });
              return false;
            }
            if (get().refreshFailed) set({ refreshToken, refreshFailed: false });
            try {
              const tokens = await apiFetch<TokenResponse>('/auth/refresh', {
                method: 'POST',
                body: { refreshToken },
              });
              get().setTokens(tokens);
              return true;
            } catch (error) {
              if (!(error instanceof ApiError) || ![401, 403].includes(error.status)) {
                set({ refreshToken, refreshFailed: true });
                return false;
              }
              if (refused) {
                set({ accessToken: null, refreshToken: null, user: null });
                return false;
              }
              await new Promise((resolve) => setTimeout(resolve, STORAGE_SYNC_MS));
              return run(refreshToken);
            }
          };
          return navigator.locks ? navigator.locks.request('auth-refresh', () => run()) : run();
        })().finally(() => {
          refreshing = null;
        });
        return refreshing;
      },
    }),
    { name: 'auth-storage', partialize: (state) => ({ refreshToken: state.refreshToken }) },
  ),
);

setRefreshHandler(async () => {
  const { refresh } = useAuthStore.getState();
  return (await refresh()) ? useAuthStore.getState().accessToken : null;
});
