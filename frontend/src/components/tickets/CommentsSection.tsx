import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { useAddComment, useComments, useDeleteComment, useUpdateComment } from '@/api/tickets';
import ConfirmDialog from '@/components/ConfirmDialog';
import { PersonAvatar } from '@/components/personAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { formatDateTime, fullName, wasEdited } from '@/lib/format';
import type { TicketComment } from '@/types';

export default function CommentsSection({ ticketId }: { ticketId: string }) {
  const { user } = useAuth();
  const { data: comments, isLoading, error } = useComments(ticketId);
  const add = useAddComment(ticketId);
  const update = useUpdateComment(ticketId);
  const remove = useDeleteComment(ticketId);

  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [toDelete, setToDelete] = useState<TicketComment | null>(null);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    const content = draft.trim();
    if (!content) return;
    try {
      await add.mutateAsync(content);
      setDraft('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const startEdit = (c: TicketComment) => {
    setEditingId(c.id);
    setEditText(c.content);
  };

  const saveEdit = async (c: TicketComment) => {
    const content = editText.trim();
    if (!content) return;
    try {
      await update.mutateAsync({ id: c.id, content });
      toast.success('Commentaire modifié');
      setEditingId(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    remove.mutate(toDelete.id, {
      onSuccess: () => toast.success('Commentaire supprimé'),
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Commentaires ({comments?.length ?? 0})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading && <p className="text-sm text-muted-foreground">Chargement…</p>}
        {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
        {comments?.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun commentaire pour le moment.</p>
        )}

        <ul className="space-y-5">
          {comments?.map((c) => {
            // Boutons visibles seulement pour l'auteur (le serveur refuse de toute façon les autres)
            const mine = c.authorId === user?.id;
            const isEditing = editingId === c.id;
            return (
              <li key={c.id} className="flex gap-3">
                <PersonAvatar person={c.author} className="size-8" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-medium">
                      {fullName(c.author)}
                      {mine && <span className="font-normal text-muted-foreground"> (vous)</span>}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(c.createdAt)}
                      {wasEdited(c.createdAt, c.updatedAt) && ' · modifié'}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <Textarea rows={3} value={editText} onChange={(e) => setEditText(e.target.value)} />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => saveEdit(c)}
                          disabled={update.isPending || !editText.trim()}
                        >
                          Enregistrer
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                          Annuler
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap break-words text-sm">{c.content}</p>
                  )}

                  {mine && !isEditing && (
                    <div className="flex gap-3 text-xs">
                      <button className="text-muted-foreground hover:underline" onClick={() => startEdit(c)}>
                        Modifier
                      </button>
                      <button className="text-muted-foreground hover:underline" onClick={() => setToDelete(c)}>
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <form onSubmit={submit} className="space-y-2 border-t pt-4">
          <Textarea
            rows={3}
            placeholder="Écrire un commentaire…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              // Ctrl+Entrée (ou Cmd+Entrée) envoie le commentaire
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                submit();
              }
            }}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Ctrl + Entrée pour envoyer</span>
            <Button type="submit" disabled={add.isPending || !draft.trim()}>
              {add.isPending ? 'Envoi…' : 'Commenter'}
            </Button>
          </div>
        </form>
      </CardContent>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer ce commentaire ?"
        description="Cette action est définitive."
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
      />
    </Card>
  );
}