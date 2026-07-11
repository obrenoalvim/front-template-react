import { defaultLocale, locales, type Locale } from '../i18n/config';

export function localeFromPathname(pathname: string): Locale {
  const first = pathname.split('/')[1];
  return (locales as readonly string[]).includes(first) ? (first as Locale) : defaultLocale;
}

export function stripLocale(pathname: string): string {
  const locale = localeFromPathname(pathname);
  if (locale === defaultLocale) return pathname;
  const stripped = pathname.slice(`/${locale}`.length);
  return stripped || '/';
}

export function localizePath(path: string, locale: Locale): string {
  const bare = stripLocale(path);
  if (locale === defaultLocale) return bare;
  return `/${locale}${bare === '/' ? '' : bare}`;
}
