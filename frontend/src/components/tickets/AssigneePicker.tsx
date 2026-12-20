import { PersonAvatar } from '@/components/personAvatar';
import { Checkbox } from '@/components/ui/checkbox';
import { fullName } from '@/lib/format';
import { roleLabel } from '@/lib/labels';
import type { Member } from '@/types';

interface Props {
  members: Member[];
  value: string[]; // ids des personnes cochées
  onChange: (ids: string[]) => void;
}

export default function AssigneePicker({ members, value, onChange }: Props) {
  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((v) => v !== id));

  return (
    <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border p-2">
      {members.length === 0 && <p className="p-2 text-sm text-muted-foreground">Chargement des membres…</p>}
      {members.map((m) => (
        <label
          key={m.userId}
          htmlFor={`assignee-${m.userId}`}
          className="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 hover:bg-muted"
        >
          <Checkbox
            id={`assignee-${m.userId}`}
            checked={value.includes(m.userId)}
            onCheckedChange={(checked) => toggle(m.userId, checked === true)}
          />
          <PersonAvatar person={m.user} />
          <span className="min-w-0 flex-1 truncate text-sm">{fullName(m.user)}</span>
          <span className="text-xs text-muted-foreground">{roleLabel[m.role]}</span>
        </label>
      ))}
    </div>
  );
}