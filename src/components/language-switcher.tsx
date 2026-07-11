import { useLocation, useNavigate } from 'react-router';
import { locales, type Locale } from '../i18n/config';
import { localeFromPathname, localizePath } from '../lib/locale';

const localeLabels: Record<Locale, string> = { en: 'EN', pt: 'PT' };

export function LanguageSwitcher() {
  const location = useLocation();
  const navigate = useNavigate();
  const current = localeFromPathname(location.pathname);

  return (
    <label className="flex items-center gap-1 text-sm">
      <span className="sr-only">Language</span>
      <select
        className="border-input bg-background rounded-md border px-2 py-1 text-sm"
        value={current}
        onChange={(e) => {
          const locale = e.target.value as Locale;
          navigate(localizePath(location.pathname + location.search, locale));
        }}
      >
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {localeLabels[locale]}
          </option>
        ))}
      </select>
    </label>
  );
}
