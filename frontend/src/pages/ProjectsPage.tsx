import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '@/api/client';
import { useProjects } from '@/api/projects';
import ProjectFormDialog from '@/components/projects/ProjectFormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { projectStatusLabel, roleLabel } from '@/lib/labels';
import type { ProjectStatus } from '@/types';

type Filter = 'ALL' | ProjectStatus;
const filters: { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'Tous' },
  { value: 'ACTIVE', label: 'Actifs' },
  { value: 'INACTIVE', label: 'Inactifs' },
  { value: 'ARCHIVED', label: 'Archivés' },
];

export default function ProjectsPage() {
  const { data, isLoading, error } = useProjects();
  const [filter, setFilter] = useState<Filter>('ALL');
  const [creating, setCreating] = useState(false);

  const projects = (data ?? []).filter((p) => filter === 'ALL' || p.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Mes projets</h1>
        <Button onClick={() => setCreating(true)}>Nouveau projet</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Button
            key={f.value}
            size="sm"
            variant={filter === f.value ? 'default' : 'outline'}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {isLoading && <p className="text-muted-foreground">Chargement…</p>}
      {error && <p className="text-destructive">{getErrorMessage(error)}</p>}

      {data && projects.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="text-muted-foreground">
            {data.length === 0 ? "Vous n'avez pas encore de projet." : 'Aucun projet dans cette catégorie.'}
          </p>
          {data.length === 0 && (
            <Button className="mt-4" onClick={() => setCreating(true)}>Créer mon premier projet</Button>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
          <Link key={p.id} to={`/projects/${p.id}`} className="block">
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{p.name}</CardTitle>
                  <Badge variant={p.status === 'ACTIVE' ? 'default' : 'secondary'}>
                    {projectStatusLabel[p.status]}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">{p.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-between text-sm text-muted-foreground">
                <span>{roleLabel[p.myRole]}</span>
                <span>{p._count.members} membre(s) · {p._count.tickets} ticket(s)</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <ProjectFormDialog open={creating} onOpenChange={setCreating} />
    </div>
  );
}