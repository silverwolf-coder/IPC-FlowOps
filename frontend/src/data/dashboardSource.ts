
import { appMode } from '../config/appMode'

import { getDemoClients } from './demo/clientsStore'
import { getDemoProjects } from './demo/projectsStore'
import { getDemoTasks } from './demo/tasksStore'

export interface DashboardSummary {
  totalClients: number
  activeClients: number
  totalProjects: number
  activeProjects: number
  totalTasks: number
  completedTasks: number
  remainingTasks: number
  completionRate: number
}

export interface DashboardDataSource {
  getSummary(
    signal: AbortSignal
  ): Promise<DashboardSummary>
}

const demoDashboardSource: DashboardDataSource = {
  async getSummary(signal) {
    if (signal.aborted) {
      throw new DOMException(
        'Request aborted',
        'AbortError'
      )
    }

    // Read the latest interactive demo state.
    const clients = getDemoClients()
    const projects = getDemoProjects()
    const tasks = getDemoTasks()

    // Client statistics
    const totalClients: number = clients.length

    const activeClients = clients.filter(
      (client) => client.status === 'active'
    ).length

    // Project statistics
    const totalProjects: number = projects.length

    const activeProjects = projects.filter(
      (project) => project.status === 'active'
    ).length

    // Task statistics
    const totalTasks: number = tasks.length

    const completedTasks = tasks.filter(
      (task) => task.status === 'done'
    ).length

    const remainingTasks =
      totalTasks - completedTasks

    const completionRate =
      totalTasks === 0
        ? 0
        : Math.round(
            (completedTasks / totalTasks) * 100
          )

    return {
      totalClients,
      activeClients,
      totalProjects,
      activeProjects,
      totalTasks,
      completedTasks,
      remainingTasks,
      completionRate,
    }
  },
}

export const dashboardDataSource:
  DashboardDataSource | null =
    appMode === 'demo'
      ? demoDashboardSource
      : null
