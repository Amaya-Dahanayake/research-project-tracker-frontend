export interface User {
  id: string;
  username: string;
  fullName: string;
  role: 'ADMIN' | 'PI' | 'MEMBER' | 'VIEWER';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  role: string;
  fullName: string;
}

export interface AuthRequest {
  username: string;
  password: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  status: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';
  pi: User;
  tags: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  project: Project;
  title: string;
  description: string;
  dueDate: string;
  isCompleted: boolean;
  createdBy: User;
  createdAt: string;
}

export interface Document {
  id: string;
  project: Project;
  title: string;
  description: string;
  urlOrPath: string;
  uploadedBy: User;
  uploadedAt: string;
}