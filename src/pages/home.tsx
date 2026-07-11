import { useTranslation } from 'react-i18next';
import { Seo } from '../components/seo';
import { JsonLd } from '../components/json-ld';

export function Home() {
  const { t } = useTranslation();

  return (
    <>
      <Seo title={`${t('app_name')} — ${t('home_title')}`} description={t('home_subtitle')} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: t('app_name'),
          description: t('home_subtitle'),
        }}
      />
      <div className="mx-auto max-w-2xl p-6">
        <h1 className="text-2xl font-semibold">{t('home_title')}</h1>
        <p className="text-muted-foreground mt-2">{t('home_subtitle')}</p>
      </div>
    </>
  );
}
