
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

type StatusFilter = ProjectStatus | 'all'

const statusOptions: {
  value: ProjectStatus
  label: string
}[] = [
  { value: 'planned', label: 'Planned' },
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
]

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

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

type ProjectCardProps = {
  project: Project
  disabled: boolean
  onStatusChange: (
    projectId: string,
    status: ProjectStatus
  ) => void
}

function ProjectCard({
  project,
  disabled,
  onStatusChange,
}: ProjectCardProps) {
  return (
    <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6 transition-colors hover:border-ipc-accent">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          {project.id.toUpperCase()}
        </p>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[project.status]}`}
        >
          {statusLabels[project.status]}
        </span>
      </div>

      <h2 className="mt-5 text-xl font-semibold">
        {project.name}
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-ipc-muted">
        {project.description}
      </p>

      <div className="mt-6 border-t border-ipc-border pt-4">
        <label
          htmlFor={`project-status-${project.id}`}
          className="mb-2 block text-sm text-ipc-muted"
        >
          Project Status
        </label>

        <select
          id={`project-status-${project.id}`}
          value={project.status}
          disabled={disabled}
          onChange={(event) => {
            const selected = statusOptions.find(
              (option) =>
                option.value === event.target.value
            )

            if (selected) {
              onStatusChange(
                project.id,
                selected.value
              )
            }
          }}
          className="w-full rounded-lg border border-ipc-border bg-ipc-raised px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent disabled:cursor-not-allowed disabled:opacity-50"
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

        <div className="mt-5">
          <p className="text-xs text-ipc-muted">
            Target Completion
          </p>

          <time
            dateTime={project.dueDate}
            className="mt-2 block text-sm font-medium text-ipc-rose"
          >
            {formatDate(project.dueDate)}
          </time>
        </div>
      </div>
    </article>
  )
}

function DemoProjectsPage() {
  const [state, setState] = useState<LoadState>({
    status: 'loading',
  })

  const [isSaving, setIsSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [hasError, setHasError] = useState(false)

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all')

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

  async function changeStatus(
    projectId: string,
    status: ProjectStatus
  ) {
    const source = projectsDataSource

    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const projects = await source.updateStatus(
        projectId,
        status
      )

      setState({ status: 'success', projects })
      setHasError(false)
      setFeedback('Project status updated successfully.')
    } catch {
      setHasError(true)
      setFeedback('Failed to update project status.')
    } finally {
      setIsSaving(false)
    }
  }

  async function resetProjects() {
    const source = projectsDataSource

    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const projects = await source.reset()

      setState({ status: 'success', projects })
      setHasError(false)
      setFeedback('Demo projects restored to initial data.')
    } catch {
      setHasError(true)
      setFeedback('Failed to reset demo projects.')
    } finally {
      setIsSaving(false)
    }
  }

  function clearFilters() {
    setSearchQuery('')
    setStatusFilter('all')
  }

  const projects =
    state.status === 'success'
      ? state.projects
      : []

  // Filter using the latest project data.
  const normalizedSearch = searchQuery
    .trim()
    .toLowerCase()

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name
        .toLowerCase()
        .includes(normalizedSearch) ||
      project.description
        .toLowerCase()
        .includes(normalizedSearch)

    const matchesStatus =
      statusFilter === 'all' ||
      project.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const activeProjects = projects.filter(
    (project) => project.status === 'active'
  ).length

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
        <p role="alert" className="text-red-400">
          Failed to load demo projects.
        </p>
      )}

      {state.status === 'success' && (
        <>
          {/* Project Statistics */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <article className="rounded-xl border border-ipc-border bg-ipc-raised p-5">
              <p className="text-sm text-ipc-muted">
                Total Registered Projects
              </p>

              <p className="mt-3 text-3xl font-bold text-ipc-rose">
                {projects.length}
              </p>
            </article>

            <article className="rounded-xl border border-ipc-border bg-ipc-raised p-5">
              <p className="text-sm text-ipc-muted">
                Active Projects
              </p>

              <p className="mt-3 text-3xl font-bold text-ipc-gold">
                {activeProjects}
              </p>
            </article>
          </div>

          {/* Search and Filter */}
          <section
            aria-labelledby="project-filter-title"
            className="mb-6 rounded-2xl border border-ipc-border bg-ipc-raised p-5"
          >
            <h2
              id="project-filter-title"
              className="mb-4 text-lg font-semibold"
            >
              Search & Filter Projects
            </h2>

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <label
                  htmlFor="project-search"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Search Projects
                </label>

                <input
                  id="project-search"
                  type="search"
                  placeholder="Search name or description..."
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text placeholder:text-ipc-muted focus-visible:outline-2 focus-visible:outline-ipc-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="project-status-filter"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Project Status
                </label>

                <select
                  id="project-status-filter"
                  value={statusFilter}
                  onChange={(event) => {
                    const value = event.target.value

                    if (value === 'all') {
                      setStatusFilter('all')
                      return
                    }

                    const selected = statusOptions.find(
                      (option) => option.value === value
                    )

                    if (selected) {
                      setStatusFilter(selected.value)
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
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-ipc-border pt-4">
              <p
                role="status"
                className="text-sm text-ipc-muted"
              >
                Showing {filteredProjects.length} of{' '}
                {projects.length} projects
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-ipc-border px-4 py-2 text-sm font-medium text-ipc-rose transition hover:bg-ipc-accent/10"
              >
                Clear Filters
              </button>
            </div>
          </section>

          {/* Demo Reset */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-ipc-muted">
              Changes are stored temporarily
              in your browser session.
            </p>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void resetProjects()}
              className="rounded-lg border border-ipc-gold px-4 py-2 text-sm font-semibold text-ipc-gold transition hover:bg-ipc-gold/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset Demo Projects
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

          {/* Filtered Project Results */}
          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-ipc-border bg-ipc-surface p-8 text-center">
              <h2 className="text-lg font-semibold">
                No Projects Found
              </h2>

              <p className="mt-3 text-sm text-ipc-muted">
                No projects match your search or
                selected status.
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
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  disabled={isSaving}
                  onStatusChange={(projectId, status) =>
                    void changeStatus(projectId, status)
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
