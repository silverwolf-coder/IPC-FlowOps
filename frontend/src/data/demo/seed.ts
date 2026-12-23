
import type {
  Organization,
  Client,
  Project,
  Task,
} from '../../types/operations'

// Dates are relative to the local demo session.
function daysFromToday(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Fictional IPC organization
export const demoOrganization = {
  id: 'org-ipc',
  name: 'Interastral Peace Corporation',
  code: 'IPC-OPS',
} as const satisfies Organization

// Fictional client records
export const demoClients = [
  {
    id: 'client-001',
    organizationId: 'org-ipc',
    name: 'Aurum Alley Trade Office',
    sector: 'Interstellar Commerce',
    status: 'active',
  },
  {
    id: 'client-002',
    organizationId: 'org-ipc',
    name: 'Penacony Event Consortium',
    sector: 'Hospitality & Entertainment',
    status: 'active',
  },
  {
    id: 'client-003',
    organizationId: 'org-ipc',
    name: 'Belobog Industrial Bureau',
    sector: 'Industrial Development',
    status: 'active',
  },
] as const satisfies readonly Client[]

// Fictional IPC projects
export const demoProjects = [
  {
    id: 'project-001',
    organizationId: 'org-ipc',
    clientId: 'client-001',
    name: 'Aurum Trade Expansion',
    description: 'Coordinate interstellar trade operations.',
    status: 'active',
    dueDate: daysFromToday(30),
  },
  {
    id: 'project-002',
    organizationId: 'org-ipc',
    clientId: 'client-002',
    name: 'Penacony Operations Upgrade',
    description: 'Improve event logistics and coordination.',
    status: 'planned',
    dueDate: daysFromToday(60),
  },
  {
    id: 'project-003',
    organizationId: 'org-ipc',
    clientId: 'client-003',
    name: 'Belobog Supply Network',
    description: 'Optimize industrial supply distribution.',
    status: 'completed',
    dueDate: daysFromToday(-10),
  },
] as const satisfies readonly Project[]

// Fictional operational tasks
export const demoTasks = [
  {
    id: 'task-001',
    organizationId: 'org-ipc',
    projectId: 'project-001',
    title: 'Review trade agreements',
    status: 'done',
    priority: 'high',
    assignee: 'Mira Sol',
    dueDate: daysFromToday(-3),
  },
  {
    id: 'task-002',
    organizationId: 'org-ipc',
    projectId: 'project-001',
    title: 'Prepare logistics report',
    status: 'in_progress',
    priority: 'medium',
    assignee: 'Riven Kade',
    dueDate: daysFromToday(7),
  },
  {
    id: 'task-003',
    organizationId: 'org-ipc',
    projectId: 'project-001',
    title: 'Approve resource allocation',
    status: 'review',
    priority: 'urgent',
    assignee: 'Selene Voss',
    dueDate: daysFromToday(4),
  },
  {
    id: 'task-004',
    organizationId: 'org-ipc',
    projectId: 'project-002',
    title: 'Draft event operations plan',
    status: 'todo',
    priority: 'medium',
    assignee: 'Aster Wynn',
    dueDate: daysFromToday(21),
  },
  {
    id: 'task-005',
    organizationId: 'org-ipc',
    projectId: 'project-002',
    title: 'Coordinate vendor requirements',
    status: 'todo',
    priority: 'high',
    assignee: 'Mira Sol',
    dueDate: daysFromToday(28),
  },
  {
    id: 'task-006',
    organizationId: 'org-ipc',
    projectId: 'project-003',
    title: 'Finalize supply network report',
    status: 'done',
    priority: 'low',
    assignee: 'Riven Kade',
    dueDate: daysFromToday(-12),
  },
] as const satisfies readonly Task[]
