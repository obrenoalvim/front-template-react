import { useTranslation } from 'react-i18next';
import { LocaleLink } from '../components/locale-link';
import { buttonVariants, Card, CardHeader, CardTitle, CardContent } from '../components/ui';

export function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-sm p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('not_found_title')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p>{t('not_found_description')}</p>
          <LocaleLink to="/" className={buttonVariants()}>
            {t('not_found_home')}
          </LocaleLink>
        </CardContent>
      </Card>
    </div>
  );
}
