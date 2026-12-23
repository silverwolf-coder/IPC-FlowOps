
type ModulePreviewPageProps = {
  title: string
  description: string
}

export default function ModulePreviewPage({
  title,
  description,
}: ModulePreviewPageProps) {
  return (
    <section aria-labelledby="module-title">
      <p className="text-xs font-semibold tracking-widest text-ipc-gold">
        IPC OPERATIONS MODULE
      </p>

      <h1
        id="module-title"
        className="mt-3 text-3xl font-bold"
      >
        {title}
      </h1>

      <p className="mt-3 text-ipc-muted">
        {description}
      </p>

      <div className="mt-8 rounded-2xl border border-ipc-border bg-ipc-surface p-8">
        <span className="inline-flex rounded-full bg-ipc-accent/20 px-4 py-2 text-sm font-medium text-ipc-rose">
          Coming Soon
        </span>

        <p className="mt-5 text-sm leading-relaxed text-ipc-muted">
          This module is currently under development.
          No live data or backend functionality is connected.
        </p>
      </div>
    </section>
  )
}
