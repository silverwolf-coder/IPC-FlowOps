
import { demoClients } from './seed'
import type {
  Client,
  ClientStatus,
} from '../../types/operations'

const STORAGE_KEY = 'flowops:demo:clients:v1'

type ClientOverrides = Record<string, ClientStatus>

let memoryOverrides: ClientOverrides | null = null

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.sessionStorage
  } catch {
    return null
  }
}

function isClientOverrides(
  value: unknown
): value is ClientOverrides {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false
  }

  return Object.entries(value).every(
    ([id, status]) =>
      demoClients.some((client) => client.id === id) &&
      (status === 'active' || status === 'archived')
  )
}

function readOverrides(): ClientOverrides {
  if (memoryOverrides !== null) {
    return { ...memoryOverrides }
  }

  const storage = getStorage()

  try {
    const raw = storage?.getItem(STORAGE_KEY)

    if (raw) {
      const parsed: unknown = JSON.parse(raw)

      if (isClientOverrides(parsed)) {
        memoryOverrides = { ...parsed }
        return { ...memoryOverrides }
      }

      storage?.removeItem(STORAGE_KEY)
    }
  } catch {
    // Fall back to initial demo data.
  }

  memoryOverrides = {}
  return {}
}

function saveOverrides(
  overrides: ClientOverrides
): void {
  memoryOverrides = { ...overrides }

  try {
    getStorage()?.setItem(
      STORAGE_KEY,
      JSON.stringify(memoryOverrides)
    )
  } catch {
    // Keep changes in memory if storage is unavailable.
  }
}

export function getDemoClients(): Client[] {
  const overrides = readOverrides()

  return demoClients.map((client): Client => ({
    ...client,
    status: overrides[client.id] ?? client.status,
  }))
}

function updateClientStatus(
  clientId: string,
  status: ClientStatus
): Client[] {
  const exists = demoClients.some(
    (client) => client.id === clientId
  )

  if (!exists) {
    throw new Error('Client not found.')
  }

  const overrides = readOverrides()
  overrides[clientId] = status

  saveOverrides(overrides)

  return getDemoClients()
}

export function archiveDemoClient(
  clientId: string
): Client[] {
  return updateClientStatus(clientId, 'archived')
}

export function restoreDemoClient(
  clientId: string
): Client[] {
  return updateClientStatus(clientId, 'active')
}

export function resetDemoClients(): Client[] {
  memoryOverrides = {}

  try {
    getStorage()?.removeItem(STORAGE_KEY)
  } catch {
    // In-memory state is still reset.
  }

  return getDemoClients()
}
