
import { useEffect, useState } from 'react'
import { appMode } from '../config/appMode'
import { clientsDataSource } from '../data/clientsSource'
import type {
  Client,
  ClientStatus,
} from '../types/operations'
import ModulePreviewPage from './ModulePreviewPage'

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; clients: Client[] }
  | { status: 'error' }

const statusLabels: Record<ClientStatus, string> = {
  active: 'Active',
  archived: 'Archived',
}

const statusStyles: Record<ClientStatus, string> = {
  active: 'bg-emerald-400/10 text-emerald-300',
  archived: 'bg-ipc-gold/10 text-ipc-gold',
}

function ClientCard({ client }: { client: Client }) {
  return (
    <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6 transition-colors hover:border-ipc-accent">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          {client.id.toUpperCase()}
        </p>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[client.status]}`}
        >
          {statusLabels[client.status]}
        </span>
      </div>

      <h2 className="mt-5 text-xl font-semibold text-ipc-text">
        {client.name}
      </h2>

      <div className="mt-6 border-t border-ipc-border pt-4">
        <p className="text-xs text-ipc-muted">
          Business Sector
        </p>

        <p className="mt-2 text-sm font-medium text-ipc-rose">
          {client.sector}
        </p>
      </div>
    </article>
  )
}

function DemoClientsPage() {
  const [state, setState] = useState<LoadState>({
    status: 'loading',
  })

  useEffect(() => {
    const source = clientsDataSource

    if (!source) return

    const controller = new AbortController()

    void source.list(controller.signal)
      .then((clients) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'success',
            clients,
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

  const clients =
    state.status === 'success' ? state.clients : []

  const activeCount = clients.filter(
    (client) => client.status === 'active'
  ).length

  const archivedCount = clients.filter(
    (client) => client.status === 'archived'
  ).length

  return (
    <section aria-labelledby="clients-title">
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-widest text-ipc-gold">
          IPC // CLIENT REGISTRY
        </p>

        <h1
          id="clients-title"
          className="mt-3 text-3xl font-bold sm:text-4xl"
        >
          Client Management
        </h1>

        <p className="mt-3 text-ipc-muted">
          Manage client records across IPC operations.
        </p>

        <span className="mt-4 inline-flex rounded-full border border-ipc-border bg-ipc-raised px-4 py-2 text-xs font-semibold text-ipc-rose">
          DEMO MODE — SIMULATED DATA
        </span>
      </header>

      {state.status === 'loading' && (
        <p role="status" className="text-ipc-muted">
          Loading demo clients...
        </p>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/30 bg-ipc-surface p-5 text-red-300"
        >
          Failed to load demo clients.
        </div>
      )}

      {state.status === 'success' && (
        <>
          {/* Client Statistics */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-ipc-border bg-ipc-raised p-5">
              <p className="text-sm text-ipc-muted">
                Total Clients
              </p>
              <p className="mt-3 text-3xl font-bold text-ipc-rose">
                {clients.length}
              </p>
            </div>

            <div className="rounded-xl border border-ipc-border bg-ipc-raised p-5">
              <p className="text-sm text-ipc-muted">
                Active Clients
              </p>
              <p className="mt-3 text-3xl font-bold text-emerald-300">
                {activeCount}
              </p>
            </div>

            <div className="rounded-xl border border-ipc-border bg-ipc-raised p-5">
              <p className="text-sm text-ipc-muted">
                Archived Clients
              </p>
              <p className="mt-3 text-3xl font-bold text-ipc-gold">
                {archivedCount}
              </p>
            </div>
          </div>

          {/* Client Registry */}
          {clients.length === 0 ? (
            <div className="rounded-xl border border-ipc-border bg-ipc-surface p-8 text-center text-ipc-muted">
              No demo clients available.
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {clients.map((client) => (
                <ClientCard
                  key={client.id}
                  client={client}
                />
              ))}
            </div>
          )}

          <p className="mt-6 text-xs text-ipc-muted">
            Portfolio preview — fictional client records.
            Editing and archiving will be available in
            future development steps.
          </p>
        </>
      )}
    </section>
  )
}

export default function ClientsPage() {
  if (appMode !== 'demo') {
    return (
      <ModulePreviewPage
        title="Client Management"
        description="The Laravel clients API is not implemented yet. Switch to Demo Mode to preview fictional IPC clients."
      />
    )
  }

  return <DemoClientsPage />
}
