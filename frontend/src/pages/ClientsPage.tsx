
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

type StatusFilter = ClientStatus | 'all'

const statusLabels: Record<ClientStatus, string> = {
  active: 'Active',
  archived: 'Archived',
}

const statusStyles: Record<ClientStatus, string> = {
  active: 'bg-emerald-400/10 text-emerald-300',
  archived: 'bg-ipc-gold/10 text-ipc-gold',
}

type ClientCardProps = {
  client: Client
  disabled: boolean
  onStatusChange: (client: Client) => void
}

function ClientCard({
  client,
  disabled,
  onStatusChange,
}: ClientCardProps) {
  const isArchived = client.status === 'archived'

  return (
    <article className="rounded-2xl border border-ipc-border bg-ipc-surface p-6">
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

      <h2 className="mt-5 text-xl font-semibold">
        {client.name}
      </h2>

      <div className="mt-5 border-t border-ipc-border pt-4">
        <p className="text-xs text-ipc-muted">
          Business Sector
        </p>

        <p className="mt-2 text-sm font-medium text-ipc-rose">
          {client.sector}
        </p>
      </div>

      <div className="mt-6 border-t border-ipc-border pt-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onStatusChange(client)}
          aria-label={`${isArchived ? 'Restore' : 'Archive'} ${client.name}`}
          className={`w-full rounded-lg border px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isArchived
              ? 'border-ipc-accent bg-ipc-accent/20 text-ipc-rose hover:bg-ipc-accent/30'
              : 'border-ipc-gold text-ipc-gold hover:bg-ipc-gold/10'
          }`}
        >
          {isArchived ? 'Restore Client' : 'Archive Client'}
        </button>
      </div>
    </article>
  )
}

function DemoClientsPage() {
  const [state, setState] = useState<LoadState>({
    status: 'loading',
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [sectorFilter, setSectorFilter] = useState('all')
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('active')

  const [isSaving, setIsSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const source = clientsDataSource
    if (!source) return

    const controller = new AbortController()

    void source.list(controller.signal)
      .then((clients) => {
        if (!controller.signal.aborted) {
          setState({ status: 'success', clients })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' })
        }
      })

    return () => controller.abort()
  }, [])

  async function changeClientStatus(client: Client) {
    const source = clientsDataSource
    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const isArchived = client.status === 'archived'

      const clients = isArchived
        ? await source.restore(client.id)
        : await source.archive(client.id)

      setState({ status: 'success', clients })
      setHasError(false)

      setFeedback(
        isArchived
          ? 'Client restored successfully.'
          : 'Client archived successfully.'
      )
    } catch {
      setHasError(true)
      setFeedback('Failed to update client status.')
    } finally {
      setIsSaving(false)
    }
  }

  async function resetClients() {
    const source = clientsDataSource
    if (!source || isSaving) return

    setIsSaving(true)
    setFeedback('')

    try {
      const clients = await source.reset()

      setState({ status: 'success', clients })
      setHasError(false)
      setFeedback('Demo clients restored to initial data.')
    } catch {
      setHasError(true)
      setFeedback('Failed to reset demo clients.')
    } finally {
      setIsSaving(false)
    }
  }

  function clearFilters() {
    setSearchQuery('')
    setSectorFilter('all')
    setStatusFilter('active')
  }

  const clients =
    state.status === 'success' ? state.clients : []

  const activeCount = clients.filter(
    (client) => client.status === 'active'
  ).length

  const archivedCount = clients.filter(
    (client) => client.status === 'archived'
  ).length

  const availableSectors = [
    ...new Set(clients.map((client) => client.sector)),
  ].sort((a, b) => a.localeCompare(b))

  const normalizedSearch = searchQuery
    .trim()
    .toLowerCase()

  const filteredClients = clients.filter((client) => {
    const matchesSearch = client.name
      .toLowerCase()
      .includes(normalizedSearch)

    const matchesSector =
      sectorFilter === 'all' ||
      client.sector === sectorFilter

    const matchesStatus =
      statusFilter === 'all' ||
      client.status === statusFilter

    return matchesSearch && matchesSector && matchesStatus
  })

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
        <p role="alert" className="text-red-400">
          Failed to load demo clients.
        </p>
      )}

      {state.status === 'success' && (
        <>
          {/* Client Statistics */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {[
              {
                label: 'Total Clients',
                value: clients.length,
              },
              {
                label: 'Active Clients',
                value: activeCount,
              },
              {
                label: 'Archived Clients',
                value: archivedCount,
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-xl border border-ipc-border bg-ipc-raised p-5"
              >
                <p className="text-sm text-ipc-muted">
                  {item.label}
                </p>

                <p className="mt-3 text-3xl font-bold text-ipc-rose">
                  {item.value}
                </p>
              </article>
            ))}
          </div>

          {/* Search and Filters */}
          <section className="mb-6 rounded-2xl border border-ipc-border bg-ipc-raised p-5">
            <h2 className="mb-4 text-lg font-semibold">
              Search & Filter Clients
            </h2>

            <div className="grid gap-4 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="client-search"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Search Clients
                </label>

                <input
                  id="client-search"
                  type="search"
                  value={searchQuery}
                  placeholder="Search client name..."
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text focus-visible:outline-2 focus-visible:outline-ipc-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="sector-filter"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Business Sector
                </label>

                <select
                  id="sector-filter"
                  value={sectorFilter}
                  onChange={(event) =>
                    setSectorFilter(event.target.value)
                  }
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text"
                >
                  <option value="all">All Sectors</option>

                  {availableSectors.map((sector) => (
                    <option key={sector} value={sector}>
                      {sector}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="client-status-filter"
                  className="mb-2 block text-sm text-ipc-muted"
                >
                  Client Status
                </label>

                <select
                  id="client-status-filter"
                  value={statusFilter}
                  onChange={(event) => {
                    const value = event.target.value

                    if (
                      value === 'all' ||
                      value === 'active' ||
                      value === 'archived'
                    ) {
                      setStatusFilter(value)
                    }
                  }}
                  className="w-full rounded-lg border border-ipc-border bg-ipc-surface px-4 py-3 text-sm text-ipc-text"
                >
                  <option value="active">
                    Active Clients
                  </option>

                  <option value="archived">
                    Archived Clients
                  </option>

                  <option value="all">
                    All Clients
                  </option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-ipc-border pt-4">
              <p role="status" className="text-sm text-ipc-muted">
                Showing {filteredClients.length} of{' '}
                {clients.length} clients
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-ipc-border px-4 py-2 text-sm font-medium text-ipc-rose hover:bg-ipc-accent/10"
              >
                Clear Filters
              </button>
            </div>
          </section>

          {/* Reset Demo Data */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-ipc-muted">
              Archived clients remain in the demo data.
            </p>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => void resetClients()}
              className="rounded-lg border border-ipc-gold px-4 py-2 text-sm font-semibold text-ipc-gold hover:bg-ipc-gold/10 disabled:opacity-50"
            >
              Reset Demo Clients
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

          {/* Client Registry */}
          {filteredClients.length === 0 ? (
            <div className="rounded-xl border border-ipc-border bg-ipc-surface p-8 text-center">
              <h2 className="text-lg font-semibold">
                No Clients Found
              </h2>

              <p className="mt-3 text-sm text-ipc-muted">
                No clients match the selected filters.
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
              {filteredClients.map((client) => (
                <ClientCard
                  key={client.id}
                  client={client}
                  disabled={isSaving}
                  onStatusChange={(selected) =>
                    void changeClientStatus(selected)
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
