import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { useProject } from '@/api/projects';
import { useDeleteTicket, useTicket, useUpdateTicketStatus } from '@/api/tickets';
import ConfirmDialog from '@/components/ConfirmDialog';
import ErrorState from '@/components/ErrorState';
import { PersonAvatar } from '@/components/personAvatar';
import AssigneesDialog from '@/components/tickets/AssigneesDialog';
import CommentsSection from '@/components/tickets/CommentsSection';
import TicketFormDialog from '@/components/tickets/TicketFormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { formatDate, formatDateTime, fullName, isOverdue } from '@/lib/format';
import { TICKET_STATUSES, ticketStatusLabel } from '@/lib/labels';
import type { TicketStatus } from '@/types';

export default function TicketPage() {
  const { ticketId = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: ticket, isLoading, error } = useTicket(ticketId);
  // Le projet n'est chargé qu'une fois le ticket connu (enabled: id !== '')
  const { data: project } = useProject(ticket?.projectId ?? '');
  const updateStatus = useUpdateTicketStatus(ticket?.projectId ?? '');
  const del = useDeleteTicket();

  const [editing, setEditing] = useState(false);
  const [editingAssignees, setEditingAssignees] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) return <p className="text-muted-foreground">Chargement…</p>;
  if (error || !ticket) {
    return <ErrorState message={getErrorMessage(error)} backTo="/projects" backLabel="Retour aux projets" />;
  }

  // Règle du sujet : seul le créateur du ticket peut le supprimer (le serveur le vérifie aussi)
  const isCreator = ticket.creatorId === user?.id;
  const overdue = isOverdue(ticket.dueDate, ticket.status);

  const onStatusChange = (status: TicketStatus) =>
    updateStatus.mutate(
      { ticketId: ticket.id, status },
      { onError: (e) => toast.error(getErrorMessage(e)) },
    );

  const onDelete = async () => {
    try {
      await del.mutateAsync(ticket.id);
      toast.success('Ticket supprimé');
      navigate(`/projects/${ticket.projectId}`, { replace: true });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <Link to={`/projects/${ticket.projectId}`} className="text-sm text-muted-foreground hover:underline">
        ← {project?.name ?? 'Retour au projet'}
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{ticket.title}</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditing(true)}>Modifier</Button>
          {isCreator && (
            <Button variant="destructive" onClick={() => setConfirmDelete(true)}>Supprimer</Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Description</CardTitle></CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap break-words text-sm">{ticket.description}</p>
            </CardContent>
          </Card>

          <CommentsSection ticketId={ticket.id} />
        </div>

        <aside>
          <Card>
            <CardContent className="space-y-5 pt-6 text-sm">
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase text-muted-foreground">Statut</p>
                <Select value={ticket.status} onValueChange={(v) => onStatusChange(v as TicketStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TICKET_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{ticketStatusLabel[s]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase text-muted-foreground">Date d'estimation</p>
                <p className="flex items-center gap-2">
                  {formatDate(ticket.dueDate)}
                  {overdue && <Badge variant="destructive">En retard</Badge>}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase text-muted-foreground">Assignés</p>
                  <Button variant="ghost" size="sm" onClick={() => setEditingAssignees(true)}>Modifier</Button>
                </div>
                {ticket.assignees.length === 0 && <p className="text-muted-foreground">Personne n'est assigné.</p>}
                <ul className="space-y-2">
                  {ticket.assignees.map((a) => (
                    <li key={a.id} className="flex items-center gap-2">
                      <PersonAvatar person={a} />
                      <span className="truncate">{fullName(a)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase text-muted-foreground">Créé par</p>
                <p className="flex items-center gap-2">
                  <PersonAvatar person={ticket.creator} />
                  <span className="truncate">{fullName(ticket.creator)}</span>
                </p>
                <p className="text-muted-foreground">le {formatDateTime(ticket.createdAt)}</p>
                {!isCreator && (
                  <p className="text-xs text-muted-foreground">
                    Seul le créateur du ticket peut le supprimer.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      <TicketFormDialog
        open={editing}
        onOpenChange={setEditing}
        projectId={ticket.projectId}
        ticket={ticket}
      />
      <AssigneesDialog open={editingAssignees} onOpenChange={setEditingAssignees} ticket={ticket} />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Supprimer ce ticket ?"
        description="Le ticket et tous ses commentaires seront définitivement supprimés."
        confirmLabel="Supprimer définitivement"
        onConfirm={onDelete}
      />
    </div>
  );
}