import { AvatarStack } from '@/components/personAvatar';
import { formatDate, isOverdue } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Ticket } from '@/types';

export default function TicketCard({ ticket, className }: { ticket: Ticket; className?: string }) {
  const overdue = isOverdue(ticket.dueDate, ticket.status);
  return (
    <div className={cn('select-none rounded-lg border bg-card p-3 shadow-sm', className)}>
      <p className="text-sm font-medium leading-snug">{ticket.title}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={cn(
            'rounded px-1.5 py-0.5 text-xs',
            overdue ? 'bg-destructive/10 font-medium text-destructive' : 'text-muted-foreground',
          )}
        >
          {overdue && 'En retard · '}
          {formatDate(ticket.dueDate)}
        </span>
        <AvatarStack people={ticket.assignees} />
      </div>
    </div>
  );
}