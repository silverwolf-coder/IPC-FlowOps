import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

type AppShellProps = {
  children: ReactNode
}

const navigationItems = [
  { label: 'Overview', path: '/' },
  { label: 'Clients', path: '/clients' },
  { label: 'Projects', path: '/projects' },
  { label: 'Tasks', path: '/tasks' },
  { label: 'Team', path: '/team' },
]

function SidebarNavigation() {
  return (
    <nav aria-label="Main navigation">
      <ul className="space-y-2">
        {navigationItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ipc-rose ${
                  isActive
                    ? 'bg-ipc-accent/20 font-semibold text-ipc-rose'
                    : 'text-ipc-muted hover:bg-ipc-raised hover:text-ipc-text'
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default function AppShell({
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-ipc-void text-ipc-text lg:flex">

      {/* Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ipc-accent focus:p-3"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-ipc-border bg-ipc-surface p-6 lg:flex lg:flex-col">
        <div className="mb-12">
          <p className="text-xl font-bold">
            Flow<span className="text-ipc-rose">Ops</span>
          </p>

          <p className="mt-2 text-xs tracking-widest text-ipc-gold">
            IPC OPERATIONS
          </p>
        </div>

        <SidebarNavigation />

        <div className="mt-auto border-t border-ipc-border pt-6 text-xs text-ipc-muted">
          Unofficial fan-inspired concept
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-w-0 flex-1">

        {/* Top Navigation */}
        <header className="border-b border-ipc-border bg-ipc-surface/50 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest text-ipc-gold">
                INTERASTRAL PEACE CORPORATION
              </p>

              <p className="mt-1 text-sm text-ipc-muted">
                Operations Management Console
              </p>
            </div>

            <span className="rounded-full border border-ipc-border bg-ipc-raised px-4 py-2 text-xs text-ipc-rose">
              LOCAL PREVIEW
            </span>
          </div>

          {/* Mobile Navigation */}
          <details className="mt-5 border-t border-ipc-border pt-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-ipc-rose">
              Open Navigation
            </summary>

            <div className="mt-4">
              <SidebarNavigation />
            </div>
          </details>
        </header>

        {/* Dynamic Page Content */}
        <main
          id="main-content"
          className="mx-auto max-w-7xl p-6 lg:p-10"
        >
          {children}
        </main>
      </div>
    </div>
  )
}