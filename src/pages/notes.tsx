import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { apiFetch } from '../lib/api-client';
import { noteSchema } from '../lib/schemas';
import { useAuthStore } from '../store/auth-store';
import { Button, Card, CardContent, Dialog, Input, Label, Table } from '../components/ui';

type Note = { id: string; title: string; content: string; createdAt: string; updatedAt: string };

export function Notes() {
  const { t } = useTranslation();
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  const notesQuery = useQuery({
    queryKey: ['notes'],
    queryFn: () => apiFetch<Note[]>('/api/notes', { accessToken }),
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ title?: string; content?: string }>({});

  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function openCreate() {
    setEditing(null);
    setTitle('');
    setContent('');
    setFieldErrors({});
    setDialogOpen(true);
  }

  function openEdit(note: Note) {
    setEditing(note);
    setTitle(note.title);
    setContent(note.content);
    setFieldErrors({});
    setDialogOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (input: { title: string; content: string }) =>
      editing
        ? apiFetch<Note>(`/api/notes/${editing.id}`, { method: 'PUT', body: input, accessToken })
        : apiFetch<Note>('/api/notes', { method: 'POST', body: input, accessToken }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success(editing ? t('notes_updated') : t('notes_created'));
      setDialogOpen(false);
    },
    onError: () => toast.error(t('error_generic')),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/notes/${id}`, { method: 'DELETE', accessToken }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success(t('notes_deleted'));
      setDeleteOpen(false);
    },
    onError: () => toast.error(t('error_generic')),
  });

  function submit() {
    const result = noteSchema(t).safeParse({ title, content });
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      setFieldErrors({ title: flat.title?.[0], content: flat.content?.[0] });
      return;
    }
    setFieldErrors({});
    saveMutation.mutate(result.data);
  }

  const columns = [
    { key: 'title', label: t('notes_column_title'), sortable: true },
    {
      key: 'updatedAt',
      label: t('notes_column_updated'),
      sortable: true,
      format: (value: unknown) => new Date(value as string).toLocaleString(),
    },
  ];

  const rows = notesQuery.data ?? [];

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t('notes_title')}</h1>
        <Button onClick={openCreate}>{t('notes_new')}</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {notesQuery.isPending ? (
            <p className="text-muted-foreground text-sm">…</p>
          ) : notesQuery.isError ? (
            <div className="flex items-center gap-3">
              <p role="alert" className="text-destructive text-sm">
                {t('error_generic')}
              </p>
              <Button variant="outline" size="sm" onClick={() => notesQuery.refetch()}>
                {t('retry')}
              </Button>
            </div>
          ) : rows.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t('notes_empty')}</p>
          ) : (
            <Table
              columns={columns}
              rows={rows}
              rowActions={(row) => (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(notesQuery.data!.find((n) => n.id === row.id)!)}
                  >
                    {t('notes_edit')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeleteTarget(notesQuery.data!.find((n) => n.id === row.id)!);
                      setDeleteOpen(true);
                    }}
                  >
                    {t('notes_delete')}
                  </Button>
                </div>
              )}
            />
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? t('notes_edit') : t('notes_new')}
        footer={
          <>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {t('notes_cancel')}
            </Button>
            <Button onClick={submit} disabled={saveMutation.isPending}>
              {t('notes_save')}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="note-title">{t('notes_title_label')}</Label>
            <Input id="note-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            {fieldErrors.title && <p className="text-destructive text-sm">{fieldErrors.title}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="note-content">{t('notes_content_label')}</Label>
            <Input id="note-content" value={content} onChange={(e) => setContent(e.target.value)} />
            {fieldErrors.content && (
              <p className="text-destructive text-sm">{fieldErrors.content}</p>
            )}
          </div>
        </div>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t('notes_delete_confirm_title')}
        description={t('notes_delete_confirm_description')}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              {t('notes_cancel')}
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
            >
              {t('notes_delete')}
            </Button>
          </>
        }
      />
    </div>
  );
}
