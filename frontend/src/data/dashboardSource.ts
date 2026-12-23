
import { appMode } from '../config/appMode'
import {
  demoClients,
  demoProjects,
  demoTasks,
} from './demo/seed'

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

    const totalTasks = demoTasks.length

    const completedTasks = demoTasks.filter(
      (task) => task.status === 'done'
    ).length

    const completionRate =
      totalTasks === 0
        ? 0
        : Math.round(
            (completedTasks / totalTasks) * 100
          )

    return {
      totalClients: demoClients.length,

      activeClients: demoClients.filter(
        (client) => client.status === 'active'
      ).length,

      totalProjects: demoProjects.length,

      activeProjects: demoProjects.filter(
        (project) => project.status === 'active'
      ).length,

      totalTasks,
      completedTasks,
      remainingTasks: totalTasks - completedTasks,
      completionRate,
    }
  },
}

export const dashboardDataSource:
  DashboardDataSource | null =
    appMode === 'demo'
      ? demoDashboardSource
      : null
