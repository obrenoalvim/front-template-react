import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { loginSchema, type LoginValues } from '../lib/schemas';
import { apiFetch, ApiError } from '../lib/api-client';
import { useAuthStore } from '../store/auth-store';
import { LocaleLink } from '../components/locale-link';
import { Button, Card, CardHeader, CardTitle, CardContent, Input, Label } from '../components/ui';

export function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setTokens = useAuthStore((s) => s.setTokens);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema(t)) });

  useEffect(() => {
    if (searchParams.get('resetSuccess')) toast.success(t('reset_password_success'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(values: LoginValues) {
    try {
      const tokens = await apiFetch<{ accessToken: string; refreshToken: string }>('/auth/login', {
        method: 'POST',
        body: values,
      });
      setTokens(tokens);
      const redirectTo = searchParams.get('redirectTo');
      navigate(redirectTo && /^\/(?![/\\])/.test(redirectTo) ? redirectTo : '/');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error(t('login_error_invalid_credentials'));
      } else {
        toast.error(t('error_generic'));
      }
    }
  }

  return (
    <div className="mx-auto max-w-sm p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('login_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">{t('auth_email_label')}</Label>
              <Input id="email" type="email" autoComplete="email" {...register('email')} />
              {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">{t('auth_password_label')}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-destructive text-sm">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {t('login_submit')}
            </Button>
          </form>

          <div className="text-muted-foreground mt-4 flex justify-between text-sm">
            <LocaleLink to="/register" className="hover:text-foreground">
              {t('login_no_account')}
            </LocaleLink>
            <LocaleLink to="/forgot-password" className="hover:text-foreground">
              {t('login_forgot_password')}
            </LocaleLink>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
