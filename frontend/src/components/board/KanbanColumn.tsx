import { useDraggable, useDroppable } from '@dnd-kit/core';
import TicketCard from '@/components/board/TicketCard';
import { Button } from '@/components/ui/button';
import { ticketStatusDot, ticketStatusLabel } from '@/lib/labels';
import { cn } from '@/lib/utils';
import type { Ticket, TicketStatus } from '@/types';

function DraggableCard({ ticket, onOpen }: { ticket: Ticket; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: ticket.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onOpen();
      }}
      // La carte d'origine reste en place, atténuée, pendant que l'overlay suit le curseur
      className={cn('cursor-grab touch-manipulation active:cursor-grabbing', isDragging && 'opacity-40')}
    >
      <TicketCard ticket={ticket} />
    </div>
  );
}

interface Props {
  status: TicketStatus;
  tickets: Ticket[];
  onOpen: (ticket: Ticket) => void;
  onAdd: (status: TicketStatus) => void;
}

export default function KanbanColumn({ status, tickets, onOpen, onAdd }: Props) {
  // Toute la colonne est une zone de dépôt : son identifiant est le statut
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={cn(
        'flex min-w-[260px] flex-1 flex-col rounded-xl bg-muted/60 p-3 transition-shadow',
        isOver && 'ring-2 ring-primary/40',
      )}
    >
      <header className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn('size-2.5 rounded-full', ticketStatusDot[status])} />
          <h2 className="text-sm font-semibold">{ticketStatusLabel[status]}</h2>
          <span className="text-xs text-muted-foreground">{tickets.length}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-base"
          aria-label={`Ajouter un ticket dans « ${ticketStatusLabel[status]} »`}
          onClick={() => onAdd(status)}
        >
          +
        </Button>
      </header>

      <div className="flex min-h-24 flex-1 flex-col gap-2">
        {tickets.map((t) => (
          <DraggableCard key={t.id} ticket={t} onOpen={() => onOpen(t)} />
        ))}
        {tickets.length === 0 && (
          <p className="py-6 text-center text-xs text-muted-foreground">Aucun ticket</p>
        )}
      </div>
    </section>
  );
}