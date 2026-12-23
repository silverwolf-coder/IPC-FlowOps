
import { appMode } from '../config/appMode'

import type {
  Task,
  TaskStatus,
} from '../types/operations'

import {
  getDemoTasks,
  createDemoTask,
  updateDemoTask,
  updateDemoTaskStatus,
  deleteDemoTask,
  resetDemoTasks,
  type CreateDemoTaskInput,
  type UpdateDemoTaskInput,
} from './demo/tasksStore'

export type {
  CreateDemoTaskInput,
  UpdateDemoTaskInput,
} from './demo/tasksStore'

export interface TasksDataSource {
  list(signal: AbortSignal): Promise<Task[]>

  create(
    input: CreateDemoTaskInput
  ): Promise<Task[]>

  update(
    taskId: string,
    input: UpdateDemoTaskInput
  ): Promise<Task[]>

  updateStatus(
    taskId: string,
    status: TaskStatus
  ): Promise<Task[]>

  delete(
    taskId: string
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

  async create(input) {
    return createDemoTask(input)
  },

  async update(taskId, input) {
    return updateDemoTask(taskId, input)
  },

  async updateStatus(taskId, status) {
    return updateDemoTaskStatus(taskId, status)
  },

  async delete(taskId) {
    return deleteDemoTask(taskId)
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
