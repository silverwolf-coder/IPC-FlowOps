
import { appMode } from '../config/appMode'
import type { Client } from '../types/operations'

import {
  getDemoClients,
  archiveDemoClient,
  restoreDemoClient,
  resetDemoClients,
} from './demo/clientsStore'

export interface ClientsDataSource {
  list(signal: AbortSignal): Promise<Client[]>

  archive(clientId: string): Promise<Client[]>

  restore(clientId: string): Promise<Client[]>

  reset(): Promise<Client[]>
}

const demoClientsSource: ClientsDataSource = {
  async list(signal) {
    if (signal.aborted) {
      throw new DOMException(
        'Request aborted',
        'AbortError'
      )
    }

    return getDemoClients()
  },

  async archive(clientId) {
    return archiveDemoClient(clientId)
  },

  async restore(clientId) {
    return restoreDemoClient(clientId)
  },

  async reset() {
    return resetDemoClients()
  },
}

export const clientsDataSource:
  ClientsDataSource | null =
    appMode === 'demo'
      ? demoClientsSource
      : null
