
import { demoProjects, demoTasks } from './seed'

import type {
  Task,
  TaskPriority,
  TaskStatus,
} from '../../types/operations'

const STATUS_STORAGE_KEY =
  'flowops:demo:task-status:v1'

const CREATED_STORAGE_KEY =
  'flowops:demo:created-tasks:v1'

const DETAILS_STORAGE_KEY =
  'flowops:demo:task-details:v1'

const DELETED_STORAGE_KEY =
  'flowops:demo:deleted-task-ids:v1'

const validStatuses: TaskStatus[] = [
  'todo',
  'in_progress',
  'review',
  'done',
]

const validPriorities: TaskPriority[] = [
  'low',
  'medium',
  'high',
  'urgent',
]

type StatusOverrides = Record<string, TaskStatus>

export type CreateDemoTaskInput = Pick<
  Task,
  | 'projectId'
  | 'title'
  | 'priority'
  | 'assignee'
  | 'dueDate'
>

export type UpdateDemoTaskInput = CreateDemoTaskInput

type TaskDetailsOverrides = Record<
  string,
  UpdateDemoTaskInput
>

let memoryOverrides: StatusOverrides | null = null
let memoryCreatedTasks: Task[] | null = null

let memoryTaskDetailsOverrides:
  | TaskDetailsOverrides
  | null = null

let memoryDeletedTaskIds: string[] | null = null

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null

    return window.sessionStorage
  } catch {
    return null
  }
}

function isValidDate(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

function isStatusOverrides(
  value: unknown
): value is StatusOverrides {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  return Object.entries(value).every(
    ([id, status]) =>
      demoTasks.some((task) => task.id === id) &&
      typeof status === 'string' &&
      validStatuses.some((valid) => valid === status)
  )
}

function readOverrides(): StatusOverrides {
  if (memoryOverrides !== null) {
    return { ...memoryOverrides }
  }

  const storage = getStorage()

  try {
    const raw = storage?.getItem(STATUS_STORAGE_KEY)

    if (raw) {
      const parsed: unknown = JSON.parse(raw)

      if (isStatusOverrides(parsed)) {
        memoryOverrides = { ...parsed }

        return { ...memoryOverrides }
      }

      storage?.removeItem(STATUS_STORAGE_KEY)
    }
  } catch {
    // Continue with original seed status.
  }

  memoryOverrides = {}

  return {}
}

function saveOverrides(
  overrides: StatusOverrides
): void {
  memoryOverrides = { ...overrides }

  try {
    getStorage()?.setItem(
      STATUS_STORAGE_KEY,
      JSON.stringify(memoryOverrides)
    )
  } catch {
    // In-memory fallback.
  }
}

/**
 * Validate editable task fields.
 * When an organization ID is supplied, the task
 * must remain inside that organization.
 */
function isTaskDetails(
  value: unknown,
  organizationId: string
): value is UpdateDemoTaskInput {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const details = value as Record<string, unknown>

  const project = demoProjects.find(
    (item) => item.id === details.projectId
  )

  return (
    typeof details.projectId === 'string' &&
    project !== undefined &&
    project.organizationId === organizationId &&
    typeof details.title === 'string' &&
    details.title.trim().length >= 3 &&
    details.title.length <= 120 &&
    typeof details.assignee === 'string' &&
    details.assignee.trim().length >= 2 &&
    details.assignee.length <= 80 &&
    typeof details.priority === 'string' &&
    validPriorities.some(
      (priority) => priority === details.priority
    ) &&
    isValidDate(details.dueDate)
  )
}

function isTaskDetailsOverrides(
  value: unknown
): value is TaskDetailsOverrides {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  return Object.entries(value).every(
    ([id, details]) => {
      const originalTask = demoTasks.find(
        (task) => task.id === id
      )

      return (
        originalTask !== undefined &&
        isTaskDetails(
          details,
          originalTask.organizationId
        )
      )
    }
  )
}

function readTaskDetailsOverrides():
  TaskDetailsOverrides {
  if (memoryTaskDetailsOverrides !== null) {
    return { ...memoryTaskDetailsOverrides }
  }

  const storage = getStorage()

  try {
    const raw = storage?.getItem(DETAILS_STORAGE_KEY)

    if (raw) {
      const parsed: unknown = JSON.parse(raw)

      if (isTaskDetailsOverrides(parsed)) {
        memoryTaskDetailsOverrides = {
          ...parsed,
        }

        return {
          ...memoryTaskDetailsOverrides,
        }
      }

      storage?.removeItem(DETAILS_STORAGE_KEY)
    }
  } catch {
    // Continue with original task details.
  }

  memoryTaskDetailsOverrides = {}

  return {}
}

function saveTaskDetailsOverrides(
  overrides: TaskDetailsOverrides
): void {
  memoryTaskDetailsOverrides = {
    ...overrides,
  }

  try {
    getStorage()?.setItem(
      DETAILS_STORAGE_KEY,
      JSON.stringify(memoryTaskDetailsOverrides)
    )
  } catch {
    // In-memory fallback.
  }
}

/**
 * Shared validation for creating and updating tasks.
 */
function validateTaskInput(
  input: CreateDemoTaskInput,
  expectedOrganizationId?: string
) {
  if (
    typeof input !== 'object' ||
    input === null
  ) {
    throw new Error('Invalid task data.')
  }

  const project = demoProjects.find(
    (item) => item.id === input.projectId
  )

  if (!project) {
    throw new Error('Please select a valid project.')
  }

  if (
    expectedOrganizationId &&
    project.organizationId !== expectedOrganizationId
  ) {
    throw new Error(
      'Task must remain within its current organization.'
    )
  }

  const title =
    typeof input.title === 'string'
      ? input.title.trim()
      : ''

  const assignee =
    typeof input.assignee === 'string'
      ? input.assignee.trim()
      : ''

  if (title.length < 3 || title.length > 120) {
    throw new Error(
      'Task title must be 3–120 characters.'
    )
  }

  if (
    assignee.length < 2 ||
    assignee.length > 80
  ) {
    throw new Error(
      'Assignee must be 2–80 characters.'
    )
  }

  if (!validPriorities.includes(input.priority)) {
    throw new Error('Invalid task priority.')
  }

  if (!isValidDate(input.dueDate)) {
    throw new Error('Please enter a valid due date.')
  }

  return {
    project,
    title,
    assignee,
  }
}

function isCreatedTask(value: unknown): value is Task {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const task = value as Record<string, unknown>

  const project = demoProjects.find(
    (item) => item.id === task.projectId
  )

  return (
    typeof task.id === 'string' &&
    task.id.startsWith('task-demo-') &&
    typeof task.organizationId === 'string' &&
    project !== undefined &&
    task.organizationId === project.organizationId &&
    isTaskDetails(
      {
        projectId: task.projectId,
        title: task.title,
        priority: task.priority,
        assignee: task.assignee,
        dueDate: task.dueDate,
      },
      task.organizationId
    ) &&
    typeof task.status === 'string' &&
    validStatuses.some(
      (status) => status === task.status
    )
  )
}

function readCreatedTasks(): Task[] {
  if (memoryCreatedTasks !== null) {
    return memoryCreatedTasks.map((task) => ({
      ...task,
    }))
  }

  const storage = getStorage()

  try {
    const raw = storage?.getItem(CREATED_STORAGE_KEY)

    if (raw) {
      const parsed: unknown = JSON.parse(raw)

      if (
        Array.isArray(parsed) &&
        parsed.length <= 100 &&
        parsed.every(isCreatedTask) &&
        new Set(
          parsed.map((task: Task) => task.id)
        ).size === parsed.length
      ) {
        memoryCreatedTasks = parsed.map(
          (task: Task) => ({ ...task })
        )

        return memoryCreatedTasks.map(
          (task) => ({ ...task })
        )
      }

      storage?.removeItem(CREATED_STORAGE_KEY)
    }
  } catch {
    // Continue without saved created tasks.
  }

  memoryCreatedTasks = []

  return []
}

function saveCreatedTasks(tasks: Task[]): void {
  memoryCreatedTasks = tasks.map((task) => ({
    ...task,
  }))

  try {
    getStorage()?.setItem(
      CREATED_STORAGE_KEY,
      JSON.stringify(memoryCreatedTasks)
    )
  } catch {
    // In-memory fallback.
  }
}

/**
 * Validate IDs of deleted seeded tasks.
 * Created tasks are physically removed from their own storage.
 */
function isDeletedTaskIds(
  value: unknown
): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= demoTasks.length &&
    value.every(
      (id) =>
        typeof id === 'string' &&
        demoTasks.some((task) => task.id === id)
    ) &&
    new Set(value).size === value.length
  )
}

function readDeletedTaskIds(): string[] {
  if (memoryDeletedTaskIds !== null) {
    return [...memoryDeletedTaskIds]
  }

  const storage = getStorage()

  try {
    const raw = storage?.getItem(DELETED_STORAGE_KEY)

    if (raw) {
      const parsed: unknown = JSON.parse(raw)

      if (isDeletedTaskIds(parsed)) {
        memoryDeletedTaskIds = [...parsed]

        return [...memoryDeletedTaskIds]
      }

      storage?.removeItem(DELETED_STORAGE_KEY)
    }
  } catch {
    // Continue with empty deleted task list.
  }

  memoryDeletedTaskIds = []

  return []
}

function saveDeletedTaskIds(ids: string[]): void {
  memoryDeletedTaskIds = [...ids]

  try {
    getStorage()?.setItem(
      DELETED_STORAGE_KEY,
      JSON.stringify(memoryDeletedTaskIds)
    )
  } catch {
    // In-memory fallback.
  }
}

/**
 * Return all currently visible demo tasks.
 */
export function getDemoTasks(): Task[] {
  const overrides = readOverrides()
  const detailsOverrides = readTaskDetailsOverrides()
  const deletedTaskIds = new Set(readDeletedTaskIds())

  const seededTasks: Task[] = demoTasks
    .filter((task) => !deletedTaskIds.has(task.id))
    .map((task) => ({
      ...task,
      ...(detailsOverrides[task.id] ?? {}),
      status: overrides[task.id] ?? task.status,
    }))

  return [
    ...seededTasks,
    ...readCreatedTasks(),
  ]
}

/**
 * Create a new demo task.
 */
export function createDemoTask(
  input: CreateDemoTaskInput
): Task[] {
  const { project, title, assignee } =
    validateTaskInput(input)

  const createdTasks = readCreatedTasks()

  if (createdTasks.length >= 100) {
    throw new Error(
      'Demo task limit reached (100 created tasks).'
    )
  }

  const newTask: Task = {
    id: `task-demo-${crypto.randomUUID()}`,
    organizationId: project.organizationId,
    projectId: project.id,
    title,
    status: 'todo',
    priority: input.priority,
    assignee,
    dueDate: input.dueDate,
  }

  saveCreatedTasks([...createdTasks, newTask])

  return getDemoTasks()
}

/**
 * Update an existing seeded or created demo task.
 * Task status is intentionally preserved.
 */
export function updateDemoTask(
  taskId: string,
  input: UpdateDemoTaskInput
): Task[] {
  const existingTask = getDemoTasks().find(
    (task) => task.id === taskId
  )

  if (!existingTask) {
    throw new Error('Task not found.')
  }

  const { project, title, assignee } =
    validateTaskInput(
      input,
      existingTask.organizationId
    )

  const updatedDetails: UpdateDemoTaskInput = {
    projectId: project.id,
    title,
    priority: input.priority,
    assignee,
    dueDate: input.dueDate,
  }

  // Update tasks created during the demo.
  const createdTasks = readCreatedTasks()

  const isCreated = createdTasks.some(
    (task) => task.id === taskId
  )

  if (isCreated) {
    const updatedTasks = createdTasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            ...updatedDetails,
            organizationId: project.organizationId,
          }
        : task
    )

    saveCreatedTasks(updatedTasks)

    return getDemoTasks()
  }

  // Update original seeded tasks through a separate
  // details override, preserving the original seed.
  const seededTaskExists = demoTasks.some(
    (task) => task.id === taskId
  )

  if (!seededTaskExists) {
    throw new Error('Task not found.')
  }

  const detailsOverrides =
    readTaskDetailsOverrides()

  detailsOverrides[taskId] = updatedDetails

  saveTaskDetailsOverrides(detailsOverrides)

  return getDemoTasks()
}

/**
 * Update task status.
 */
export function updateDemoTaskStatus(
  taskId: string,
  status: TaskStatus
): Task[] {
  if (!validStatuses.includes(status)) {
    throw new Error('Invalid task status.')
  }

  // First, check tasks created during the demo.
  const createdTasks = readCreatedTasks()

  const createdTask = createdTasks.find(
    (task) => task.id === taskId
  )

  if (createdTask) {
    const updated = createdTasks.map((task) =>
      task.id === taskId
        ? { ...task, status }
        : task
    )

    saveCreatedTasks(updated)

    return getDemoTasks()
  }

  // Deleted seeded tasks cannot be updated.
  const seededTaskExists = demoTasks.some(
    (task) =>
      task.id === taskId &&
      !readDeletedTaskIds().includes(task.id)
  )

  if (!seededTaskExists) {
    throw new Error('Task not found.')
  }

  const overrides = readOverrides()

  overrides[taskId] = status

  saveOverrides(overrides)

  return getDemoTasks()
}

/**
 * Delete a created or seeded demo task.
 */
export function deleteDemoTask(
  taskId: string
): Task[] {
  const existingTask = getDemoTasks().find(
    (task) => task.id === taskId
  )

  if (!existingTask) {
    throw new Error('Task not found.')
  }

  const createdTasks = readCreatedTasks()

  const isCreated = createdTasks.some(
    (task) => task.id === taskId
  )

  if (isCreated) {
    // Created tasks are physically removed.
    saveCreatedTasks(
      createdTasks.filter(
        (task) => task.id !== taskId
      )
    )
  } else {
    // Seeded tasks are hidden without modifying original seed data.
    const deletedTaskIds = readDeletedTaskIds()

    if (!deletedTaskIds.includes(taskId)) {
      saveDeletedTaskIds([
        ...deletedTaskIds,
        taskId,
      ])
    }

    // Clean up obsolete status overrides.
    const overrides = readOverrides()

    delete overrides[taskId]

    saveOverrides(overrides)

    // Clean up obsolete detail overrides.
    const detailsOverrides =
      readTaskDetailsOverrides()

    delete detailsOverrides[taskId]

    saveTaskDetailsOverrides(detailsOverrides)
  }

  return getDemoTasks()
}

/**
 * Restore all original demo task data.
 */
export function resetDemoTasks(): Task[] {
  memoryOverrides = {}
  memoryCreatedTasks = []
  memoryTaskDetailsOverrides = {}
  memoryDeletedTaskIds = []

  try {
    const storage = getStorage()

    storage?.removeItem(STATUS_STORAGE_KEY)
    storage?.removeItem(CREATED_STORAGE_KEY)
    storage?.removeItem(DETAILS_STORAGE_KEY)
    storage?.removeItem(DELETED_STORAGE_KEY)
  } catch {
    // In-memory data is still reset.
  }

  return getDemoTasks()
}
