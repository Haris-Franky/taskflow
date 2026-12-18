import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { useAddMember, useMembers, useRemoveMember } from '@/api/projects';
import ConfirmDialog from '@/components/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { initials } from '@/lib/format';
import { roleLabel } from '@/lib/labels';
import { useProjectContext } from '@/lib/project-context';
import type { Member, MemberRole } from '@/types';

// Même règle que le serveur (qui, lui, la fait respecter)
function canRemove(myId: string, myRole: MemberRole, target: Member) {
  if (target.role === 'OWNER') return false;
  return target.userId === myId || myRole === 'OWNER' || (myRole === 'ADMIN' && target.role === 'TEAM');
}

export default function ProjectMembersPage() {
  const { project } = useProjectContext();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: members, isLoading } = useMembers(project.id);
  const add = useAddMember(project.id);
  const remove = useRemoveMember(project.id);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberRole>('TEAM');
  const [toRemove, setToRemove] = useState<Member | null>(null);

  const canAdd = project.myRole === 'OWNER' || project.myRole === 'ADMIN';
  // Le propriétaire ajoute admins et équipe ; un admin n'ajoute que de l'équipe
  const roleOptions: MemberRole[] = project.myRole === 'OWNER' ? ['ADMIN', 'TEAM'] : ['TEAM'];

  const onAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      await add.mutateAsync({ email: email.trim(), role: canAdd && roleOptions.includes(role) ? role : 'TEAM' });
      toast.success('Membre ajouté');
      setEmail('');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const confirmRemove = () => {
    if (!toRemove) return;
    const self = toRemove.userId === user?.id;
    remove.mutate(
      { userId: toRemove.userId, self },
      {
        onSuccess: () => {
          toast.success(self ? 'Vous avez quitté le projet' : 'Membre retiré');
          if (self) navigate('/projects', { replace: true });
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <div className="space-y-6">
      {canAdd && (
        <Card>
          <CardHeader><CardTitle className="text-base">Ajouter un membre</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={onAdd} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="member-email">Email (la personne doit avoir un compte)</Label>
                <Input
                  id="member-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="prenom@exemple.com"
                />
              </div>
              {roleOptions.length > 1 && (
                <div className="space-y-2 sm:w-48">
                  <Label htmlFor="member-role">Rôle</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as MemberRole)}>
                    <SelectTrigger id="member-role"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {roleOptions.map((r) => (
                        <SelectItem key={r} value={r}>{roleLabel[r]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <Button type="submit" disabled={add.isPending}>
                {add.isPending ? 'Ajout…' : 'Ajouter'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Membres du projet</CardTitle></CardHeader>
        <CardContent className="divide-y">
          {isLoading && <p className="text-muted-foreground">Chargement…</p>}
          {members?.map((m) => {
            const isSelf = m.userId === user?.id;
            return (
              <div key={m.userId} className="flex items-center gap-3 py-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-sm font-medium">
                  {m.user ? initials(m.user.firstName, m.user.lastName) : '?'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {m.user ? `${m.user.firstName} ${m.user.lastName}` : 'Utilisateur inconnu'}
                    {isSelf && <span className="text-muted-foreground"> (vous)</span>}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{m.user?.email}</p>
                </div>
                <Badge variant={m.role === 'OWNER' ? 'default' : 'secondary'}>{roleLabel[m.role]}</Badge>
                {user && canRemove(user.id, project.myRole, m) && (
                  <Button variant="outline" size="sm" onClick={() => setToRemove(m)}>
                    {isSelf ? 'Quitter' : 'Retirer'}
                  </Button>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={toRemove !== null}
        onOpenChange={(open) => !open && setToRemove(null)}
        title={toRemove?.userId === user?.id ? 'Quitter ce projet ?' : 'Retirer ce membre ?'}
        description="Ses assignations sur les tickets de ce projet seront supprimées."
        confirmLabel={toRemove?.userId === user?.id ? 'Quitter' : 'Retirer'}
        onConfirm={confirmRemove}
      />
    </div>
  );
}