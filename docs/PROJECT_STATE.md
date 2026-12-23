
# FlowOps — Project State

## Project Information

- Name: FlowOps — IPC Operations Console
- Type: Full-Stack Project & Client Management SaaS
- Purpose: Professional Full-Stack Developer Portfolio
- Theme: Kafka-inspired / IPC Corporate
- Status: In Development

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
- Laravel Eloquent ORM
- MySQL / MariaDB via XAMPP

### Development
- Git
- GitHub (planned remote)
- VS Code

### Deployment Plan
- Cloudflare Pages: Public Demo
- Separate PHP Hosting: Laravel Backend
- MySQL: Application Database

## Architecture

Monorepo structure:

- frontend/
- backend/
- docs/
- .github/

### Application Modes

API Mode:
- Connects React to Laravel
- Uses Axios
- Uses Vite proxy in local development
- MySQL stores persistent business data

Demo Mode:
- Uses fictional IPC dummy data
- Does not require a Laravel backend
- Uses separate frontend data sources
- Intended for Cloudflare Pages
- Business modules are currently read-only

## Current Progress

### Current Phase
FASE 1 — Project Foundation

### Current Step
STEP 25 — Git & Documentation Checkpoint

### Completed (User-Reported)

- Development environment setup
- Local Git repository initialized
- React + TypeScript + Vite setup
- Tailwind CSS v4 integration
- Kafka × IPC design tokens
- AppShell with sidebar and navbar
- Responsive navigation
- React Router setup
- Modular frontend pages
- Laravel 12 installation
- MySQL database connection
- Initial Laravel migrations
- REST API health endpoint
- Axios frontend integration
- API and Demo Mode separation
- IPC dummy data foundation
- Demo Projects listing
- Demo Clients listing
- Demo Tasks listing
- Demo Dashboard statistics

## Frontend Routes

- / — Operations Overview
- /clients — Client Management
- /projects — Project Management
- /tasks — Task Management
- /team — Placeholder
- * — Not Found

## API Endpoints

GET /api/health

Other business endpoints are not yet implemented.

## Database Changes

- Laravel default migrations executed
- MySQL database: flowops
- Custom business tables: Not yet created

## Demo Data

- Organizations: 1
- Clients: 3
- Projects: 3
- Tasks: 6
- Completed Tasks: 2
- Completion Rate: 33%

Statistics are calculated from the initial demo seed.

## Test Results

The user reported successful:
- Frontend build and lint
- Frontend routing
- Laravel HTTP 200 response
- MySQL database connection
- Laravel default migrations
- API health endpoint
- Axios and Vite proxy
- Demo and API Mode separation
- Demo modules and dashboard

These results have not been independently
verified from the repository.

## Pending Features

- Interactive demo CRUD
- Demo search and filters
- Demo Kanban board
- Demo data reset
- Backend business models and migrations
- Authentication with Sanctum
- Organization and membership management
- Role-based authorization
- Multi-tenant data isolation
- Business REST API endpoints
- Automated tests
- GitHub Actions CI/CD
- Cloudflare Pages deployment
- Professional README and screenshots

## Known Limitations

- Demo business modules are read-only.
- Business REST API endpoints do not exist yet.
- The backend is not deployed.
- The public demo is not deployed.
- Production security has not been verified.

## Git

- Branch: main
- Remote: Not yet confirmed
- Last commit: Run git log -1 --oneline

## Next Action

Complete Git checkpoint verification.

Next development step:
STEP 26 — Interactive Demo Foundation.
