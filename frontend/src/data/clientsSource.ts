
import { appMode } from '../config/appMode'
import type { Client } from '../types/operations'
import { demoClients } from './demo/seed'

export interface ClientsDataSource {
  list(signal: AbortSignal): Promise<Client[]>
}

const demoClientsSource: ClientsDataSource = {
  async list(signal) {
    if (signal.aborted) {
      throw new DOMException(
        'Request aborted',
        'AbortError'
      )
    }

    return demoClients.map((client) => ({
      ...client,
    }))
  },
}

export const clientsDataSource: ClientsDataSource | null =
  appMode === 'demo'
    ? demoClientsSource
    : null
