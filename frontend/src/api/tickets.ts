import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';
import { projectKeys } from '@/api/projects';
import type { Ticket, TicketComment, TicketStatus } from '@/types';

export interface TicketInput {
  title: string;
  description: string;
  status: TicketStatus;
  dueDate: string; // AAAA-MM-JJ
}

export const ticketKeys = {
  list: (projectId: string) => ['projects', projectId, 'tickets'] as const,
  detail: (ticketId: string) => ['tickets', ticketId] as const,
  comments: (ticketId: string) => ['tickets', ticketId, 'comments'] as const,
};

/* ---------- Tickets ---------- */

export function useTickets(projectId: string) {
  return useQuery({
    queryKey: ticketKeys.list(projectId),
    queryFn: async () => (await api.get<Ticket[]>(`/projects/${projectId}/tickets`)).data,
  });
}

export function useTicket(ticketId: string) {
  return useQuery({
    queryKey: ticketKeys.detail(ticketId),
    queryFn: async () => (await api.get<Ticket>(`/tickets/${ticketId}`)).data,
    enabled: ticketId !== '',
    retry: false,
  });
}

export function useCreateTicket(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: TicketInput & { assigneeIds: string[] }) =>
      (await api.post<Ticket>(`/projects/${projectId}/tickets`, input)).data,
    // Recharge tout ce qui commence par ['projects'] : liste des tickets ET compteurs des cartes projet
    onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

export function useUpdateTicket(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<TicketInput>) =>
      (await api.patch<Ticket>(`/tickets/${ticketId}`, input)).data,
    onSuccess: (ticket) => {
      qc.setQueryData(ticketKeys.detail(ticketId), ticket);
      qc.invalidateQueries({ queryKey: ticketKeys.list(ticket.projectId) });
    },
  });
}

export function useSetAssignees(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (assigneeIds: string[]) =>
      (await api.put<Ticket>(`/tickets/${ticketId}/assignees`, { assigneeIds })).data,
    onSuccess: (ticket) => {
      qc.setQueryData(ticketKeys.detail(ticketId), ticket);
      qc.invalidateQueries({ queryKey: ticketKeys.list(ticket.projectId) });
    },
  });
}

// Changement de statut OPTIMISTE : l'interface bouge avant la réponse du serveur
// et revient en arrière si le serveur refuse.
export function useUpdateTicketStatus(projectId: string) {
  const qc = useQueryClient();
  const listKey = ticketKeys.list(projectId);

  return useMutation({
    mutationFn: async ({ ticketId, status }: { ticketId: string; status: TicketStatus }) =>
      (await api.patch<Ticket>(`/tickets/${ticketId}/status`, { status })).data,

    onMutate: async ({ ticketId, status }) => {
      await qc.cancelQueries({ queryKey: listKey });
      await qc.cancelQueries({ queryKey: ticketKeys.detail(ticketId), exact: true });

      const previousList = qc.getQueryData<Ticket[]>(listKey);
      const previousDetail = qc.getQueryData<Ticket>(ticketKeys.detail(ticketId));

      qc.setQueryData<Ticket[]>(listKey, (old) =>
        old?.map((t) => (t.id === ticketId ? { ...t, status } : t)),
      );
      qc.setQueryData<Ticket>(ticketKeys.detail(ticketId), (old) => (old ? { ...old, status } : old));

      return { previousList, previousDetail, ticketId };
    },

    onError: (_error, _vars, ctx) => {
      if (!ctx) return;
      if (ctx.previousList) qc.setQueryData(listKey, ctx.previousList);
      if (ctx.previousDetail) qc.setQueryData(ticketKeys.detail(ctx.ticketId), ctx.previousDetail);
    },

    // Dans tous les cas, on se resynchronise avec le serveur
    onSettled: (_data, _error, vars) => {
      qc.invalidateQueries({ queryKey: listKey });
      qc.invalidateQueries({ queryKey: ticketKeys.detail(vars.ticketId), exact: true });
    },
  });
}

export function useDeleteTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ticketId: string) => {
      await api.delete(`/tickets/${ticketId}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

/* ---------- Commentaires ---------- */

export function useComments(ticketId: string) {
  return useQuery({
    queryKey: ticketKeys.comments(ticketId),
    queryFn: async () => (await api.get<TicketComment[]>(`/tickets/${ticketId}/comments`)).data,
  });
}

export function useAddComment(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (content: string) =>
      (await api.post<TicketComment>(`/tickets/${ticketId}/comments`, { content })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.comments(ticketId) }),
  });
}

export function useUpdateComment(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) =>
      (await api.patch<TicketComment>(`/comments/${id}`, { content })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.comments(ticketId) }),
  });
}

export function useDeleteComment(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/comments/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ticketKeys.comments(ticketId) }),
  });
}