import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SiteHeader } from './components/site-header';
import { ProtectedRoute } from './components/protected-route';
import { useAuthStore } from './store/auth-store';
import { locales, defaultLocale } from './i18n/config';
import { localeFromPathname } from './lib/locale';
import { Home } from './pages/home';
import { Login } from './pages/login';
import { Register } from './pages/register';
import { ForgotPassword } from './pages/forgot-password';
import { ResetPassword } from './pages/reset-password';
import { VerifyEmail } from './pages/verify-email';
import { Account } from './pages/account';
import { Admin } from './pages/admin';
import { Notes } from './pages/notes';
import { NotFound } from './pages/not-found';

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
      <Routes>
        {routesFor('')}
        {locales.filter((l) => l !== defaultLocale).map((l) => routesFor(`/${l}`))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
