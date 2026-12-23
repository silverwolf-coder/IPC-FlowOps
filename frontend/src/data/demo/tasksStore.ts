
import { demoTasks } from './seed'
import type {
  Task,
  TaskStatus,
} from '../../types/operations'

const STORAGE_KEY = 'flowops:demo:task-status:v1'

const validStatuses: TaskStatus[] = [
  'todo',
  'in_progress',
  'review',
  'done',
]

type StatusOverrides = Record<string, TaskStatus>

let memoryOverrides: StatusOverrides | null = null

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.sessionStorage
  } catch {
    return null
  }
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
    const raw = storage?.getItem(STORAGE_KEY)

    if (raw) {
      const parsed: unknown = JSON.parse(raw)

      if (isStatusOverrides(parsed)) {
        memoryOverrides = { ...parsed }
        return { ...memoryOverrides }
      }

      storage?.removeItem(STORAGE_KEY)
    }
  } catch {
    // Use default seed data if storage is unavailable.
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
      STORAGE_KEY,
      JSON.stringify(memoryOverrides)
    )
  } catch {
    // Keep changes in memory for the current page.
  }
}

export function getDemoTasks(): Task[] {
  const overrides = readOverrides()

  return demoTasks.map((task): Task => ({
    ...task,
    status: overrides[task.id] ?? task.status,
  }))
}

export function updateDemoTaskStatus(
  taskId: string,
  status: TaskStatus
): Task[] {
  if (!validStatuses.includes(status)) {
    throw new Error('Invalid task status.')
  }

  const taskExists = demoTasks.some(
    (task) => task.id === taskId
  )

  if (!taskExists) {
    throw new Error('Task not found.')
  }

  const overrides = readOverrides()
  overrides[taskId] = status

  saveOverrides(overrides)

  return getDemoTasks()
}

export function resetDemoTasks(): Task[] {
  memoryOverrides = {}

  try {
    getStorage()?.removeItem(STORAGE_KEY)
  } catch {
    // In-memory state is still reset.
  }

  return getDemoTasks()
}
