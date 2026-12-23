
import {
  BrowserRouter,
  Route,
  Routes,
} from 'react-router'

import AppShell from './components/layout/AppShell'
import OverviewPage from './pages/OverviewPage'
import ClientsPage from './pages/ClientsPage'
import ProjectsPage from './pages/ProjectsPage'
import TasksPage from './pages/TasksPage'
import ModulePreviewPage from './pages/ModulePreviewPage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route
            path="/"
            element={<OverviewPage />}
          />

          <Route
            path="/clients"
            element={<ClientsPage />}
          />

          <Route
            path="/projects"
            element={<ProjectsPage />}
          />

          <Route
            path="/tasks"
            element={<TasksPage />}
          />

          <Route
            path="/team"
            element={
              <ModulePreviewPage
                title="Team Management"
                description="Manage organization members and roles. This module is currently under development."
              />
            }
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}

export default App
