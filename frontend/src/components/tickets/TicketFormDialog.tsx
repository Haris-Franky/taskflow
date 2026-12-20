import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { getErrorMessage } from '@/api/client';
import { useMembers } from '@/api/projects';
import { useCreateTicket, useUpdateTicket } from '@/api/tickets';
import AssigneePicker from '@/components/tickets/AssigneePicker';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toDateInput } from '@/lib/format';
import { TICKET_STATUSES, ticketStatusLabel } from '@/lib/labels';
import type { Ticket, TicketStatus } from '@/types';

const schema = z.object({
  title: z.string().trim().min(1, 'Le titre est obligatoire').max(200, '200 caractères maximum'),
  description: z.string().trim().min(1, 'La description est obligatoire').max(5000, '5000 caractères maximum'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La date d'estimation est obligatoire"),
  assigneeIds: z.array(z.string()),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  ticket?: Ticket; // présent = modification
  defaultStatus?: TicketStatus; // colonne d'où l'on a cliqué sur « + »
}

export default function TicketFormDialog({ open, onOpenChange, projectId, ticket, defaultStatus }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{ticket ? 'Modifier le ticket' : 'Nouveau ticket'}</DialogTitle>
          <DialogDescription>
            Titre, description, statut et date d'estimation sont obligatoires.
          </DialogDescription>
        </DialogHeader>
        {/* Remonté à chaque ouverture : le formulaire repart toujours des bonnes valeurs */}
        <TicketForm
          projectId={projectId}
          ticket={ticket}
          defaultStatus={defaultStatus}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function TicketForm({ projectId, ticket, defaultStatus, onDone }: Omit<Props, 'open' | 'onOpenChange'> & { onDone: () => void }) {
  const create = useCreateTicket(projectId);
  const update = useUpdateTicket(ticket?.id ?? '');
  const { data: members } = useMembers(projectId);

  const {
    register, handleSubmit, control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: ticket?.title ?? '',
      description: ticket?.description ?? '',
      status: ticket?.status ?? defaultStatus ?? 'TODO',
      dueDate: ticket ? toDateInput(ticket.dueDate) : '',
      assigneeIds: [],
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      if (ticket) {
        // Les assignés d'un ticket existant se modifient depuis sa page (route dédiée)
        const { title, description, status, dueDate } = values;
        await update.mutateAsync({ title, description, status, dueDate });
        toast.success('Ticket modifié');
      } else {
        await create.mutateAsync(values);
        toast.success('Ticket créé');
      }
      onDone();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="title">Titre</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={4} {...register('description')} />
        {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="status">Statut</Label>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TICKET_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{ticketStatusLabel[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dueDate">Date d'estimation</Label>
          <Input id="dueDate" type="date" {...register('dueDate')} />
          {errors.dueDate && <p className="text-sm text-destructive">{errors.dueDate.message}</p>}
        </div>
      </div>

      {!ticket && (
        <div className="space-y-2">
          <Label>Assigner à</Label>
          <Controller
            control={control}
            name="assigneeIds"
            render={({ field }) => (
              <AssigneePicker members={members ?? []} value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Enregistrement…' : ticket ? 'Enregistrer' : 'Créer le ticket'}
      </Button>
    </form>
  );
}