
import { useEffect, useState } from 'react'

import { appMode } from '../config/appMode'

import {
  tasksDataSource,
  type CreateDemoTaskInput,
  type UpdateDemoTaskInput,
} from '../data/tasksSource'

import CreateTaskForm from '../components/tasks/CreateTaskForm'
import EditTaskForm from '../components/tasks/EditTaskForm'
import TaskKanbanBoard from '../components/tasks/TaskKanbanBoard'
import TaskModal from '../components/tasks/TaskModal'
import DeleteTaskModal from '../components/tasks/DeleteTaskModal'


import type {
  Task,
  TaskPriority,
  TaskStatus,
} from '../types/operations'

import ModulePreviewPage from './ModulePreviewPage'

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; tasks: Task[] }
  | { status: 'error' }

type StatusFilter = TaskStatus | 'all'
type PriorityFilter = TaskPriority | 'all'
type ViewMode = 'list' | 'kanban'
type ActiveModal = 'create' | 'edit' | 'delete' | null

const statusOptions: {
  value: TaskStatus
  label: string
}[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
]

const priorityOptions: TaskPriority[] = [
  'low',
  'medium',
  'high',
  'urgent',
]

const statusLabels: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
}

const statusStyles: Record<TaskStatus, string> = {
  todo: 'bg-ipc-gold/10 text-ipc-gold',
  in_progress: 'bg-ipc-accent/20 text-ipc-rose',
  review: 'bg-amber-400/10 text-amber-300',
  done: 'bg-emerald-400/10 text-emerald-300',
}

const priorityStyles: Record<TaskPriority, string> = {
  low: 'text-emerald-300',
  medium: 'text-ipc-gold',
  high: 'text-orange-300',
  urgent: 'text-red-400',
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

// ==========================================
// TASK CARD
// ==========================================

interface TaskCardProps {
  task: Task
  disabled: boolean
  onStatusChange: (
    taskId: string,
    status: TaskStatus
  ) => void
  onEdit: (taskId: string) => void
  onDelete: (taskId: string) => void
}

function TaskCard({
  task,
  disabled,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskCardProps) {
  return (
    <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          {task.id.toUpperCase()}
        </p>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
        >
          {statusLabels[task.status]}
        </span>
      </div>

      <h2 className="mt-5 text-lg font-semibold">
        {task.title}
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-ipc-muted">
            Assigned To
          </p>

          <p className="mt-2 text-sm font-medium">
            {task.assignee}
          </p>
        </div>

        <div>
          <p className="text-xs text-ipc-muted">
            Priority
          </p>

          <p
            className={`mt-2 text-sm font-semibold capitalize ${priorityStyles[task.priority]}`}
          >
            {task.priority}
          </p>
        </div>
      </div>

      <div className="mt-5 border-t border-ipc-border pt-4">
        <label
          htmlFor={`task-status-${task.id}`}
          className="mb-2 block text-sm text-ipc-muted"
        >
          Task Status
        </label>

        <select
          id={`task-status-${task.id}`}
          value={task.status}
          disabled={disabled}
          onChange={(event) => {
            const selected = statusOptions.find(
              (option) =>
                option.value === event.target.value
            )

            if (selected) {
              onStatusChange(task.id, selected.value)
            }
          }}
          className="w-full rounded-lg border border-ipc-border bg-ipc-raised px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent disabled:opacity-50"
        >
          {statusOptions.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 border-t border-ipc-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ipc-muted">
            {task.projectId.toUpperCase()}
          </span>

          <time
            dateTime={task.dueDate}
            className="text-xs font-medium text-ipc-rose"
          >
            Due: {formatDate(task.dueDate)}
          </time>
        </div>

        {/* Task Actions */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onEdit(task.id)}
            className="min-h-11 flex-1 rounded-lg border border-ipc-accent px-4 py-2 text-sm font-semibold text-ipc-rose transition hover:bg-ipc-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit Task
          </button>

          <button
            type="button"
            disabled={disabled}
            aria-label={`Delete ${task.title}`}
            onClick={() => onDelete(task.id)}
            className="min-h-11 flex-1 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  )
}

// ==========================================
// DEMO TASKS PAGE
// ==========================================

function DemoTasksPage() {
  const [state, setState] = useState<LoadState>({
    status: 'loading',
  })

  const [isSaving, setIsSaving] = useState(false)

  const [editingTaskId, setEditingTaskId] =
    useState<string | null>(null)

  const [deletingTaskId, setDeletingTaskId] =
    useState<string | null>(null)

  const [activeModal, setActiveModal] =
    useState<ActiveModal>(null)

  const [feedback, setFeedback] = useState('')
  const [hasError, setHasError] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all')

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>('all')

  const [viewMode, setViewMode] =
    useState<ViewMode>('list')

  // Initial Load
  useEffect(() => {
    const source = tasksDataSource

    if (!source) return

    const controller = new AbortController()

    void source.list(controller.signal)
      .then((tasks) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'success',
            tasks,
          })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' })
        }
      })

    return () => controller.abort()
  }, [])

  function clearFilters() {
    setSearchQuery('')
    setStatusFilter('all')
    setPriorityFilter('all')
  }

  // ========================================
  // CREATE TASK
  // ========================================

  async function createTask(
    input: CreateDemoTaskInput
  ): Promise<void> {
    const source = tasksDataSource

    if (!source || isSaving) {
      throw new Error('Task creation is unavailable.')
    }

    setIsSaving(true)

    try {
      const tasks = await source.create(input)

      setState({
        status: 'success',
        tasks,
      })

      setEditingTaskId(null)
      setDeletingTaskId(null)
      setActiveModal(null)

      clearFilters()

      setFeedback('')
      setHasError(false)
    } finally {
      setIsSaving(false)
    }
  }

  // ========================================
  // UPDATE TASK
  // ========================================

  async function updateTask(
    taskId: string,
    input: UpdateDemoTaskInput
  ): Promise<void> {
    const source = tasksDataSource

    if (!source || isSaving) {
      throw new Error('Task editing is unavailable.')
    }

    setIsSaving(true)
    setFeedback('')

    try {
      const tasks = await source.update(
        taskId,
        input
      )

      setState({
        status: 'success',
        tasks,
      })

      setEditingTaskId(null)
      setDeletingTaskId(null)
      setActiveModal(null)

      clearFilters()

      setHasError(false)
      setFeedback('Task updated successfully.')
    } catch (error) {
      setHasError(true)

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to update task.'

      setFeedback(message)

      throw error
    } finally {
      setIsSaving(false)
    }
  }

  // ========================================
  // UPDATE TASK STATUS
  // ========================================

  async function changeStatus(
    taskId: string,
    status: TaskStatus
  ) {
    const source = tasksDataSource

    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const tasks = await source.updateStatus(
        taskId,
        status
      )

      setState({
        status: 'success',
        tasks,
      })

      setHasError(false)
      setFeedback('Task status updated successfully.')
    } catch {
      setHasError(true)
      setFeedback('Failed to update task status.')
    } finally {
      setIsSaving(false)
    }
  }

  // ========================================
  // DELETE TASK
  // ========================================

  function openDeleteModal(taskId: string) {
    if (isSaving) return

    setDeletingTaskId(taskId)
    setActiveModal('delete')
    setFeedback('')
    setHasError(false)
  }

  function closeDeleteModal() {
    if (isSaving) return

    setDeletingTaskId(null)
    setActiveModal(null)
  }

  async function deleteTask(): Promise<void> {
    const source = tasksDataSource
    const taskId = deletingTaskId

    if (!source || !taskId || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const tasks = await source.delete(taskId)

      setState({
        status: 'success',
        tasks,
      })

      setDeletingTaskId(null)
      setActiveModal(null)

      setHasError(false)
      setFeedback('Task deleted successfully.')
    } catch (error) {
      setHasError(true)

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to delete task.'

      setFeedback(message)
    } finally {
      setIsSaving(false)
    }
  }

  // ========================================
  // RESET DEMO TASKS
  // ========================================

  async function resetTasks() {
    const source = tasksDataSource

    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const tasks = await source.reset()

      setState({
        status: 'success',
        tasks,
      })

      setEditingTaskId(null)
      setDeletingTaskId(null)
      setActiveModal(null)

      clearFilters()

      setHasError(false)
      setFeedback('Demo tasks restored to initial data.')
    } catch {
      setHasError(true)
      setFeedback('Failed to reset demo tasks.')
    } finally {
      setIsSaving(false)
    }
  }

  // ========================================
  // DERIVED DATA
  // ========================================

  const tasks =
    state.status === 'success'
      ? state.tasks
      : []

  const editingTask =
    tasks.find(
      (task) => task.id === editingTaskId
    ) ?? null

  const deletingTask =
    tasks.find(
      (task) => task.id === deletingTaskId
    ) ?? null

  const normalizedSearch = searchQuery
    .trim()
    .toLowerCase()

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(normalizedSearch)

    const matchesStatus =
      statusFilter === 'all' ||
      task.status === statusFilter

    const matchesPriority =
      priorityFilter === 'all' ||
      task.priority === priorityFilter

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority
    )
  })

  const countStatus = (status: TaskStatus) =>
    tasks.filter(
      (task) => task.status === status
    ).length

  const statistics = [
    {
      label: 'Total Tasks',
      count: tasks.length,
    },
    {
      label: 'To Do',
      count: countStatus('todo'),
    },
    {
      label: 'In Progress',
      count: countStatus('in_progress'),
    },
    {
      label: 'Review',
      count: countStatus('review'),
    },
    {
      label: 'Completed',
      count: countStatus('done'),
    },
  ]

  // ========================================
  // PAGE
  // ========================================

  return (
    <section aria-labelledby="tasks-title">
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          IPC // TASK REGISTRY
        </p>

        <h1
          id="tasks-title"
          className="mt-3 text-3xl font-bold sm:text-4xl"
        >
          Task Management
        </h1>

        <p className="mt-3 text-ipc-muted">
          Monitor assignments and operational progress.
        </p>

        <span className="mt-4 inline-flex rounded-full border border-ipc-border bg-ipc-raised px-4 py-2 text-xs font-semibold text-ipc-rose">
          DEMO MODE — SIMULATED DATA
        </span>
      </header>

      {state.status === 'loading' && (
        <p role="status" className="text-ipc-muted">
          Loading demo tasks...
        </p>
      )}

      {state.status === 'error' && (
        <p role="alert" className="text-red-400">
          Failed to load demo tasks.
        </p>
      )}

      {state.status === 'success' && (
        <>
          {/* Task Actions */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ipc-text">
                Operational Tasks
              </h2>

              <p className="mt-1 text-sm text-ipc-muted">
                Manage and monitor IPC operational assignments.
              </p>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setEditingTaskId(null)
                setDeletingTaskId(null)
                setActiveModal('create')
              }}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ipc-accent px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-lg">+</span>
              Create Task
            </button>
          </div>

          {/* Create Task Modal */}
          {activeModal === 'create' && (
            <TaskModal
              eyebrow="IPC // TASK REGISTRY"
              title="Create New Task"
              description="Register a new operational assignment within the IPC organization."
              closeDisabled={isSaving}
              onClose={() => setActiveModal(null)}
            >
              <CreateTaskForm
                disabled={isSaving}
                onCreate={createTask}
                onCancel={() => setActiveModal(null)}
              />
            </TaskModal>
          )}

          {/* Edit Task Modal */}
          {activeModal === 'edit' && editingTask && (
            <TaskModal
              eyebrow="IPC // TASK REGISTRY"
              title="Edit Operational Task"
              description="Modify task information and assignment details."
              closeDisabled={isSaving}
              onClose={() => {
                setEditingTaskId(null)
                setActiveModal(null)
              }}
            >
              <EditTaskForm
                task={editingTask}
                disabled={isSaving}
                onSave={updateTask}
                onCancel={() => {
                  setEditingTaskId(null)
                  setActiveModal(null)
                }}
              />
            </TaskModal>
          )}

          {/* Delete Confirmation Modal */}
          {activeModal === 'delete' && deletingTask && (
            <DeleteTaskModal
              taskTitle={deletingTask.title}
              disabled={isSaving}
              onConfirm={() => void deleteTask()}
              onCancel={closeDeleteModal}
            />
          )}

          {/* Task Statistics */}
          <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {statistics.map((item) => (
              <article
                key={item.label}
                className="rounded-xl border border-ipc-border bg-ipc-raised p-4"
              >
                <p className="text-xs text-ipc-muted">
                  {item.label}
                </p>

                <p className="mt-3 text-3xl font-bold text-ipc-rose">
                  {item.count}
                </p>
              </article>
            ))}
          </div>

          {/* Search and Filters */}
          <section
            aria-labelledby="task-filter-title"
            className="mb-6 rounded-2xl border border-ipc-border bg-ipc-raised p-5"
          >
            <h2
              id="task-filter-title"
              className="mb-4 text-lg font-semibold"
            >
              Search & Filter Tasks
            </h2>

            <div className="grid gap-4 lg:grid-cols-3">
              {/* Search */}
              <div>
                <label
                  htmlFor="task-search"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Search Tasks
                </label>

                <input
                  id="task-search"
                  type="search"
                  placeholder="Search task title..."
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                />
              </div>

              {/* Status Filter */}
              <div>
                <label
                  htmlFor="task-status-filter"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Status
                </label>

                <select
                  id="task-status-filter"
                  value={statusFilter}
                  onChange={(event) => {
                    const value = event.target.value

                    if (
                      value === 'all' ||
                      statusOptions.some(
                        (item) => item.value === value
                      )
                    ) {
                      setStatusFilter(value as StatusFilter)
                    }
                  }}
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                >
                  <option value="all">
                    All Statuses
                  </option>

                  {statusOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority Filter */}
              <div>
                <label
                  htmlFor="task-priority-filter"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Priority
                </label>

                <select
                  id="task-priority-filter"
                  value={priorityFilter}
                  onChange={(event) => {
                    const value = event.target.value

                    if (
                      value === 'all' ||
                      priorityOptions.some(
                        (item) => item === value
                      )
                    ) {
                      setPriorityFilter(value as PriorityFilter)
                    }
                  }}
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                >
                  <option value="all">
                    All Priorities
                  </option>

                  {priorityOptions.map((priority) => (
                    <option
                      key={priority}
                      value={priority}
                    >
                      {priority.charAt(0).toUpperCase() +
                        priority.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-ipc-border pt-4">
              <p
                role="status"
                className="text-sm text-ipc-muted"
              >
                Showing {filteredTasks.length} of{' '}
                {tasks.length} tasks
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-ipc-border px-4 py-2 text-sm font-medium text-ipc-rose hover:bg-ipc-accent/10"
              >
                Clear Filters
              </button>
            </div>
          </section>

          {/* View Switcher */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Task view mode"
              className="inline-flex rounded-xl border border-ipc-border bg-ipc-raised p-1"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={`rounded-lg px-5 py-2 text-sm font-semibold ${
                  viewMode === 'list'
                    ? 'bg-ipc-accent text-white'
                    : 'text-ipc-muted hover:bg-ipc-surface'
                }`}
              >
                List View
              </button>

              <button
                type="button"
                aria-pressed={viewMode === 'kanban'}
                onClick={() => setViewMode('kanban')}
                className={`rounded-lg px-5 py-2 text-sm font-semibold ${
                  viewMode === 'kanban'
                    ? 'bg-ipc-accent text-white'
                    : 'text-ipc-muted hover:bg-ipc-surface'
                }`}
              >
                Kanban View
              </button>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void resetTasks()}
              className="rounded-lg border border-ipc-gold px-4 py-2 text-sm font-semibold text-ipc-gold hover:bg-ipc-gold/10 disabled:opacity-50"
            >
              Reset Demo Tasks
            </button>
          </div>

          {/* Feedback */}
          {feedback && (
            <p
              role={hasError ? 'alert' : 'status'}
              className={`mb-5 text-sm ${
                hasError
                  ? 'text-red-400'
                  : 'text-emerald-300'
              }`}
            >
              {feedback}
            </p>
          )}

          {/* Task Results */}
          {filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-ipc-border bg-ipc-surface p-8 text-center">
              <h2 className="text-lg font-semibold">
                No Tasks Found
              </h2>

              <p className="mt-3 text-sm text-ipc-muted">
                No tasks match your current search or filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-lg bg-ipc-accent px-5 py-2 text-sm font-semibold text-white"
              >
                Clear Filters
              </button>
            </div>
          ) : viewMode === 'kanban' ? (
            <TaskKanbanBoard
              tasks={filteredTasks}
              disabled={isSaving}
              onStatusChange={(taskId, status) =>
                void changeStatus(taskId, status)
              }
              onEdit={(taskId) => {
                setEditingTaskId(taskId)
                setActiveModal('edit')
              }}
              onDelete={openDeleteModal}
            />
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  disabled={isSaving}
                  onStatusChange={(taskId, status) =>
                    void changeStatus(taskId, status)
                  }
                  onEdit={(taskId) => {
                    setEditingTaskId(taskId)
                    setDeletingTaskId(null)
                    setActiveModal('edit')
                  }}
                  onDelete={openDeleteModal}
                />
              ))}
            </div>
          )}

          <p className="mt-6 text-xs text-ipc-muted">
            Fictional IPC demo data.
            All changes stay in this browser session.
          </p>
        </>
      )}
    </section>
  )
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function TasksPage() {
  if (appMode !== 'demo') {
    return (
      <ModulePreviewPage
        title="Task Management"
        description="The Laravel tasks API is not implemented yet. Switch to Demo Mode to preview fictional IPC tasks."
      />
    )
  }

  return <DemoTasksPage />
}
