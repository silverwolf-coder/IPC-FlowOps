
import { useEffect, useState } from 'react'

import { appMode } from '../config/appMode'
import { tasksDataSource } from '../data/tasksSource'

import type {
  Task,
  TaskStatus,
  TaskPriority,
} from '../types/operations'

import ModulePreviewPage from './ModulePreviewPage'

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; tasks: Task[] }
  | { status: 'error' }

type StatusFilter = TaskStatus | 'all'
type PriorityFilter = TaskPriority | 'all'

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

type TaskCardProps = {
  task: Task
  disabled: boolean
  onStatusChange: (
    taskId: string,
    status: TaskStatus
  ) => void
}

function TaskCard({
  task,
  disabled,
  onStatusChange,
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

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ipc-border pt-4">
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
    </article>
  )
}

function DemoTasksPage() {
  const [state, setState] = useState<LoadState>({
    status: 'loading',
  })

  const [isSaving, setIsSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [hasError, setHasError] = useState(false)

  // Task search and filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all')
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>('all')

  useEffect(() => {
    const source = tasksDataSource
    if (!source) return

    const controller = new AbortController()

    void source.list(controller.signal)
      .then((tasks) => {
        if (!controller.signal.aborted) {
          setState({ status: 'success', tasks })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' })
        }
      })

    return () => controller.abort()
  }, [])

  async function changeStatus(
    taskId: string,
    status: TaskStatus
  ) {
    const source = tasksDataSource
    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const tasks = await source.updateStatus(taskId, status)
      setState({ status: 'success', tasks })
      setHasError(false)
      setFeedback('Task status updated successfully.')
    } catch {
      setHasError(true)
      setFeedback('Failed to update task status.')
    } finally {
      setIsSaving(false)
    }
  }

  async function resetTasks() {
    const source = tasksDataSource
    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const tasks = await source.reset()
      setState({ status: 'success', tasks })
      setHasError(false)
      setFeedback('Demo tasks restored to initial data.')
    } catch {
      setHasError(true)
      setFeedback('Failed to reset demo tasks.')
    } finally {
      setIsSaving(false)
    }
  }

  function clearFilters() {
    setSearchQuery('')
    setStatusFilter('all')
    setPriorityFilter('all')
  }

  const tasks =
    state.status === 'success' ? state.tasks : []

  // Filtering does not modify the original task data.
  const normalizedSearch = searchQuery.trim().toLowerCase()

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
    tasks.filter((task) => task.status === status).length

  const statistics = [
    { label: 'Total Tasks', count: tasks.length },
    { label: 'To Do', count: countStatus('todo') },
    { label: 'In Progress', count: countStatus('in_progress') },
    { label: 'Review', count: countStatus('review') },
    { label: 'Completed', count: countStatus('done') },
  ]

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
          {/* Main Statistics */}
          <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {statistics.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-ipc-border bg-ipc-raised p-4"
              >
                <p className="text-xs text-ipc-muted">
                  {item.label}
                </p>

                <p className="mt-3 text-3xl font-bold text-ipc-rose">
                  {item.count}
                </p>
              </div>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-2xl border border-ipc-border bg-ipc-raised p-5">
            <h2 className="mb-4 text-lg font-semibold">
              Search & Filter Tasks
            </h2>

            <div className="grid gap-4 lg:grid-cols-3">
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
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text placeholder:text-ipc-muted focus-visible:outline-2 focus-visible:outline-ipc-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="status-filter"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Status
                </label>

                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as StatusFilter
                    )
                  }
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                >
                  <option value="all">All Statuses</option>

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

              <div>
                <label
                  htmlFor="priority-filter"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Priority
                </label>

                <select
                  id="priority-filter"
                  value={priorityFilter}
                  onChange={(event) =>
                    setPriorityFilter(
                      event.target.value as PriorityFilter
                    )
                  }
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                >
                  <option value="all">All Priorities</option>

                  {priorityOptions.map((priority) => (
                    <option
                      key={priority}
                      value={priority}
                      className="capitalize"
                    >
                      {priority.charAt(0).toUpperCase() +
                        priority.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-ipc-border pt-4">
              <p role="status" className="text-sm text-ipc-muted">
                Showing {filteredTasks.length} of {tasks.length} tasks
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-ipc-border px-4 py-2 text-sm font-medium text-ipc-rose transition hover:bg-ipc-accent/10"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Reset Demo Data */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-ipc-muted">
              Interactive demo — changes stored in this browser session.
            </p>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void resetTasks()}
              className="rounded-lg border border-ipc-gold px-4 py-2 text-sm font-semibold text-ipc-gold transition hover:bg-ipc-gold/10 disabled:opacity-50"
            >
              Reset Demo Tasks
            </button>
          </div>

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

          {/* Filtered Task Results */}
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
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}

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
