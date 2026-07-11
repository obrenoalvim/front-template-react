import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { apiFetch } from '../lib/api-client';
import { LocaleLink } from '../components/locale-link';
import { Button, Card, CardHeader, CardTitle, CardContent } from '../components/ui';

export function VerifyEmail() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>('pending');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    apiFetch(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="mx-auto max-w-sm p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('verify_email_title')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {status !== 'pending' && (
            <p className={status === 'error' ? 'text-destructive' : ''}>
              {status === 'success' ? t('verify_email_success') : t('verify_email_error')}
            </p>
          )}
          <LocaleLink to="/login">
            <Button className="w-full">{t('nav_login')}</Button>
          </LocaleLink>
        </CardContent>
      </Card>
    </div>
  );
}
