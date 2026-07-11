import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { registerSchema, type RegisterValues } from '../lib/schemas';
import { apiFetch, ApiError } from '../lib/api-client';
import { LocaleLink } from '../components/locale-link';
import { Button, Card, CardHeader, CardTitle, CardContent, Input, Label } from '../components/ui';

export function Register() {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema(t)) });

  async function onSubmit(values: RegisterValues) {
    try {
      await apiFetch('/auth/register', { method: 'POST', body: values });
      toast.success(t('register_success'));
      reset();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        toast.error(t('register_error_conflict'));
      } else {
        toast.error(t('error_generic'));
      }
    }
  }

  return (
    <div className="mx-auto max-w-sm p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('register_title')}</CardTitle>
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
                autoComplete="new-password"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-destructive text-sm">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {t('register_submit')}
            </Button>
          </form>

          <div className="text-muted-foreground mt-4 text-sm">
            <LocaleLink to="/login" className="hover:text-foreground">
              {t('register_have_account')}
            </LocaleLink>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
