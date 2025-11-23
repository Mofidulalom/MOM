import { User, Role, MOM, Task, TaskStatus } from '../types';

// Mock Data
const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Admin', email: 'admin@syncmom.com', role: Role.ADMIN, avatar: 'https://picsum.photos/id/64/100/100' },
  { id: 'u2', name: 'Bob Engineer', email: 'bob@syncmom.com', role: Role.EMPLOYEE, avatar: 'https://picsum.photos/id/91/100/100' },
  { id: 'u3', name: 'Charlie Designer', email: 'charlie@syncmom.com', role: Role.EMPLOYEE, avatar: 'https://picsum.photos/id/103/100/100' },
  { id: 'u4', name: 'Dana Marketing', email: 'dana@syncmom.com', role: Role.EMPLOYEE, avatar: 'https://picsum.photos/id/129/100/100' },
];

const MOCK_MOMS: MOM[] = [
  {
    id: 'm1',
    title: 'Q1 Kickoff Meeting',
    date: '2023-10-15',
    content: 'Discussed Q1 goals. Revenue target increased by 10%. Marketing needs a new campaign for the summer product line. Tech team needs to resolve the server latency issues by end of month.',
    summary: '- Q1 Revenue target +10%\n- Summer campaign needed\n- Server latency fix required.',
    createdBy: 'u1',
    createdAt: Date.now() - 10000000
  }
];

const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Fix Server Latency',
    description: 'Investigate database queries causing slow load times.',
    assigneeId: 'u2',
    assignerId: 'u1',
    dueDate: '2023-10-30',
    status: TaskStatus.IN_PROGRESS,
    momId: 'm1',
    createdAt: Date.now() - 5000000
  },
  {
    id: 't2',
    title: 'Draft Summer Campaign',
    description: 'Create initial moodboard and copy for summer line.',
    assigneeId: 'u4',
    assignerId: 'u1',
    dueDate: '2023-11-05',
    status: TaskStatus.PENDING,
    momId: 'm1',
    createdAt: Date.now() - 5000000
  }
];

// Helper to init storage
export const initStorage = () => {
  if (!localStorage.getItem('syncmom_users')) {
    localStorage.setItem('syncmom_users', JSON.stringify(MOCK_USERS));
  }
  if (!localStorage.getItem('syncmom_moms')) {
    localStorage.setItem('syncmom_moms', JSON.stringify(MOCK_MOMS));
  }
  if (!localStorage.getItem('syncmom_tasks')) {
    localStorage.setItem('syncmom_tasks', JSON.stringify(MOCK_TASKS));
  }
};

export const getStoredUsers = (): User[] => JSON.parse(localStorage.getItem('syncmom_users') || '[]');
export const getStoredMoms = (): MOM[] => JSON.parse(localStorage.getItem('syncmom_moms') || '[]');
export const getStoredTasks = (): Task[] => JSON.parse(localStorage.getItem('syncmom_tasks') || '[]');

export const saveMom = (mom: MOM) => {
  const moms = getStoredMoms();
  localStorage.setItem('syncmom_moms', JSON.stringify([mom, ...moms]));
};

export const saveTask = (task: Task) => {
  const tasks = getStoredTasks();
  localStorage.setItem('syncmom_tasks', JSON.stringify([task, ...tasks]));
};

export const updateTask = (updatedTask: Task) => {
  const tasks = getStoredTasks().map(t => t.id === updatedTask.id ? updatedTask : t);
  localStorage.setItem('syncmom_tasks', JSON.stringify(tasks));
};

export const deleteTask = (taskId: string) => {
  const tasks = getStoredTasks().filter(t => t.id !== taskId);
  localStorage.setItem('syncmom_tasks', JSON.stringify(tasks));
};