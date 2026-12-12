import { Person } from '../common/people';
import { TicketDocument } from '../schemas/ticket.schema';

export function serializeTicket(ticket: TicketDocument, people: Map<string, Person>) {
  return {
    ...ticket.toJSON(),
    projectId: String(ticket.projectId),
    creatorId: String(ticket.creatorId),
    creator: people.get(String(ticket.creatorId)) ?? null,
    assignees: ticket.assignees
      .map((id) => people.get(String(id)))
      .filter((p): p is Person => Boolean(p)),
  };
}