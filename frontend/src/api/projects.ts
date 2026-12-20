import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Member, MemberRole, Project, ProjectDetail, ProjectStatus } from '@/types';

export interface ProjectInput {
  name: string;
  description: string;
  status: ProjectStatus;
}

export const projectKeys = {
  all: ['projects'] as const,
  detail: (id: string) => ['projects', id] as const,
  members: (id: string) => ['projects', id, 'members'] as const,
};

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.all,
    queryFn: async () => (await api.get<Project[]>('/projects')).data,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProjectInput) => (await api.post<Project>('/projects', input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

export function useUpdateProject(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<ProjectInput>) => (await api.patch(`/projects/${id}`, input)).data,
    // Invalide la liste ET le détail (tout ce qui commence par ['projects'])
    onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/projects/${id}`);
    },
    // exact : on ne recharge que la liste (recharger le détail d'un projet supprimé donnerait un 404)
    onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all, exact: true }),
  });
}


export function useAddMember(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { email: string; role: MemberRole }) =>
      (await api.post<Member>(`/projects/${projectId}/members`, input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

export function useRemoveMember(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId }: { userId: string; self: boolean }) => {
      await api.delete(`/projects/${projectId}/members/${userId}`);
    },
    onSuccess: (_data, vars) =>
      // Si on quitte soi-même le projet, son détail renverrait 404 : on ne recharge que la liste
      qc.invalidateQueries({ queryKey: projectKeys.all, exact: vars.self }),
  });
}

export function useProject(id: string) {
    return useQuery({
      queryKey: projectKeys.detail(id),
      queryFn: async () => (await api.get<ProjectDetail>(`/projects/${id}`)).data,
      enabled: id !== '',
      retry: false,
    });
  }
  
  export function useMembers(projectId: string) {
    return useQuery({
      queryKey: projectKeys.members(projectId),
      queryFn: async () => (await api.get<Member[]>(`/projects/${projectId}/members`)).data,
      enabled: projectId !== '',
    });
  }