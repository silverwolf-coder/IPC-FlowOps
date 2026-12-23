
import { api } from '../lib/api'
import { appMode } from '../config/appMode'

export type HealthResponse = {
  status: string
  service: string
  message: string
}

interface HealthDataSource {
  check(signal: AbortSignal): Promise<HealthResponse>
}

// Real Laravel API
const apiHealthSource: HealthDataSource = {
  async check(signal) {
    const response = await api.get<HealthResponse>(
      '/health',
      { signal }
    )

    return response.data
  },
}

// Mock Demo Data
const demoHealthSource: HealthDataSource = {
  async check() {
    return {
      status: 'ok',
      service: 'flowops-demo',
      message: 'Simulated health status',
    }
  },
}

// Select source based on environment
export const healthSource: HealthDataSource =
  appMode === 'demo'
    ? demoHealthSource
    : apiHealthSource
