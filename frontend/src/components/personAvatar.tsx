import { fullName, initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Person } from '@/types';

export function PersonAvatar({ person, className }: { person: Person | null; className?: string }) {
  return (
    <div
      title={fullName(person)}
      className={cn(
        'grid size-7 shrink-0 place-items-center rounded-full border-2 border-background bg-muted text-[11px] font-medium',
        className,
      )}
    >
      {person ? initials(person.firstName, person.lastName) : '?'}
    </div>
  );
}

// Pastilles superposées : « +2 » au-delà de max
export function AvatarStack({ people, max = 3 }: { people: Person[]; max?: number }) {
  if (people.length === 0) return <span className="text-xs text-muted-foreground">Non assigné</span>;
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <div className="flex -space-x-2">
      {shown.map((p) => <PersonAvatar key={p.id} person={p} />)}
      {extra > 0 && (
        <div className="grid size-7 place-items-center rounded-full border-2 border-background bg-muted text-[11px] font-medium">
          +{extra}
        </div>
      )}
    </div>
  );
}