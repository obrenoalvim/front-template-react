import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from './components/site-header';
import { PageBoundary } from './components/page-boundary';
import { ProtectedRoute } from './components/protected-route';
import { useAuthStore } from './store/auth-store';
import { locales, defaultLocale } from './i18n/config';
import { localeFromPathname } from './lib/locale';
import { takePage } from './lib/preload-error';
import { Home } from './pages/home';

function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return lazy(() => load().then((m) => ({ default: takePage(m, name, sessionStorage) })));
}

const Login = page(() => import('./pages/login'), 'Login');
const Register = page(() => import('./pages/register'), 'Register');
const ForgotPassword = page(() => import('./pages/forgot-password'), 'ForgotPassword');
const ResetPassword = page(() => import('./pages/reset-password'), 'ResetPassword');
const VerifyEmail = page(() => import('./pages/verify-email'), 'VerifyEmail');
const Account = page(() => import('./pages/account'), 'Account');
const Admin = page(() => import('./pages/admin'), 'Admin');
const Notes = page(() => import('./pages/notes'), 'Notes');
const NotFound = page(() => import('./pages/not-found'), 'NotFound');

function routesFor(prefix: string) {
  return (
    <>
      <Route path={prefix === '' ? '/' : prefix} element={<Home />} />
      <Route path={`${prefix}/login`} element={<Login />} />
      <Route path={`${prefix}/register`} element={<Register />} />
      <Route path={`${prefix}/forgot-password`} element={<ForgotPassword />} />
      <Route path={`${prefix}/reset-password`} element={<ResetPassword />} />
      <Route path={`${prefix}/verify-email`} element={<VerifyEmail />} />
      <Route element={<ProtectedRoute />}>
        <Route path={`${prefix}/account`} element={<Account />} />
        <Route path={`${prefix}/admin`} element={<Admin />} />
        <Route path={`${prefix}/notes`} element={<Notes />} />
      </Route>
    </>
  );
}

export default function App() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const user = useAuthStore((s) => s.user);
  const refresh = useAuthStore((s) => s.refresh);
  const location = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    if (!accessToken && refreshToken && !user) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const locale = localeFromPathname(location.pathname);
    if (i18n.language !== locale) i18n.changeLanguage(locale);
  }, [location.pathname, i18n]);

  return (
    <>
      <SiteHeader />
      <PageBoundary path={location.pathname}>
        <Suspense fallback={null}>
          <Routes>
            {routesFor('')}
            {locales.filter((l) => l !== defaultLocale).map((l) => routesFor(`/${l}`))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PageBoundary>
    </>
  );
}
