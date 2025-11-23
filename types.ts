export enum Role {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  REVIEW_PENDING = 'REVIEW_PENDING'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
}

export interface MOM {
  id: string;
  title: string;
  date: string;
  content: string;
  summary?: string;
  createdBy: string;
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  assigneeId: string; // User ID
  assignerId: string; // Admin ID
  dueDate: string;
  status: TaskStatus;
  momId?: string; // Linked MOM
  proofUrl?: string; // Mock URL for uploaded file
  proofComment?: string;
  createdAt: number;
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  moms: MOM[];
  tasks: Task[];
}