import { useTranslation } from 'react-i18next';
import { LocaleLink } from './locale-link';
import { LanguageSwitcher } from './language-switcher';
import { ThemeToggle } from './theme-toggle';
import { Button, buttonVariants } from './ui/button';
import { cn } from '../lib/utils';
import { useAuthStore } from '../store/auth-store';

export function SiteHeader() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <header className="border-border flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b p-3">
      <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <LocaleLink to="/" className="font-semibold">
          {t('app_name')}
        </LocaleLink>
        <LocaleLink to="/notes" className="text-muted-foreground hover:text-foreground">
          {t('nav_notes')}
        </LocaleLink>
        {user?.role === 'ADMIN' && (
          <LocaleLink to="/admin" className="text-muted-foreground hover:text-foreground">
            {t('nav_admin')}
          </LocaleLink>
        )}
      </nav>

      <div className="flex flex-wrap items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
        {user ? (
          <>
            <LocaleLink
              to="/account"
              className="text-muted-foreground hover:text-foreground text-sm"
            >
              {t('nav_account')}
            </LocaleLink>
            <Button variant="ghost" size="sm" onClick={() => logout()}>
              {t('nav_logout')}
            </Button>
          </>
        ) : (
          <>
            <LocaleLink
              to="/login"
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
            >
              {t('nav_login')}
            </LocaleLink>
            <LocaleLink to="/register" className={cn(buttonVariants({ size: 'sm' }))}>
              {t('nav_register')}
            </LocaleLink>
          </>
        )}
      </div>
    </header>
  );
}
