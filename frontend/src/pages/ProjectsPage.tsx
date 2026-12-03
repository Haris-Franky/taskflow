import { useQuery } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/api/client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { projectStatusLabel, roleLabel } from '@/lib/labels';
import type { Project } from '@/types';

export default function ProjectsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => (await api.get<Project[]>('/projects')).data,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Mes projets</h1>

      {isLoading && <p className="text-muted-foreground">Chargement…</p>}
      {error && <p className="text-destructive">{getErrorMessage(error)}</p>}
      {data?.length === 0 && (
        <p className="text-muted-foreground">Aucun projet pour le moment.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data?.map((p) => (
          <Card key={p.id}>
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
        ))}
      </div>
    </div>
  );
}