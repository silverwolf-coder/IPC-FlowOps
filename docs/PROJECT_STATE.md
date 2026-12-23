
# FlowOps — Project State

## Project Information

- Name: FlowOps — IPC Operations Console
- Type: Full-Stack Project & Client Management SaaS
- Purpose: Full-Stack Developer Portfolio
- Theme: Kafka-inspired IPC Corporate Workspace
- Status: In Development
- Repository Branch: main

This is an unofficial fan-inspired portfolio project.
Not affiliated with or endorsed by HoYoverse.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Axios

### Backend
- PHP 8.2
- Laravel 12
- REST API
- MySQL / MariaDB via XAMPP

### Development
- Git
- VS Code
- npm
- GitHub remote: Not yet confirmed

### Deployment Plan
- Cloudflare Pages: Independent public demo
- Separate PHP hosting: Laravel REST API
- MySQL: Persistent application database

## Repository Structure

- frontend/
- backend/
- docs/
- .github/

## Current Progress

- Phase: FASE 1 — Project Foundation
- Last completed step: STEP 33
- Current checkpoint: STEP 34
- Next planned step: STEP 35

### Checkpoint #1 — STEP 25

Completed foundations:
- Git repository initialized
- React + TypeScript + Vite
- Tailwind CSS v4 and IPC design tokens
- AppShell and responsive navigation
- React Router and modular pages
- Laravel 12 backend
- MySQL connection and default migrations
- GET /api/health
- Axios and Vite development proxy
- Separate API and Demo modes
- IPC dummy data foundation
- Clients, Projects, and Tasks pages
- Demo dashboard statistics

First Git commit was confirmed by the user.

### Checkpoint #2 — STEP 26–33

Completed interactive features:

#### Projects
- Interactive project status updates
- Browser-session persistence
- Reset Demo Projects
- Search by name or description
- Filter by project status
- Combined search and filtering
- Empty state and Clear Filters

#### Tasks
- Interactive task status updates
- Browser-session persistence
- Reset Demo Tasks
- Search by task title
- Filter by status
- Filter by priority
- Combined search and filtering
- Empty state and Clear Filters

#### Clients
- Search by client name
- Filter by business sector
- Archive Client
- Restore Client
- Filter Active / Archived / All
- Browser-session persistence
- Reset Demo Clients
- Existing project associations are preserved

#### Dashboard
- Reads current Clients Store state
- Reads current Projects Store state
- Reads current Tasks Store state
- Shows active clients and projects
- Shows total, completed, and remaining tasks
- Calculates task completion rate
- Reflects changes when Overview is revisited

## Frontend Routes

- / — Operations Overview
- /clients — Client Management
- /projects — Project Management
- /tasks — Task Management
- /team — Placeholder
- * — Not Found

## Application Modes

### Demo Mode

Environment:
VITE_DATA_SOURCE=demo

Characteristics:
- Runs independently of Laravel
- Uses fictional IPC data
- Uses dedicated data sources
- Simulates business operations in browser
- Uses sessionStorage for status changes
- Provides in-memory fallback
- Does not write to MySQL
- Does not call Laravel business endpoints

Important limitation:
sessionStorage is temporary and is not
a production database.

Dashboard statistics are refreshed when
Overview loads, not through a real-time
cross-tab synchronization system.

### API Mode

Environment:
VITE_DATA_SOURCE=api

Characteristics:
- React connects to Laravel via Axios
- Uses /api health endpoint locally
- Business API endpoints are pending
- Business module placeholders are shown
- Demo business data is not exposed as
  real API data

## Demo Data

Initial fictional IPC seed:

- Organizations: 1
- Clients: 3
- Projects: 3
- Tasks: 6
- Completed Tasks: 2
- Completion Rate: 33%

Interactive changes can alter the displayed
statistics during the current browser session.

## Data Architecture

### Seed Data
frontend/src/data/demo/seed.ts

### Interactive Stores
frontend/src/data/demo/clientsStore.ts
frontend/src/data/demo/projectsStore.ts
frontend/src/data/demo/tasksStore.ts

### Data Sources
frontend/src/data/clientsSource.ts
frontend/src/data/projectsSource.ts
frontend/src/data/tasksSource.ts
frontend/src/data/dashboardSource.ts

### Data Source Principle

React pages consume data source interfaces.

Demo stores handle simulated persistence.

Backend API implementations will be added
separately without mixing dummy records
into the real application.

## Backend Status

Available:
- Laravel 12 application
- Database connection
- Default Laravel migrations
- GET /api/health

Not yet available:
- Business database models and tables
- Client REST API
- Project REST API
- Task REST API
- Authentication with Sanctum
- Organization membership API
- Role-based authorization policies
- Multi-tenant isolation enforcement

## Client Record Policy

For the planned MVP:
- Archive and Restore are supported
- Permanent client deletion is excluded
- Archived clients are hidden from
  active listings by default
- Existing project history is preserved
- Archiving does not automatically revoke
  existing explicit client-user shares

Production authorization will restrict
Archive and Restore to Owner/Admin.

Permanent deletion and personal-data
retention policy still require review.

The full SRS and milestone M0 are not
considered approved solely by this state file.

## Quality Checks

User-reported successful verification
through STEP 33:

- npm run build
- npm run lint
- Interactive Project status updates
- Interactive Task status updates
- Client Archive and Restore
- Browser refresh persistence
- Demo data reset functions
- Search and filtering
- Dashboard synchronization
- API and Demo Mode isolation

These checks are user-reported and have
not been independently run against
the local repository.

## Known Limitations

- Demo status changes are temporary
- No complete Create / Update / Delete UI
- No Kanban board yet
- No production authentication
- No backend business API
- No real multi-tenancy enforcement yet
- No automated application test suite yet
- No public deployment yet

## Next Development Priorities

1. Task Kanban Board foundation
2. Demo CRUD operations
3. Automated frontend tests
4. Laravel business schema and API
5. Sanctum authentication
6. Role authorization and tenant isolation
7. GitHub CI/CD
8. Cloudflare Pages demo deployment

## Git Checkpoints

- STEP 25: Initial foundation checkpoint
- STEP 34: Interactive Demo checkpoint

Checkpoint #2 commit target:
chore: checkpoint interactive IPC demo modules

Verify actual commit history using:
git log --oneline

## Working Agreement

- Implement one development step at a time
- Verify each step before proceeding
- Keep Demo Mode independent from Laravel
- Enforce authorization in Laravel, not only React
- Keep this file updated after major milestones

## Next Action

Complete STEP 34 Git checkpoint.

After successful verification:
Proceed to STEP 35 — Task Kanban Board Foundation.
