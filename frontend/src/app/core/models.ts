export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
export interface User { id: number; fullName: string; email?: string; }
export type Role = 'OWNER' | 'MEMBER';
export interface Member {
  user: User;
  role: Role;
}
export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  priority: Priority;
  assignee?: User;
  dueDate?: string;
}