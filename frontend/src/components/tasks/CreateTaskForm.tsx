
import {
  useEffect,
  useState,
  type FormEvent,
} from 'react'

import { projectsDataSource } from '../../data/projectsSource'

import type {
  CreateDemoTaskInput,
} from '../../data/tasksSource'

import type {
  Project,
  TaskPriority,
} from '../../types/operations'

type ProjectsState =
  | { status: 'loading' }
  | { status: 'ready'; projects: Project[] }
  | { status: 'error' }

type FormMessage = {
  kind: 'success' | 'error'
  text: string
}

interface CreateTaskFormProps {
  disabled: boolean
  onCreate: (
    input: CreateDemoTaskInput
  ) => Promise<void>
  onCancel?: () => void
}

const priorityOptions: TaskPriority[] = [
  'low',
  'medium',
  'high',
  'urgent',
]

export default function CreateTaskForm({
  disabled,
  onCreate,
  onCancel,
}: CreateTaskFormProps) {
  const [projectsState, setProjectsState] =
    useState<ProjectsState>({
      status: 'loading',
    })

  const [title, setTitle] = useState('')
  const [projectId, setProjectId] = useState('')
  const [assignee, setAssignee] = useState('')

  const [priority, setPriority] =
    useState<TaskPriority>('medium')

  const [dueDate, setDueDate] = useState('')

  const [isSubmitting, setIsSubmitting] =
    useState(false)

  const [message, setMessage] =
    useState<FormMessage | null>(null)

  useEffect(() => {
    const source = projectsDataSource

    if (!source) return

    const controller = new AbortController()

    void source.list(controller.signal)
      .then((projects) => {
        if (!controller.signal.aborted) {
          setProjectsState({
            status: 'ready',
            projects,
          })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setProjectsState({ status: 'error' })
        }
      })

    return () => controller.abort()
  }, [])

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (disabled || isSubmitting) return

    setMessage(null)
    setIsSubmitting(true)

    try {
      await onCreate({
        title,
        projectId,
        assignee,
        priority,
        dueDate,
      })

      setTitle('')
      setProjectId('')
      setAssignee('')
      setPriority('medium')
      setDueDate('')

      setMessage({
        kind: 'success',
        text: 'Demo task created successfully.',
      })
    } catch (error) {
      setMessage({
        kind: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Failed to create demo task.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isBusy = disabled || isSubmitting

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-ipc-border bg-ipc-surface/60 p-4">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          NEW OPERATIONAL TASK
        </p>

        <p className="mt-2 text-sm leading-relaxed text-ipc-muted">
          Create a fictional task for an existing IPC project.
          New tasks will automatically start in To Do.
        </p>
      </div>

      {projectsState.status === 'loading' && (
        <p role="status" className="text-sm text-ipc-muted">
          Loading available projects...
        </p>
      )}

      {projectsState.status === 'error' && (
        <p role="alert" className="text-sm text-red-400">
          Failed to load projects for task creation.
        </p>
      )}

      {projectsState.status === 'ready' && (
        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="space-y-5"
        >
          <fieldset
            disabled={
              isBusy ||
              projectsState.projects.length === 0
            }
            className="space-y-5 disabled:opacity-60"
          >
            {/* Task Title */}
            <div>
              <label
                htmlFor="create-task-title"
                className="mb-2 block text-sm font-medium text-ipc-muted"
              >
                Task Title
              </label>

              <input
                id="create-task-title"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                placeholder="Review supply contracts"
                className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text placeholder:text-ipc-muted focus-visible:outline-2 focus-visible:outline-ipc-accent"
              />
            </div>

            {/* Project */}
            <div>
              <label
                htmlFor="create-task-project"
                className="mb-2 block text-sm font-medium text-ipc-muted"
              >
                Project
              </label>

              <select
                id="create-task-project"
                value={projectId}
                required
                onChange={(event) =>
                  setProjectId(event.target.value)
                }
                className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
              >
                <option value="">
                  Select a project
                </option>

                {projectsState.projects.map((project) => (
                  <option
                    key={project.id}
                    value={project.id}
                  >
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority and Due Date */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="create-task-priority"
                  className="mb-2 block text-sm font-medium text-ipc-muted"
                >
                  Priority
                </label>

                <select
                  id="create-task-priority"
                  value={priority}
                  onChange={(event) => {
                    const selected =
                      priorityOptions.find(
                        (item) =>
                          item === event.target.value
                      )

                    if (selected) {
                      setPriority(selected)
                    }
                  }}
                  className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                >
                  {priorityOptions.map((option) => (
                    <option key={option} value={option}>
                      {option.charAt(0).toUpperCase() +
                        option.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="create-task-due"
                  className="mb-2 block text-sm font-medium text-ipc-muted"
                >
                  Due Date
                </label>

                <input
                  id="create-task-due"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(event) =>
                    setDueDate(event.target.value)
                  }
                  className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                />
              </div>
            </div>

            {/* Assignee */}
            <div>
              <label
                htmlFor="create-task-assignee"
                className="mb-2 block text-sm font-medium text-ipc-muted"
              >
                Assigned To
              </label>

              <input
                id="create-task-assignee"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={assignee}
                onChange={(event) =>
                  setAssignee(event.target.value)
                }
                placeholder="Mira Sol"
                className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text placeholder:text-ipc-muted focus-visible:outline-2 focus-visible:outline-ipc-accent"
              />
            </div>
          </fieldset>

          {projectsState.projects.length === 0 && (
            <p className="text-sm text-ipc-muted">
              No projects available.
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-ipc-border pt-5 sm:flex-row sm:justify-end">
            {onCancel && (
              <button
                type="button"
                disabled={isBusy}
                onClick={onCancel}
                className="min-h-12 rounded-lg border border-ipc-border px-6 py-3 text-sm font-semibold text-ipc-muted transition hover:bg-ipc-surface disabled:opacity-50"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={
                isBusy ||
                projectsState.status !== 'ready' ||
                projectsState.projects.length === 0
              }
              className="min-h-12 rounded-lg bg-ipc-accent px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBusy ? 'Creating Task...' : 'Create Task'}
            </button>
          </div>

          {message && (
            <p
              role={
                message.kind === 'error'
                  ? 'alert'
                  : 'status'
              }
              className={`text-sm ${
                message.kind === 'error'
                  ? 'text-red-400'
                  : 'text-emerald-300'
              }`}
            >
              {message.text}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
