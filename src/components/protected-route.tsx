import { Navigate, Outlet, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/auth-store';
import { localizePath, localeFromPathname } from '../lib/locale';
import { Button } from './ui/button';

/** The single route guard used by every protected route. Waits for App's boot-time
 * silent refresh (not its own — a second concurrent /auth/refresh call would race the
 * first and get rejected, since refresh tokens are rotated/revoked on use). */
export function ProtectedRoute() {
  const location = useLocation();
  const { t } = useTranslation();
  const { user, accessToken, refreshToken, refreshFailed, refresh } = useAuthStore();
  const booting = !accessToken && !!refreshToken && !user;

  if (booting) {
    if (!refreshFailed) return null;
    return (
      <div role="alert" className="mx-auto flex max-w-sm flex-col gap-3 p-6">
        <p className="text-destructive text-sm">{t('error_generic')}</p>
        <Button onClick={() => refresh()}>{t('retry')}</Button>
      </div>
    );
  }

  if (!user) {
    const locale = localeFromPathname(location.pathname);
    const redirectTo = encodeURIComponent(location.pathname);
    return <Navigate to={`${localizePath('/login', locale)}?redirectTo=${redirectTo}`} replace />;
  }

  return <Outlet />;
}
