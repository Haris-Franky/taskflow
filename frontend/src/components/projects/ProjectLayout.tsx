import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getErrorMessage } from '@/api/client';
import { useDeleteProject, useProject } from '@/api/projects';
import ConfirmDialog from '@/components/ConfirmDialog';
import ProjectFormDialog from '@/components/projects/ProjectFormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { projectStatusLabel, roleLabel } from '@/lib/labels';
import { cn } from '@/lib/utils';

const tab = ({ isActive }: { isActive: boolean }) =>
  cn(
    'border-b-2 px-1 pb-2 text-sm font-medium transition-colors',
    isActive ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
  );

export default function ProjectLayout() {
  const { projectId = '' } = useParams();
  const navigate = useNavigate();
  const { data: project, isLoading, error } = useProject(projectId);
  const del = useDeleteProject();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) return <p className="text-muted-foreground">Chargement…</p>;
  if (error || !project) {
    return (
      <div className="space-y-4">
        <p className="text-destructive">{getErrorMessage(error)}</p>
        <Button variant="outline" asChild><Link to="/projects">Retour aux projets</Link></Button>
      </div>
    );
  }

  // L'interface masque les boutons, mais c'est le serveur qui fait respecter les règles
  const canEdit = project.myRole === 'OWNER' || project.myRole === 'ADMIN';
  const canDelete = project.myRole === 'OWNER';

  const onDelete = async () => {
    try {
      await del.mutateAsync(project.id);
      toast.success('Projet supprimé');
      navigate('/projects', { replace: true });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link to="/projects" className="text-sm text-muted-foreground hover:underline">← Mes projets</Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
              <Badge variant={project.status === 'ACTIVE' ? 'default' : 'secondary'}>
                {projectStatusLabel[project.status]}
              </Badge>
              <Badge variant="outline">{roleLabel[project.myRole]}</Badge>
            </div>
            <p className="max-w-3xl text-sm text-muted-foreground">{project.description}</p>
          </div>
          <div className="flex gap-2">
            {canEdit && <Button variant="outline" onClick={() => setEditing(true)}>Modifier</Button>}
            {canDelete && (
              <Button variant="destructive" onClick={() => setConfirmDelete(true)}>Supprimer</Button>
            )}
          </div>
        </div>
      </div>

      <nav className="flex gap-6 border-b">
        <NavLink to={`/projects/${project.id}`} end className={tab}>Tableau</NavLink>
        <NavLink to={`/projects/${project.id}/members`} className={tab}>
          Membres ({project._count.members})
        </NavLink>
      </nav>

      <Outlet context={{ project }} />

      <ProjectFormDialog open={editing} onOpenChange={setEditing} project={project} />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Supprimer ce projet ?"
        description="Les membres, tickets et commentaires du projet seront définitivement supprimés."
        confirmLabel="Supprimer définitivement"
        onConfirm={onDelete}
      />
    </div>
  );
}