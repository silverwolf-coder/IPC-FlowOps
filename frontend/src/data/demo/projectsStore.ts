
import { demoProjects } from './seed'
import type {
  Project,
  ProjectStatus,
} from '../../types/operations'

const STORAGE_KEY = 'flowops:demo:projects:v1'

const validStatuses: ProjectStatus[] = [
  'planned',
  'active',
  'on_hold',
  'completed',
]

// In-memory fallback if browser storage is unavailable.
let memoryProjects: Project[] | null = null

function cloneProjects(projects: readonly Project[]): Project[] {
  return projects.map((project) => ({ ...project }))
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.sessionStorage
  } catch {
    return null
  }
}

function isProject(value: unknown): value is Project {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  const project = value as Record<string, unknown>

  return (
    typeof project.id === 'string' &&
    typeof project.organizationId === 'string' &&
    typeof project.clientId === 'string' &&
    typeof project.name === 'string' &&
    typeof project.description === 'string' &&
    typeof project.dueDate === 'string' &&
    typeof project.status === 'string' &&
    validStatuses.some(
      (status) => status === project.status
    )
  )
}

export function getDemoProjects(): Project[] {
  if (memoryProjects !== null) {
    return cloneProjects(memoryProjects)
  }

  const storage = getStorage()

  if (storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY)

      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw)

        if (
          Array.isArray(parsed) &&
          parsed.every(isProject)
        ) {
          memoryProjects = cloneProjects(parsed)
          return cloneProjects(memoryProjects)
        }

        // Invalid or outdated demo data.
        storage.removeItem(STORAGE_KEY)
      }
    } catch {
      // Fall back to initial fictional data.
    }
  }

  memoryProjects = cloneProjects(demoProjects)
  return cloneProjects(memoryProjects)
}

function saveProjects(projects: Project[]): Project[] {
  memoryProjects = cloneProjects(projects)

  try {
    getStorage()?.setItem(
      STORAGE_KEY,
      JSON.stringify(memoryProjects)
    )
  } catch {
    // Changes remain available in memory for this page.
  }

  return cloneProjects(memoryProjects)
}

export function updateDemoProjectStatus(
  projectId: string,
  status: ProjectStatus
): Project[] {
  if (!validStatuses.includes(status)) {
    throw new Error('Invalid project status.')
  }

  const projects = getDemoProjects()

  if (!projects.some((project) => project.id === projectId)) {
    throw new Error('Project not found.')
  }

  const updated = projects.map((project) =>
    project.id === projectId
      ? { ...project, status }
      : project
  )

  return saveProjects(updated)
}

export function resetDemoProjects(): Project[] {
  return saveProjects(cloneProjects(demoProjects))
}
