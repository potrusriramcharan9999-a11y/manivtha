# School & College Transport Contract Management System

Company: Manivtha Tours & Travels, Hyderabad

This is a full-stack internship prototype for managing long-term school and college transport contracts, routes, billing cycles, renewal dates, payments, expiry alerts, and analytics.

## Tech Stack

- Frontend: React, HTML, CSS, JavaScript, Recharts
- Backend: Node.js, Express
- Database: Supabase PostgreSQL
- API client: Supabase JavaScript SDK

## Project Structure

```text
frontend/              React website
backend/               Express API server
backend/migrations/    Supabase PostgreSQL schema and seed data
docs/                  Project documentation
tests/                 Manual test tracker
```

## Supabase Setup

1. Create a Supabase project.
2. Open Supabase SQL Editor.
3. Run `backend/migrations/001_schema.sql`.
4. Run `backend/migrations/002_seed.sql` for demo records.
5. Copy your Project URL and service role key.
6. Create `backend/.env` from `backend/.env.example`.

## Run Locally

Backend:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Default URLs:

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:5000/health`

## Demo Login

The React app includes a staff/admin login screen for internship presentation.

- Admin login: `admin` / `admin123`
- Staff login: `staff` / `staff123`

Admin can archive or restore contracts. Staff can view records, enter contracts, update billing, and review reports.

## Core Features

- Staff/Admin login screen
- Creative operations dashboard for Manivtha Tours & Travels
- Contract entry form with validation
- Live dashboard with search, filters, sorting, pagination, and status badges
- Edit contract and update status
- Payment and billing tracker
- Expiry tracking and alert trigger engine
- Reports and analytics dashboard with charts
- Supabase PostgreSQL schema with relationships
- Export-friendly API responses

## Important API Routes

- `GET /health`
- `POST /api/school_college_transport_contract_m`
- `GET /api/school_college_transport_contract_m`
- `GET /api/school_college_transport_contract_m/:id`
- `PUT /api/school_college_transport_contract_m/:id`
- `PATCH /api/school_college_transport_contract_m/:id/status`
- `GET /api/alerts`
- `GET /api/reports/summary`
- `GET /api/payments`
- `POST /api/payments`
- `PATCH /api/payments/:id/status`
