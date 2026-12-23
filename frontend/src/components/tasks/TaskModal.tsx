
import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from 'react'

interface TaskModalProps {
  eyebrow: string
  title: string
  description: string
  onClose: () => void
  closeDisabled?: boolean
  children: ReactNode
}

export default function TaskModal({
  eyebrow,
  title,
  description,
  onClose,
  closeDisabled = false,
  children,
}: TaskModalProps) {
  const titleId = useId()
  const descriptionId = useId()

  const dialogRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const onCloseRef = useRef(onClose)
  const closeDisabledRef = useRef(closeDisabled)

  useEffect(() => {
    onCloseRef.current = onClose
    closeDisabledRef.current = closeDisabled
  }, [onClose, closeDisabled])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null

    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (!closeDisabledRef.current) {
          onCloseRef.current()
        }

        return
      }

      if (event.key !== 'Tab') return

      const dialog = dialogRef.current

      if (!dialog) return

      const focusableElements =
        dialog.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
        )

      const firstElement = focusableElements[0]
      const lastElement =
        focusableElements[focusableElements.length - 1]

      if (!firstElement || !lastElement) {
        event.preventDefault()
        dialog.focus()
        return
      }

      if (
        event.shiftKey &&
        document.activeElement === firstElement
      ) {
        event.preventDefault()
        lastElement.focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow

      window.removeEventListener(
        'keydown',
        handleKeyDown
      )

      previouslyFocused?.focus()
    }
  }, [])

  function handleBackdropClick(
    event: React.MouseEvent<HTMLDivElement>
  ) {
    if (
      event.target === event.currentTarget &&
      !closeDisabled
    ) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={handleBackdropClick}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-ipc-border bg-ipc-raised shadow-2xl shadow-black/50 sm:max-h-[88dvh] sm:rounded-2xl"
      >
        {/* Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-ipc-border bg-ipc-surface/80 p-5 sm:p-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.25em] text-ipc-gold sm:text-xs">
              {eyebrow}
            </p>

            <h2
              id={titleId}
              className="mt-2 text-xl font-bold text-ipc-text sm:text-2xl"
            >
              {title}
            </h2>

            <p
              id={descriptionId}
              className="mt-2 text-sm leading-relaxed text-ipc-muted"
            >
              {description}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close modal"
            disabled={closeDisabled}
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ipc-border text-lg text-ipc-muted transition hover:border-ipc-accent hover:bg-ipc-accent/10 hover:text-ipc-rose disabled:cursor-not-allowed disabled:opacity-40"
          >
            ×
          </button>
        </header>

        {/* Modal Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
          {children}
        </div>

        {/* IPC Footer */}
        <footer className="flex shrink-0 items-center justify-between border-t border-ipc-border bg-ipc-surface/50 px-5 py-3 sm:px-6">
          <span className="text-[10px] font-semibold tracking-widest text-ipc-muted">
            INTERASTRAL PEACE CORPORATION
          </span>

          <span className="text-[10px] font-semibold tracking-widest text-ipc-gold">
            IPC // SYSTEM
          </span>
        </footer>
      </section>
    </div>
  )
}
