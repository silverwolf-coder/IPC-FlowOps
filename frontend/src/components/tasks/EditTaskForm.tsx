
import {
  useEffect,
  useState,
  type FormEvent,
} from 'react'

import { projectsDataSource } from '../../data/projectsSource'

import type {
  UpdateDemoTaskInput,
} from '../../data/tasksSource'

import type {
  Project,
  Task,
  TaskPriority,
} from '../../types/operations'

interface EditTaskFormProps {
  task: Task
  disabled: boolean
  onSave: (
    taskId: string,
    input: UpdateDemoTaskInput
  ) => Promise<void>
  onCancel: () => void
}

type ProjectsState =
  | { status: 'loading' }
  | { status: 'ready'; projects: Project[] }
  | { status: 'error' }

type FormMessage = {
  kind: 'error'
  text: string
}

const priorityOptions: TaskPriority[] = [
  'low',
  'medium',
  'high',
  'urgent',
]

export default function EditTaskForm({
  task,
  disabled,
  onSave,
  onCancel,
}: EditTaskFormProps) {
  const [projectsState, setProjectsState] =
    useState<ProjectsState>(() =>
      projectsDataSource
        ? { status: 'loading' }
        : { status: 'error' }
    )

  const [title, setTitle] = useState(task.title)
  const [projectId, setProjectId] =
    useState(task.projectId)

  const [assignee, setAssignee] =
    useState(task.assignee)

  const [priority, setPriority] =
    useState<TaskPriority>(task.priority)

  const [dueDate, setDueDate] =
    useState(task.dueDate)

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
      await onSave(task.id, {
        title,
        projectId,
        assignee,
        priority,
        dueDate,
      })
    } catch (error) {
      setMessage({
        kind: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Failed to update task.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isBusy = disabled || isSubmitting

  return (
    <div className="space-y-5">

      {/* Task Information */}
      <div className="rounded-xl border border-ipc-border bg-ipc-surface/60 p-4">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          EDIT OPERATIONAL TASK
        </p>

        <p className="mt-2 text-xs font-medium text-ipc-muted">
          {task.id.toUpperCase()}
        </p>

        <p className="mt-2 text-sm leading-relaxed text-ipc-muted">
          Update task information and assignment details.
          The current task status will be preserved.
        </p>
      </div>

      {/* Loading */}
      {projectsState.status === 'loading' && (
        <p role="status" className="text-sm text-ipc-muted">
          Loading available projects...
        </p>
      )}

      {/* Error */}
      {projectsState.status === 'error' && (
        <p role="alert" className="text-sm text-red-400">
          Failed to load available projects.
        </p>
      )}

      {/* Edit Form */}
      {projectsState.status === 'ready' && (
        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="space-y-5"
        >
          <fieldset
            disabled={isBusy}
            className="space-y-5 disabled:opacity-60"
          >

            {/* Task Title */}
            <div>
              <label
                htmlFor="edit-task-title"
                className="mb-2 block text-sm font-medium text-ipc-muted"
              >
                Task Title
              </label>

              <input
                id="edit-task-title"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
              />
            </div>

            {/* Project */}
            <div>
              <label
                htmlFor="edit-task-project"
                className="mb-2 block text-sm font-medium text-ipc-muted"
              >
                Project
              </label>

              <select
                id="edit-task-project"
                value={projectId}
                required
                onChange={(event) =>
                  setProjectId(event.target.value)
                }
                className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
              >
                {projectsState.projects
                  .filter(
                    (project) =>
                      project.organizationId ===
                      task.organizationId
                  )
                  .map((project) => (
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
                  htmlFor="edit-task-priority"
                  className="mb-2 block text-sm font-medium text-ipc-muted"
                >
                  Priority
                </label>

                <select
                  id="edit-task-priority"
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
                    <option
                      key={option}
                      value={option}
                    >
                      {option.charAt(0).toUpperCase() +
                        option.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-task-due"
                  className="mb-2 block text-sm font-medium text-ipc-muted"
                >
                  Due Date
                </label>

                <input
                  id="edit-task-due"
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
                htmlFor="edit-task-assignee"
                className="mb-2 block text-sm font-medium text-ipc-muted"
              >
                Assigned To
              </label>

              <input
                id="edit-task-assignee"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={assignee}
                onChange={(event) =>
                  setAssignee(event.target.value)
                }
                className="min-h-12 w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
              />
            </div>

          </fieldset>

          {/* Error Message */}
          {message && (
            <p
              role="alert"
              className="text-sm text-red-400"
            >
              {message.text}
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-ipc-border pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isBusy}
              onClick={onCancel}
              className="min-h-12 rounded-lg border border-ipc-border px-6 py-3 text-sm font-semibold text-ipc-muted transition hover:bg-ipc-surface disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isBusy}
              className="min-h-12 rounded-lg bg-ipc-accent px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBusy
                ? 'Saving Changes...'
                : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Cancel when projects cannot load */}
      {projectsState.status !== 'ready' && (
        <div className="flex justify-end border-t border-ipc-border pt-5">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="min-h-12 rounded-lg border border-ipc-border px-6 py-3 text-sm font-semibold text-ipc-muted hover:bg-ipc-surface disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}
