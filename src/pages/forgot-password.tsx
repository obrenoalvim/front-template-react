import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { forgotPasswordSchema, type ForgotPasswordValues } from '../lib/schemas';
import { apiFetch, ApiError } from '../lib/api-client';
import { Button, Card, CardHeader, CardTitle, CardContent, Input, Label } from '../components/ui';

export function ForgotPassword() {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema(t)) });

  async function onSubmit(values: ForgotPasswordValues) {
    try {
      await apiFetch('/auth/forgot-password', { method: 'POST', body: values });
    } catch (error) {
      if (!(error instanceof ApiError)) toast.error(t('error_generic'));
    }
    toast.success(t('forgot_password_success'));
  }

  return (
    <div className="mx-auto max-w-sm p-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('forgot_password_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">{t('auth_email_label')}</Label>
              <Input id="email" type="email" autoComplete="email" {...register('email')} />
              {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {t('forgot_password_submit')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
