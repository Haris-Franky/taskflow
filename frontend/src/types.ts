export interface User {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    createdAt: string;
  }
  
  export interface RegisterInput {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    password: string;
  }
  
  export type ProjectStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  export type MemberRole = 'OWNER' | 'ADMIN' | 'TEAM';
  
  export interface Project {
    id: string;
    name: string;
    description: string;
    status: ProjectStatus;
    myRole: MemberRole;
    createdAt: string;
    _count: { members: number; tickets: number };
  }

  export interface Person {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  }
  
  export interface ProjectDetail extends Project {
    owner: Person | null;
  }
  
  export interface Member {
    projectId: string;
    userId: string;
    role: MemberRole;
    joinedAt: string;
    user: Person | null;
  }
  
  export type TicketStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
  
  export interface Ticket {
    id: string;
    projectId: string;
    creatorId: string;
    title: string;
    description: string;
    status: TicketStatus;
    dueDate: string; // ISO, minuit UTC
    createdAt: string;
    updatedAt: string;
    creator: Person | null;
    assignees: Person[];
  }
  
  // Nommé TicketComment pour ne pas entrer en conflit avec le type DOM « Comment »
  export interface TicketComment {
    id: string;
    ticketId: string;
    authorId: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    author: Person | null;
  }