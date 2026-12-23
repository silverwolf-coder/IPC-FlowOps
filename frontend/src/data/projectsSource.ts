
import { appMode } from '../config/appMode'

import type {
  Project,
  ProjectStatus,
} from '../types/operations'

import {
  getDemoProjects,
  updateDemoProjectStatus,
  resetDemoProjects,
} from './demo/projectsStore'

export interface ProjectsDataSource {
  list(signal: AbortSignal): Promise<Project[]>

  updateStatus(
    projectId: string,
    status: ProjectStatus
  ): Promise<Project[]>

  reset(): Promise<Project[]>
}

const demoProjectsSource: ProjectsDataSource = {
  async list(signal) {
    if (signal.aborted) {
      throw new DOMException(
        'Request aborted',
        'AbortError'
      )
    }

    return getDemoProjects()
  },

  async updateStatus(projectId, status) {
    return updateDemoProjectStatus(projectId, status)
  },

  async reset() {
    return resetDemoProjects()
  },
}

export const projectsDataSource:
  ProjectsDataSource | null =
    appMode === 'demo'
      ? demoProjectsSource
      : null
