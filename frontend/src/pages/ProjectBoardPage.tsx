import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { useTickets, useUpdateTicketStatus } from '@/api/tickets';
import KanbanBoard from '@/components/board/KanbanBoard';
import TicketFormDialog from '@/components/tickets/TicketFormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { useProjectContext } from '@/lib/project-context';
import type { Ticket, TicketStatus } from '@/types';

export default function ProjectBoardPage() {
  const { project } = useProjectContext();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: tickets, isLoading, error } = useTickets(project.id);
  const updateStatus = useUpdateTicketStatus(project.id);

  const [creatingStatus, setCreatingStatus] = useState<TicketStatus | null>(null);
  const [mineOnly, setMineOnly] = useState(false);
  const [search, setSearch] = useState('');

  // Filtres côté client : la liste est déjà chargée
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tickets ?? []).filter((t) => {
      if (mineOnly && !t.assignees.some((a) => a.id === user?.id)) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tickets, mineOnly, search, user?.id]);

  const onMove = (ticket: Ticket, status: TicketStatus) =>
    updateStatus.mutate(
      { ticketId: ticket.id, status },
      // Pas de toast de succès : la carte bougée suffit. En cas d'échec, elle est déjà revenue en place.
      { onError: (error) => toast.error(getErrorMessage(error)) },
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          className="w-full sm:w-64"
          placeholder="Rechercher un ticket…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button variant={mineOnly ? 'default' : 'outline'} onClick={() => setMineOnly((v) => !v)}>
          Mes tickets
        </Button>
        <Button className="sm:ml-auto" onClick={() => setCreatingStatus('TODO')}>
          Nouveau ticket
        </Button>
      </div>

      {isLoading && <p className="text-muted-foreground">Chargement des tickets…</p>}
      {error && <p className="text-destructive">{getErrorMessage(error)}</p>}

      {tickets && (
        <>
          {tickets.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Aucun ticket pour le moment : cliquez sur « + » dans une colonne pour en créer un.
            </p>
          )}
          <KanbanBoard
            tickets={visible}
            onMove={onMove}
            onOpen={(t) => navigate(`/tickets/${t.id}`)}
            onAdd={setCreatingStatus}
          />
        </>
      )}

      <TicketFormDialog
        open={creatingStatus !== null}
        onOpenChange={(open) => !open && setCreatingStatus(null)}
        projectId={project.id}
        defaultStatus={creatingStatus ?? 'TODO'}
      />
    </div>
  );
}