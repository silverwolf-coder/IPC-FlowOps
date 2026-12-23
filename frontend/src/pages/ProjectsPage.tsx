
import { useEffect, useState } from 'react'
import { appMode } from '../config/appMode'
import { projectsDataSource } from '../data/projectsSource'
import type {
  Project,
  ProjectStatus,
} from '../types/operations'
import ModulePreviewPage from './ModulePreviewPage'

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; projects: Project[] }
  | { status: 'error' }

const statusLabels: Record<ProjectStatus, string> = {
  planned: 'Planned',
  active: 'Active',
  on_hold: 'On Hold',
  completed: 'Completed',
}

const statusStyles: Record<ProjectStatus, string> = {
  planned: 'bg-ipc-gold/10 text-ipc-gold',
  active: 'bg-ipc-accent/20 text-ipc-rose',
  on_hold: 'bg-amber-400/10 text-amber-300',
  completed: 'bg-emerald-400/10 text-emerald-300',
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

function DemoProjectsPage() {
  const [state, setState] = useState<LoadState>({
    status: 'loading',
  })

  useEffect(() => {
    const source = projectsDataSource

    if (!source) return

    const controller = new AbortController()

    void source.list(controller.signal)
      .then((projects) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'success',
            projects,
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

  return (
    <section aria-labelledby="projects-title">
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          IPC // PROJECT REGISTRY
        </p>

        <h1
          id="projects-title"
          className="mt-3 text-3xl font-bold sm:text-4xl"
        >
          Project Management
        </h1>

        <p className="mt-3 text-ipc-muted">
          Monitor operational initiatives across IPC.
        </p>

        <span className="mt-4 inline-flex rounded-full border border-ipc-border bg-ipc-raised px-4 py-2 text-xs font-semibold text-ipc-rose">
          DEMO MODE — SIMULATED DATA
        </span>
      </header>

      {state.status === 'loading' && (
        <p role="status" className="text-ipc-muted">
          Loading demo projects...
        </p>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/30 bg-ipc-surface p-5 text-red-300"
        >
          Failed to load demo projects.
        </div>
      )}

      {state.status === 'success' && (
        <>
          <div className="mb-6 rounded-xl border border-ipc-border bg-ipc-raised p-5">
            <p className="text-sm text-ipc-muted">
              Total Registered Projects
            </p>

            <p className="mt-2 text-3xl font-bold text-ipc-rose">
              {state.projects.length}
            </p>

            <p className="mt-2 text-xs text-ipc-muted">
              Fictional projects — read-only preview
            </p>
          </div>

          {state.projects.length === 0 ? (
            <p className="text-ipc-muted">
              No demo projects available.
            </p>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {state.projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-ipc-border bg-ipc-surface p-6 transition-colors hover:border-ipc-accent"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="text-xs font-semibold tracking-widest text-ipc-gold">
                      {project.id.toUpperCase()}
                    </p>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[project.status]}`}
                    >
                      {statusLabels[project.status]}
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-semibold text-ipc-text">
                    {project.name}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-ipc-muted">
                    {project.description}
                  </p>

                  <div className="mt-6 border-t border-ipc-border pt-4">
                    <p className="text-xs text-ipc-muted">
                      Target Completion
                    </p>

                    <p className="mt-2 text-sm font-medium text-ipc-rose">
                      {formatDate(project.dueDate)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default function ProjectsPage() {
  if (appMode !== 'demo') {
    return (
      <ModulePreviewPage
        title="Project Management"
        description="The Laravel projects API is not implemented yet. Switch to Demo Mode to preview fictional IPC projects."
      />
    )
  }

  return <DemoProjectsPage />
}
