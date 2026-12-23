
export type ProjectStatus =
  | 'planned'
  | 'active'
  | 'on_hold'
  | 'completed'

export type TaskStatus =
  | 'todo'
  | 'in_progress'
  | 'review'
  | 'done'

export type TaskPriority =
  | 'low'
  | 'medium'
  | 'high'
  | 'urgent'

export type ClientStatus = 'active' | 'archived'

export interface Organization {
  id: string
  name: string
  code: string
}

export interface Client {
  id: string
  organizationId: string
  name: string
  sector: string
  status: ClientStatus
}

export interface Project {
  id: string
  organizationId: string
  clientId: string
  name: string
  description: string
  status: ProjectStatus
  dueDate: string
}

export interface Task {
  id: string
  organizationId: string
  projectId: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  assignee: string
  dueDate: string
}
