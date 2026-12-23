
import { appMode } from '../config/appMode'
import { demoTasks } from './demo/seed'
import type { Task } from '../types/operations'

export interface TasksDataSource {
  list(signal: AbortSignal): Promise<Task[]>
}

const demoTasksSource: TasksDataSource = {
  async list(signal) {
    if (signal.aborted) {
      throw new DOMException(
        'Request aborted',
        'AbortError'
      )
    }

    return demoTasks.map((task) => ({
      ...task,
    }))
  },
}

export const tasksDataSource: TasksDataSource | null =
  appMode === 'demo'
    ? demoTasksSource
    : null
