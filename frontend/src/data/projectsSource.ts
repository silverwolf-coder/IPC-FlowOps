
import { appMode } from '../config/appMode'
import type { Project } from '../types/operations'
import { demoProjects } from './demo/seed'

export interface ProjectsDataSource {
  list(signal: AbortSignal): Promise<Project[]>
}

const demoProjectsSource: ProjectsDataSource = {
  async list(signal) {
    if (signal.aborted) {
      throw new DOMException(
        'Request aborted',
        'AbortError'
      )
    }

    return demoProjects.map((project) => ({
      ...project,
    }))
  },
}

export const projectsDataSource: ProjectsDataSource | null =
  appMode === 'demo'
    ? demoProjectsSource
    : null
