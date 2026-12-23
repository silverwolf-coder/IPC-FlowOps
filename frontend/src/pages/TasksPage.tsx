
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

const priorityLabels: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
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

function TaskCard({ task }: { task: Task }) {
  return (
    <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6 transition-colors hover:border-ipc-accent">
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

      <h2 className="mt-5 text-lg font-semibold text-ipc-text">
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
            className={`mt-2 text-sm font-semibold ${priorityStyles[task.priority]}`}
          >
            {priorityLabels[task.priority]}
          </p>
        </div>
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

  const tasks =
    state.status === 'success' ? state.tasks : []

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
        <div
          role="alert"
          className="rounded-xl border border-red-400/30 bg-ipc-surface p-5 text-red-300"
        >
          Failed to load demo tasks.
        </div>
      )}

      {state.status === 'success' && (
        <>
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

          {tasks.length === 0 ? (
            <div className="rounded-xl border border-ipc-border bg-ipc-surface p-8 text-center text-ipc-muted">
              No demo tasks available.
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}

          <p className="mt-6 text-xs text-ipc-muted">
            Fictional operational tasks — read-only preview.
            Editing and Kanban interactions will be added later.
          </p>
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
