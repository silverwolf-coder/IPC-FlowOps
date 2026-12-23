
import { useEffect, useState } from 'react'

import { appMode } from '../config/appMode'
import { healthSource } from '../data/healthSource'
import {
  dashboardDataSource,
  type DashboardSummary,
} from '../data/dashboardSource'

type HealthStatus =
  | 'checking'
  | 'online'
  | 'offline'
  | 'demo'

type DashboardState =
  | { status: 'loading' }
  | { status: 'success'; data: DashboardSummary }
  | { status: 'error' }

const healthLabels: Record<HealthStatus, string> = {
  checking: 'Checking...',
  online: 'Connected',
  offline: 'Disconnected',
  demo: 'Simulated',
}

function DemoDashboard() {
  const [state, setState] = useState<DashboardState>({
    status: 'loading',
  })

  useEffect(() => {
    const source = dashboardDataSource

    if (!source) return

    const controller = new AbortController()

    void source.getSummary(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'success',
            data,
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

  if (state.status === 'loading') {
    return (
      <p role="status" className="mt-8 text-ipc-muted">
        Loading dashboard statistics...
      </p>
    )
  }

  if (state.status === 'error') {
    return (
      <p role="alert" className="mt-8 text-red-400">
        Failed to load dashboard statistics.
      </p>
    )
  }

  const summary = state.data

  const statistics = [
    {
      label: 'Total Clients',
      value: summary.totalClients,
      detail: `${summary.activeClients} active clients`,
    },
    {
      label: 'Total Projects',
      value: summary.totalProjects,
      detail: `${summary.activeProjects} active projects`,
    },
    {
      label: 'Total Tasks',
      value: summary.totalTasks,
      detail: 'All assignments',
    },
    {
      label: 'Completed Tasks',
      value: summary.completedTasks,
      detail: 'Tasks finished',
    },
    {
      label: 'Remaining Tasks',
      value: summary.remainingTasks,
      detail: 'Not yet completed',
    },
    {
      label: 'Completion Rate',
      value: `${summary.completionRate}%`,
      detail: 'Overall task progress',
    },
  ]

  return (
    <section
      aria-labelledby="statistics-title"
      className="mt-8"
    >
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          OPERATIONAL INTELLIGENCE
        </p>

        <h2
          id="statistics-title"
          className="mt-2 text-2xl font-semibold"
        >
          Organization Statistics
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statistics.map((item) => (
          <article
            key={item.label}
            className="rounded-2xl border border-ipc-border bg-ipc-surface p-6"
          >
            <p className="text-sm text-ipc-muted">
              {item.label}
            </p>

            <p className="mt-4 text-3xl font-bold text-ipc-rose">
              {item.value}
            </p>

            <p className="mt-3 text-xs text-ipc-gold">
              {item.detail}
            </p>
          </article>
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-ipc-border bg-ipc-raised p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">
            Overall Task Completion
          </h3>

          <span className="font-bold text-ipc-rose">
            {summary.completionRate}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Overall task completion"
          aria-valuenow={summary.completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-5 h-3 overflow-hidden rounded-full bg-ipc-border"
        >
          <div
            className="h-full rounded-full bg-ipc-accent transition-all"
            style={{
              width: `${summary.completionRate}%`,
            }}
          />
        </div>

        <p className="mt-4 text-sm text-ipc-muted">
          {summary.completedTasks} of {summary.totalTasks}
          {' '}tasks completed
        </p>
      </section>
    </section>
  )
}

export default function OverviewPage() {
  const [healthStatus, setHealthStatus] =
    useState<HealthStatus>('checking')

  useEffect(() => {
    const controller = new AbortController()

    async function checkHealth() {
      try {
        const result = await healthSource.check(
          controller.signal
        )

        if (controller.signal.aborted) return

        const expectedService =
          appMode === 'demo'
            ? 'flowops-demo'
            : 'flowops-api'

        const isHealthy =
          result.status === 'ok' &&
          result.service === expectedService

        setHealthStatus(
          !isHealthy
            ? 'offline'
            : appMode === 'demo'
              ? 'demo'
              : 'online'
        )
      } catch {
        if (!controller.signal.aborted) {
          setHealthStatus('offline')
        }
      }
    }

    void checkHealth()

    return () => controller.abort()
  }, [])

  return (
    <section aria-labelledby="overview-title">
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          IPC // COMMAND CENTER
        </p>

        <h1
          id="overview-title"
          className="mt-3 text-3xl font-bold sm:text-4xl"
        >
          Operations Overview
        </h1>

        <p className="mt-3 text-ipc-muted">
          Interastral Peace Corporation
          operational management console.
        </p>

        <span className="mt-4 inline-flex rounded-full border border-ipc-border bg-ipc-raised px-4 py-2 text-xs font-semibold text-ipc-rose">
          {appMode === 'demo'
            ? 'DEMO MODE — SIMULATED DATA'
            : 'LOCAL API MODE'}
        </span>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6">
          <p className="text-sm text-ipc-muted">
            Frontend
          </p>

          <h2 className="mt-3 text-2xl font-bold text-ipc-rose">
            Ready
          </h2>
        </article>

        <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6">
          <p className="text-sm text-ipc-muted">
            Organization
          </p>

          <h2 className="mt-3 text-2xl font-bold text-ipc-gold">
            IPC
          </h2>
        </article>

        <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6">
          <p className="text-sm text-ipc-muted">
            {appMode === 'demo'
              ? 'Demo Data Source'
              : 'Laravel API'}
          </p>

          <h2
            aria-live="polite"
            className={`mt-3 text-2xl font-bold ${
              healthStatus === 'offline'
                ? 'text-red-400'
                : 'text-ipc-rose'
            }`}
          >
            {healthLabels[healthStatus]}
          </h2>
        </article>
      </div>

      {appMode === 'demo' ? (
        <DemoDashboard />
      ) : (
        <div className="mt-6 rounded-2xl border border-ipc-border bg-ipc-raised p-6">
          <h2 className="text-xl font-semibold">
            IPC Operations Workspace
          </h2>

          <p className="mt-3 text-sm text-ipc-muted">
            Laravel API mode is active.
            Business statistics endpoints are not
            implemented yet.
          </p>
        </div>
      )}

      <footer className="mt-8 text-xs text-ipc-muted">
        FlowOps — Unofficial fan-inspired
        portfolio project.
      </footer>
    </section>
  )
}
