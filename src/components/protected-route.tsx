import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '../store/auth-store';
import { localizePath, localeFromPathname } from '../lib/locale';

/** The single route guard used by every protected route. Waits for App's boot-time
 * silent refresh (not its own — a second concurrent /auth/refresh call would race the
 * first and get rejected, since refresh tokens are rotated/revoked on use). */
export function ProtectedRoute() {
  const location = useLocation();
  const { user, accessToken, refreshToken } = useAuthStore();
  const booting = !accessToken && !!refreshToken && !user;

  if (booting) return null;

  if (!user) {
    const locale = localeFromPathname(location.pathname);
    const redirectTo = encodeURIComponent(location.pathname);
    return <Navigate to={`${localizePath('/login', locale)}?redirectTo=${redirectTo}`} replace />;
  }

  return <Outlet />;
}
