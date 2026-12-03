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