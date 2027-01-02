import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router';
import { apiFetch } from '../lib/api-client';
import { useAuthStore } from '../store/auth-store';
import { localizePath, localeFromPathname } from '../lib/locale';
import { Button, Card, CardContent, Table } from '../components/ui';

type UserSummary = { id: string; email: string; role: string };

export function Admin() {
  const { t } = useTranslation();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);

  const usersQuery = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => apiFetch<UserSummary[]>('/admin/users', { accessToken }),
    enabled: user?.role === 'ADMIN',
  });

  if (user?.role !== 'ADMIN') {
    return <Navigate to={localizePath('/', localeFromPathname(location.pathname))} replace />;
  }

  const columns = [
    { key: 'email', label: t('admin_users_column_email'), sortable: true },
    { key: 'role', label: t('admin_users_column_role'), sortable: true },
  ];

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-xl font-semibold">{t('admin_title')}</h1>
      <Card>
        <CardContent className="pt-6">
          {usersQuery.isPending ? (
            <p className="text-muted-foreground text-sm">…</p>
          ) : usersQuery.isError ? (
            <div className="flex items-center gap-3">
              <p role="alert" className="text-destructive text-sm">
                {t('error_generic')}
              </p>
              <Button variant="outline" size="sm" onClick={() => usersQuery.refetch()}>
                {t('retry')}
              </Button>
            </div>
          ) : (
            <Table columns={columns} rows={usersQuery.data ?? []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
