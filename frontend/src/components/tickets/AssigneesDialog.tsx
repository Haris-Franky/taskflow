import { useState } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { useMembers } from '@/api/projects';
import { useSetAssignees } from '@/api/tickets';
import AssigneePicker from '@/components/tickets/AssigneePicker';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import type { Ticket } from '@/types';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: Ticket;
}

export default function AssigneesDialog({ open, onOpenChange, ticket }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assignés</DialogTitle>
          <DialogDescription>Seuls les membres du projet peuvent être assignés.</DialogDescription>
        </DialogHeader>
        <AssigneesForm ticket={ticket} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function AssigneesForm({ ticket, onDone }: { ticket: Ticket; onDone: () => void }) {
  const { data: members } = useMembers(ticket.projectId);
  const setAssignees = useSetAssignees(ticket.id);
  const [selected, setSelected] = useState<string[]>(ticket.assignees.map((a) => a.id));

  const save = async () => {
    try {
      await setAssignees.mutateAsync(selected);
      toast.success('Assignés mis à jour');
      onDone();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-4">
      <AssigneePicker members={members ?? []} value={selected} onChange={setSelected} />
      <Button className="w-full" onClick={save} disabled={setAssignees.isPending}>
        {setAssignees.isPending ? 'Enregistrement…' : 'Enregistrer'}
      </Button>
    </div>
  );
}