export type AppMode = 'api' | 'demo'

const configuredMode = import.meta.env.VITE_DATA_SOURCE

if (
  configuredMode !== 'api' &&
  configuredMode !== 'demo'
) {
  throw new Error(
    'VITE_DATA_SOURCE must be "api" or "demo".'
  )
}

export const appMode: AppMode = configuredMode
