import {
    DndContext, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors,
    type DragEndEvent,
  } from '@dnd-kit/core';
  import { useState } from 'react';
  import KanbanColumn from '@/components/board/KanbanColumn';
  import TicketCard from '@/components/board/TicketCard';
  import { TICKET_STATUSES } from '@/lib/labels';
  import type { Ticket, TicketStatus } from '@/types';
  
  interface Props {
    tickets: Ticket[];
    onMove: (ticket: Ticket, status: TicketStatus) => void;
    onOpen: (ticket: Ticket) => void;
    onAdd: (status: TicketStatus) => void;
  }
  
  export default function KanbanBoard({ tickets, onMove, onOpen, onAdd }: Props) {
    const [activeId, setActiveId] = useState<string | null>(null);
  
    const sensors = useSensors(
      // Souris : le glissement ne démarre qu'après 8 px de déplacement, donc un simple clic ouvre le ticket
      useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
      // Tactile : appui long de 250 ms, sinon c'est un défilement normal de la page
      useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    );
  
    const activeTicket = tickets.find((t) => t.id === activeId) ?? null;
  
    const handleDragEnd = ({ active, over }: DragEndEvent) => {
      setActiveId(null);
      if (!over) return; // lâché en dehors des colonnes
      const ticket = tickets.find((t) => t.id === active.id);
      const status = over.id as TicketStatus;
      if (ticket && ticket.status !== status) onMove(ticket, status);
    };
  
    return (
      <DndContext
        sensors={sensors}
        onDragStart={(e) => setActiveId(String(e.active.id))}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {TICKET_STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tickets={tickets.filter((t) => t.status === status)}
              onOpen={onOpen}
              onAdd={onAdd}
            />
          ))}
        </div>
  
        <DragOverlay>
          {activeTicket ? <TicketCard ticket={activeTicket} className="rotate-2 shadow-xl" /> : null}
        </DragOverlay>
      </DndContext>
    );
  }