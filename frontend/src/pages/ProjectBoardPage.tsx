import { useProjectContext } from '@/lib/project-context';

export default function ProjectBoardPage() {
  const { project } = useProjectContext();
  return (
    <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
      <p className="font-medium text-foreground">Tableau Kanban</p>
      <p className="mt-1 text-sm">
        {project._count.tickets} ticket(s) dans ce projet. Le tableau arrive au Jour 5.
      </p>
    </div>
  );
}