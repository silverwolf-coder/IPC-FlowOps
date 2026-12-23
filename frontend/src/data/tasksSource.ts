
import { appMode } from '../config/appMode'

import type {
  Task,
  TaskStatus,
} from '../types/operations'

import {
  getDemoTasks,
  updateDemoTaskStatus,
  resetDemoTasks,
} from './demo/tasksStore'

export interface TasksDataSource {
  list(signal: AbortSignal): Promise<Task[]>

  updateStatus(
    taskId: string,
    status: TaskStatus
  ): Promise<Task[]>

  reset(): Promise<Task[]>
}

const demoTasksSource: TasksDataSource = {
  async list(signal) {
    if (signal.aborted) {
      throw new DOMException(
        'Request aborted',
        'AbortError'
      )
    }

    return getDemoTasks()
  },

  async updateStatus(taskId, status) {
    return updateDemoTaskStatus(taskId, status)
  },

  async reset() {
    return resetDemoTasks()
  },
}

export const tasksDataSource:
  TasksDataSource | null =
    appMode === 'demo'
      ? demoTasksSource
      : null
