import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { changePasswordSchema, type ChangePasswordValues } from '../lib/schemas';
import { apiFetch, ApiError } from '../lib/api-client';
import { useAuthStore } from '../store/auth-store';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Dialog,
  Input,
  Label,
} from '../components/ui';

export function Account() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const logout = useAuthStore((s) => s.logout);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema(t)) });

  async function onSubmit(values: ChangePasswordValues) {
    try {
      await apiFetch('/account/password', {
        method: 'PATCH',
        body: { currentPassword: values.currentPassword, newPassword: values.newPassword },
        accessToken,
      });
      toast.success(t('account_change_password_success'));
      reset();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error(t('login_error_invalid_credentials'));
      } else {
        toast.error(t('error_generic'));
      }
    }
  }

  async function handleDelete() {
    try {
      await apiFetch('/account', { method: 'DELETE', accessToken });
    } catch {
      toast.error(t('error_generic'));
      return;
    }
    setDeleteOpen(false);
    await logout();
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">{t('account_title')}</h1>
      <p className="text-muted-foreground text-sm">{user?.email}</p>

      <Card>
        <CardHeader>
          <CardTitle>{t('account_change_password_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="currentPassword">{t('auth_current_password_label')}</Label>
              <Input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                {...register('currentPassword')}
              />
              {errors.currentPassword && (
                <p className="text-destructive text-sm">{errors.currentPassword.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="newPassword">{t('auth_new_password_label')}</Label>
              <Input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                {...register('newPassword')}
              />
              {errors.newPassword && (
                <p className="text-destructive text-sm">{errors.newPassword.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirmPassword">{t('auth_confirm_password_label')}</Label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="text-destructive text-sm">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {t('account_change_password_submit')}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle>{t('account_delete_title')}</CardTitle>
          <CardDescription>{t('account_delete_description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            {t('account_delete_title')}
          </Button>
        </CardContent>
      </Card>

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t('account_delete_confirm_title')}
        description={t('account_delete_confirm_description')}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              {t('account_delete_cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              {t('account_delete_submit')}
            </Button>
          </>
        }
      />
    </div>
  );
}
