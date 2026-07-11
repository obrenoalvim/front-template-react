import { Link, useLocation, type LinkProps } from 'react-router';
import { localeFromPathname, localizePath } from '../lib/locale';

/** Locale-aware wrapper around react-router's Link — prefixes `to` with the current locale. */
export function LocaleLink({ to, ...rest }: LinkProps) {
  const location = useLocation();
  const locale = localeFromPathname(location.pathname);
  const target = typeof to === 'string' ? localizePath(to, locale) : to;
  return <Link to={target} {...rest} />;
}
