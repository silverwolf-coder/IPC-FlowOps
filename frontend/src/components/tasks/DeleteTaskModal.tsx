
interface DeleteTaskModalProps {
  taskTitle: string
  disabled: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function DeleteTaskModal({
  taskTitle,
  disabled,
  onConfirm,
  onCancel,
}: DeleteTaskModalProps) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !disabled
        ) {
          onCancel()
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-task-title"
        aria-describedby="delete-task-description"
        className="w-full max-w-md rounded-2xl border border-ipc-border bg-ipc-surface p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-xl font-bold text-red-400">
            !
          </div>

          <div>
            <p className="text-xs font-semibold tracking-widest text-ipc-gold">
              IPC // TASK REGISTRY
            </p>

            <h2
              id="delete-task-title"
              className="mt-2 text-xl font-bold text-ipc-text"
            >
              Delete Task?
            </h2>
          </div>
        </div>

        <div className="mt-6">
          <p
            id="delete-task-description"
            className="text-sm leading-relaxed text-ipc-muted"
          >
            Are you sure you want to delete this task?
            This action will remove it from the current
            Demo Mode data.
          </p>

          <div className="mt-4 rounded-xl border border-ipc-border bg-ipc-raised p-4">
            <p className="text-xs text-ipc-muted">
              Task to delete
            </p>

            <p className="mt-2 break-words text-sm font-semibold text-ipc-text">
              {taskTitle}
            </p>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ipc-muted">
            Original demo tasks can be restored using
            Reset Demo Tasks.
          </p>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={disabled}
            onClick={onCancel}
            className="min-h-11 rounded-xl border border-ipc-border px-5 py-3 text-sm font-semibold text-ipc-text transition hover:bg-ipc-raised disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={onConfirm}
            className="min-h-11 rounded-xl border border-red-500/40 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
          >
            {disabled ? 'Deleting...' : 'Delete Task'}
          </button>
        </div>
      </section>
    </div>
  )
}
