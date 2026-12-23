
import { useEffect, useState, type DragEvent } from 'react'

import type {
  Task,
  TaskPriority,
  TaskStatus,
} from '../../types/operations'

type KanbanColumn = {
  status: TaskStatus
  title: string
  borderColor: string
  titleColor: string
}

const columns: KanbanColumn[] = [
  {
    status: 'todo',
    title: 'To Do',
    borderColor: 'border-ipc-gold',
    titleColor: 'text-ipc-gold',
  },
  {
    status: 'in_progress',
    title: 'In Progress',
    borderColor: 'border-ipc-accent',
    titleColor: 'text-ipc-rose',
  },
  {
    status: 'review',
    title: 'Review',
    borderColor: 'border-amber-400',
    titleColor: 'text-amber-300',
  },
  {
    status: 'done',
    title: 'Done',
    borderColor: 'border-emerald-400',
    titleColor: 'text-emerald-300',
  },
]

const priorityStyles: Record<TaskPriority, string> = {
  low: 'bg-emerald-400/10 text-emerald-300',
  medium: 'bg-ipc-gold/10 text-ipc-gold',
  high: 'bg-orange-400/10 text-orange-300',
  urgent: 'bg-red-400/10 text-red-400',
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

interface TaskKanbanBoardProps {
  tasks: Task[]
  disabled: boolean
  onStatusChange: (
    taskId: string,
    status: TaskStatus
  ) => void
  onEdit: (taskId: string) => void
  onDelete: (taskId: string) => void
}

export default function TaskKanbanBoard({
  tasks,
  disabled,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskKanbanBoardProps) {
  const [draggedTaskId, setDraggedTaskId] =
    useState<string | null>(null)

  const [hoveredColumn, setHoveredColumn] =
    useState<TaskStatus | null>(null)

  const [isTouchDevice, setIsTouchDevice] =
    useState(false)

  // Detect touch-first devices.
  // Desktop keeps native drag-and-drop.
  // Mobile uses horizontal swipe and status selector.
  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: coarse)')

    const updatePointerType = () => {
      setIsTouchDevice(mediaQuery.matches)
    }

    updatePointerType()

    mediaQuery.addEventListener(
      'change',
      updatePointerType
    )

    return () => {
      mediaQuery.removeEventListener(
        'change',
        updatePointerType
      )
    }
  }, [])

  function handleDragStart(
    event: DragEvent<HTMLElement>,
    taskId: string
  ) {
    if (disabled || isTouchDevice) {
      event.preventDefault()
      return
    }

    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', taskId)

    setDraggedTaskId(taskId)
  }

  function handleDragEnd() {
    setDraggedTaskId(null)
    setHoveredColumn(null)
  }

  function handleDragOver(
    event: DragEvent<HTMLElement>,
    status: TaskStatus
  ) {
    if (
      disabled ||
      isTouchDevice ||
      draggedTaskId === null
    ) {
      return
    }

    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'

    setHoveredColumn(status)
  }

  function handleDrop(
    event: DragEvent<HTMLElement>,
    targetStatus: TaskStatus
  ) {
    event.preventDefault()

    if (disabled || isTouchDevice) {
      handleDragEnd()
      return
    }

    const taskId = event.dataTransfer.getData('text/plain')

    const task = tasks.find(
      (item) => item.id === taskId
    )

    if (
      draggedTaskId === taskId &&
      task &&
      task.status !== targetStatus
    ) {
      onStatusChange(taskId, targetStatus)
    }

    handleDragEnd()
  }

  return (
    <section
      aria-label="Task Kanban Board"
      className="w-full min-w-0"
    >
      {/* Board Instructions */}
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p
          id="kanban-instructions"
          className="text-sm text-ipc-muted"
        >
          Drag cards between columns on desktop.
          On mobile, swipe the board horizontally
          and use each card's status selector.
        </p>

        <p className="text-xs font-medium text-ipc-rose xl:hidden">
          Swipe horizontally to see all 4 statuses
        </p>
      </div>

      {/* Status Summary */}
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:hidden">
        {columns.map((column) => {
          const count = tasks.filter(
            (task) => task.status === column.status
          ).length

          return (
            <div
              key={column.status}
              className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-ipc-border bg-ipc-raised px-3 py-2"
            >
              <span
                className={`truncate text-xs font-semibold ${column.titleColor}`}
              >
                {column.title}
              </span>

              <span className="shrink-0 rounded-full border border-ipc-border px-2 py-0.5 text-xs font-semibold">
                {count}
              </span>
            </div>
          )
        })}
      </div>

      {/* Responsive Kanban Board */}
      <div
        role="region"
        aria-label="Kanban columns. Swipe horizontally on mobile to view all statuses."
        aria-describedby="kanban-instructions"
        tabIndex={0}
        className="w-full min-w-0 overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-mandatory pb-4 focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-ipc-accent [-webkit-overflow-scrolling:touch]"
      >
        <div className="grid w-full grid-flow-col auto-cols-[minmax(84%,1fr)] gap-3 sm:auto-cols-[minmax(48%,1fr)] xl:grid-flow-row xl:grid-cols-4 xl:auto-cols-auto xl:gap-4">
          {columns.map((column) => {
            const columnTasks = tasks.filter(
              (task) => task.status === column.status
            )

            const isDropTarget =
              hoveredColumn === column.status &&
              draggedTaskId !== null

            return (
              <section
                key={column.status}
                aria-labelledby={`kanban-${column.status}`}
                onDragOver={(event) =>
                  handleDragOver(event, column.status)
                }
                onDragLeave={(event) => {
                  if (
                    !event.currentTarget.contains(
                      event.relatedTarget as Node | null
                    )
                  ) {
                    setHoveredColumn(null)
                  }
                }}
                onDrop={(event) =>
                  handleDrop(event, column.status)
                }
                className={`min-w-0 min-h-[300px] snap-start rounded-2xl border p-3 transition-colors sm:p-4 xl:min-h-[350px] ${isDropTarget
                  ? 'border-ipc-accent bg-ipc-accent/10'
                  : 'border-ipc-border bg-ipc-surface'
                  }`}
              >
                {/* Column Header */}
                <header
                  className={`mb-3 rounded-xl border-l-4 bg-ipc-raised p-3 sm:mb-4 sm:p-4 ${column.borderColor}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      id={`kanban-${column.status}`}
                      className={`text-sm font-bold ${column.titleColor}`}
                    >
                      {column.title}
                    </h2>

                    <span className="shrink-0 rounded-full border border-ipc-border px-2 py-1 text-xs font-semibold">
                      {columnTasks.length}
                    </span>
                  </div>
                </header>

                {/* Empty Column */}
                {columnTasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-ipc-border p-4 text-center sm:p-5">
                    <p className="text-sm text-ipc-muted">
                      {isDropTarget
                        ? 'Drop task here'
                        : 'No tasks in this column.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {columnTasks.map((task) => {
                      const canDrag =
                        !disabled && !isTouchDevice

                      return (
                        <article
                          key={task.id}
                          draggable={canDrag}
                          onDragStart={(event) =>
                            handleDragStart(event, task.id)
                          }
                          onDragEnd={handleDragEnd}
                          className={`min-w-0 rounded-xl border border-ipc-border bg-ipc-raised p-3 transition-opacity sm:p-4 ${canDrag
                            ? 'cursor-grab active:cursor-grabbing'
                            : 'cursor-default'
                            } ${draggedTaskId === task.id
                              ? 'opacity-50'
                              : 'opacity-100'
                            }`}
                        >
                          {/* Task ID */}
                          {/* Task ID and Actions */}
                          <div className="flex min-w-0 items-center justify-between gap-2">
                            <p className="min-w-0 truncate text-xs font-semibold tracking-wider text-ipc-gold">
                              {task.id.toUpperCase()}
                            </p>

                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                disabled={disabled}
                                draggable={false}
                                aria-label={`Edit ${task.title}`}
                                onClick={() => onEdit(task.id)}
                                className="min-h-9 rounded-lg border border-ipc-accent px-3 py-1.5 text-xs font-semibold text-ipc-rose transition hover:bg-ipc-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                disabled={disabled}
                                draggable={false}
                                aria-label={`Delete ${task.title}`}
                                onClick={() => onDelete(task.id)}
                                className="min-h-9 rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Delete
                              </button>

                              {canDrag && (
                                <span
                                  aria-hidden="true"
                                  className="text-ipc-muted"
                                >
                                  ⋮⋮
                                </span>
                              )}
                            </div>
                          </div>
                          {/* Task Title */}
                          <h3 className="mt-3 break-words text-sm font-semibold leading-relaxed [overflow-wrap:anywhere]">
                            {task.title}
                          </h3>

                          {/* Project */}
                          <p className="mt-3 break-all text-xs text-ipc-muted">
                            {task.projectId.toUpperCase()}
                          </p>

                          {/* Priority */}
                          <div className="mt-3 sm:mt-4">
                            <span
                              className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold capitalize ${priorityStyles[task.priority]}`}
                            >
                              {task.priority}
                            </span>
                          </div>

                          {/* Assignee */}
                          <div className="mt-3 border-t border-ipc-border pt-3 sm:mt-4">
                            <p className="text-xs text-ipc-muted">
                              Assigned To
                            </p>

                            <p className="mt-1 break-words text-sm font-medium">
                              {task.assignee}
                            </p>
                          </div>

                          {/* Due Date */}
                          <div className="mt-3">
                            <p className="text-xs text-ipc-muted">
                              Due Date
                            </p>

                            <time
                              dateTime={task.dueDate}
                              className="mt-1 block text-xs font-medium text-ipc-rose"
                            >
                              {formatDate(task.dueDate)}
                            </time>
                          </div>

                          {/* Status Selector */}
                          <div className="mt-3 border-t border-ipc-border pt-3 sm:mt-4">
                            <label
                              htmlFor={`kanban-status-${task.id}`}
                              className="mb-2 block text-xs text-ipc-muted"
                            >
                              Move to status
                            </label>

                            <select
                              id={`kanban-status-${task.id}`}
                              value={task.status}
                              disabled={disabled}
                              onChange={(event) => {
                                const selected = columns.find(
                                  (item) =>
                                    item.status ===
                                    event.target.value
                                )

                                if (selected) {
                                  onStatusChange(
                                    task.id,
                                    selected.status
                                  )
                                }
                              }}
                              className="min-h-11 w-full cursor-pointer rounded-lg border border-ipc-border bg-ipc-surface px-3 py-2 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {columns.map((item) => (
                                <option
                                  key={item.status}
                                  value={item.status}
                                >
                                  {item.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      </div>
    </section>
  )
}
