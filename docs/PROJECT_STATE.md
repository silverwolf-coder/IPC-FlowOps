# FlowOps --- Project State

**Updated:** 2026-12-23\
**Status:** In Development\
**Current phase:** FASE 1 --- Project Foundation\
**Last completed step:** STEP 39 --- Delete Task integration\
**Next action:** Review Git status and prepare the GitHub checkpoint.

------------------------------------------------------------------------

## 1. Project Information

-   **Name:** FlowOps --- IPC Operations Console
-   **Type:** Full-Stack Project & Client Management SaaS
-   **Purpose:** Flagship full-stack developer portfolio
-   **Theme:** Kafka-inspired IPC Corporate Workspace
-   **Branch:** `main` (last user-confirmed)
-   **Planned GitHub repository:**
    `https://github.com/silverwolf-coder/IPC-FlowOps`
-   **GitHub push:** Not yet confirmed. The user plans to push after
    STEP 39.
-   Unofficial fan-inspired portfolio project; not affiliated with or
    endorsed by HoYoverse.

## 2. Technology Stack

### Frontend

-   React
-   TypeScript
-   Vite
-   Tailwind CSS v4
-   React Router
-   Axios

### Backend

-   PHP 8.2
-   Laravel 12
-   REST API
-   MySQL / MariaDB via XAMPP

### Development and deployment

-   Git, VS Code, npm
-   Planned frontend demo: Cloudflare Pages
-   Planned Laravel REST API: separate PHP hosting
-   Planned persistent database: MySQL

## 3. Repository Structure

Expected high-level structure:

``` text
flowops/
├── frontend/
├── backend/
├── docs/
├── .github/
├── README.md
└── .gitignore
```

Check the actual repository before making structural changes.

## 4. Current Progress

-   **Phase:** FASE 1 --- Project Foundation
-   **Last completed step:** STEP 39
-   **Next action:** Update this file in the repository, inspect Git
    changes, then prepare the GitHub checkpoint.
-   **GitHub target:** `silverwolf-coder/IPC-FlowOps`
-   **Current Git status:** Not checked after STEP 39. Do not assume the
    working tree is clean or that recent changes are committed.

### Checkpoint #1 --- STEP 25

User-confirmed foundation: - Git repository initialized - React +
TypeScript + Vite frontend - Tailwind CSS v4 and IPC design tokens -
AppShell and responsive navigation - React Router and modular pages -
Laravel 12 backend - MySQL connection and default migrations -
`GET /api/health` - Axios and Vite development proxy - Separate Demo and
API modes - IPC demo data foundation - Clients, Projects, and Tasks
pages - Demo dashboard statistics

The first Git commit was confirmed by the user.

### Checkpoint #2 --- STEP 26--34

User-confirmed interactive features:

**Projects** - Interactive project status updates - Browser-session
persistence - Reset Demo Projects - Search by name or description -
Status filter, combined search/filter, empty state, and Clear Filters

**Tasks** - Interactive task status updates - Browser-session
persistence - Reset Demo Tasks - Search by task title - Status and
priority filters - Combined search/filter, empty state, and Clear
Filters

**Clients** - Search by client name - Sector filter - Archive and
Restore - Active / Archived / All filter - Browser-session persistence -
Reset Demo Clients - Existing project associations preserved

**Dashboard** - Reads Clients, Projects, and Tasks Store state - Shows
active clients and projects - Shows total, completed, and remaining
tasks - Calculates task completion rate - Reflects changes when Overview
is revisited

The user confirmed the STEP 34 Git checkpoint: second commit succeeded,
branch `main` active, and working tree clean at that checkpoint. This
does not establish Git status after STEP 35--39.

### Checkpoint #3 --- STEP 35--39

**STEP 35 --- Task Kanban foundation** - Kanban board added to Task
Management. - List View and Kanban View are both available. - The board
contains all four statuses: To Do, In Progress, Review, and Done.

**STEP 36 --- Kanban interactions and responsive behavior**

User-confirmed: - Desktop drag-and-drop between columns works. - Status
dropdown works as an alternative to drag-and-drop. - Changes persist
after browser refresh in Demo Mode. - List View and Dashboard
synchronize with task changes. - API Mode remains isolated from
fictional Demo Mode data. - `npm run build` and `npm run lint` succeeded
at this checkpoint.

Responsive requirements to preserve: - Desktop: four-column board and
drag-and-drop. - Mobile: one horizontally navigable board containing all
four statuses; users swipe horizontally. - Mobile status selector
remains available as a touch-friendly alternative to drag-and-drop. -
Preserve both desktop and mobile workflows during future changes.

**STEP 37 --- Create Task** - User explicitly confirmed STEP 37 as
complete. - Do not reopen or reimplement Create Task as a new feature
unless a specific defect is reported.

**STEP 38 --- Task create/edit workflow** - Create and Edit forms are
integrated into the Task Management workflow. - Create/Edit interactions
use popup/modal presentation. - The implementation uses the existing
task data-source/store architecture. - Avoid duplicating types,
functions, or persistence logic already present in `tasksStore`. - The
user prefers complete, copy-paste-ready file replacements when needed,
rather than partial snippets that conflict with existing code. - Exact
individual STEP 38 acceptance-test results were not separately itemized
in the available conversation record.

**STEP 39 --- Delete Task** - Delete action is available in List View
and Kanban task cards. - Both views use the shared `DeleteTaskModal`
confirmation component. - Cancel and confirm actions are wired through
`TasksPage`. - Successful deletion updates task data and derived
statistics through the existing task data source/store. -
`TaskKanbanBoard` receives the `onDelete` callback from `TasksPage`. -
The user confirmed the Delete flow works after browser verification.

Important issue found and corrected: -
`frontend/src/components/tasks/DeleteTaskModal.tsx` accidentally
contained `TaskKanbanBoard` code. - It was replaced with the proper
`DeleteTaskModal` component with props `taskTitle`, `disabled`,
`onConfirm`, and `onCancel`. - The user confirmed the app runs after
this correction. - Do not recreate this component or replace its
contents with Kanban code.

## 5. Frontend Routes

-   `/` --- Operations Overview
-   `/clients` --- Client Management
-   `/projects` --- Project Management
-   `/tasks` --- Task Management
-   `/team` --- Placeholder
-   `*` --- Not Found

## 6. Application Modes

### Demo Mode

``` env
VITE_DATA_SOURCE=demo
```

-   Runs independently of Laravel business endpoints.
-   Uses fictional IPC data and dedicated data sources/stores.
-   Simulates business operations in the browser.
-   Uses browser session storage for simulated persistence, with an
    in-memory fallback.
-   Does not write business data to MySQL.
-   Does not call Laravel business endpoints.
-   Demo Mode is not production database persistence.
-   Dashboard statistics refresh when Overview loads/revisits; this is
    not real-time cross-tab synchronization.

### API Mode

``` env
VITE_DATA_SOURCE=api
```

-   React connects to Laravel through Axios.
-   Local `/api/health` endpoint is available.
-   Business API endpoints remain pending.
-   Business module placeholders are shown.
-   Fictional Demo Mode data is not presented as real API data.

## 7. Demo Data

Initial fictional IPC seed: - Organizations: 1 - Clients: 3 - Projects:
3 - Tasks: 6 - Completed Tasks: 2 - Completion Rate: 33%

Interactive changes can alter displayed statistics. Reset actions
restore seed data according to each module's store implementation.

## 8. Data Architecture

**Seed** - `frontend/src/data/demo/seed.ts`

**Interactive stores** - `frontend/src/data/demo/clientsStore.ts` -
`frontend/src/data/demo/projectsStore.ts` -
`frontend/src/data/demo/tasksStore.ts`

**Data sources** - `frontend/src/data/clientsSource.ts` -
`frontend/src/data/projectsSource.ts` -
`frontend/src/data/tasksSource.ts` -
`frontend/src/data/dashboardSource.ts`

Principles: - React pages consume data-source interfaces. - Demo stores
handle simulated persistence. - Backend API implementations remain
separate from fictional demo records. - Inspect existing store code
before adding logic; avoid duplicating existing functions and types.

## 9. Important Task Files

-   `frontend/src/pages/TasksPage.tsx`
-   `frontend/src/components/tasks/TaskKanbanBoard.tsx`
-   `frontend/src/components/tasks/TaskModal.tsx`
-   `frontend/src/components/tasks/CreateTaskForm.tsx`
-   `frontend/src/components/tasks/EditTaskForm.tsx`
-   `frontend/src/components/tasks/DeleteTaskModal.tsx`
-   `frontend/src/data/tasksSource.ts`
-   `frontend/src/data/demo/tasksStore.ts`

When modifying these files: - Inspect the current local file first. -
Prefer one focused change per step. - If a full-file replacement is
necessary, match current imports, props, types, and store APIs. -
Preserve responsive Kanban behavior and desktop drag-and-drop. - Reuse
the existing Delete modal; do not create a duplicate.

## 10. Backend Status

Available: - Laravel 12 application - Database connection - Default
Laravel migrations - `GET /api/health`

Not yet implemented/confirmed: - Business database models and tables -
Client, Project, and Task REST APIs - Sanctum authentication -
Organization membership API - Role-based authorization policies -
Multi-tenant isolation enforcement

## 11. Client Record Policy

For the planned MVP: - Archive and Restore are supported. - Permanent
client deletion is excluded. - Archived clients are hidden from active
listings by default. - Existing project history is preserved. -
Archiving does not automatically revoke explicit client-user project
shares. - Production authorization will restrict Archive and Restore to
Owner/Admin. - Permanent deletion and personal-data retention/erasure
policy require review before production use.

## 12. Quality Checks and Verification

User-reported successful checks across completed steps: -
`npm run build` - `npm run lint` - Project and Task status updates -
Client Archive and Restore - Browser refresh persistence for demo
changes - Demo reset functions - Search and filtering - Dashboard
synchronization - API Mode / Demo Mode isolation - Kanban desktop
drag-and-drop - Kanban status selector - Kanban/List/Dashboard
synchronization - Create Task completion - Create/Edit popup workflow -
Delete flow in List View and Kanban View

Verification qualification: - These are user-reported results, not
independently executed against the local repository in this chat. - The
user confirmed the app runs after the `DeleteTaskModal.tsx` correction
and subsequently confirmed the Delete flow works. - Record a fresh final
`npm run build` and `npm run lint` after the last Delete modal
correction only if the user confirms those exact commands succeeded. -
No automated frontend/backend test suite has been confirmed.

## 13. Known Limitations / Pending Work

-   Demo Mode is not backed by production database persistence.
-   Laravel business APIs are not implemented.
-   Production authentication and authorization are not implemented.
-   Real multi-tenant isolation is not implemented.
-   Automated frontend/backend test suites are not confirmed.
-   Production deployment is not complete.
-   Run responsive Kanban and task CRUD regression checks after future
    UI changes.
-   Git status, latest commit, and GitHub remote/push status must be
    checked before claiming STEP 39 work is committed or published.

## 14. Git Checkpoints

-   STEP 25: Initial foundation checkpoint --- first commit confirmed by
    user.
-   STEP 34: Interactive Demo checkpoint --- second commit confirmed by
    user; branch `main` and clean working tree at that time.
-   STEP 35--39: Implemented after STEP 34; latest commit and
    working-tree state have not yet been verified.

Planned GitHub destination: - Repository: `IPC-FlowOps` - Account:
`silverwolf-coder` - URL:
`https://github.com/silverwolf-coder/IPC-FlowOps`

Before pushing: 1. Run `git status`. 2. Inspect `git diff` and
`git diff --staged`. 3. Check `git log --oneline -5`. 4. Check
`git remote -v`. 5. Confirm `.env` files, credentials, tokens, local
databases, and other secrets are excluded. 6. Commit the verified STEP
35--39 changes. 7. Push to the intended `main` branch only after
confirming the remote URL.

Do not claim the repository has been pushed until the user confirms the
push succeeded or the remote state is directly verified.

## 15. Working Agreement

-   Work one small step at a time.
-   Give exact file paths.
-   Provide complete copy-paste-ready code for the file being changed
    when code is required.
-   Inspect existing code before suggesting replacements.
-   Do not duplicate logic already present in stores or data sources.
-   Verify each step before proceeding.
-   Keep Demo Mode independent from Laravel business APIs.
-   Enforce authorization in Laravel, not only React.
-   Do not claim a feature, test, commit, or deployment is complete
    without confirmation.
-   When the conversation approaches its context limit, prepare a
    detailed handoff based on this file and verified progress.

## 16. Next Action

**Next step: GitHub checkpoint preparation.**

Open a terminal at the FlowOps repository root and run:

``` powershell
git status
```

Review the result before staging or committing anything. Then inspect
the diff, verify secret-file exclusions, confirm the remote URL, and
proceed with the Git checkpoint for STEP 35--39.

Do not start unrelated feature development before the Git checkpoint is
reviewed.
