# TestSphere — Real-Time QA Automation Practice Platform

TestSphere is a production-style full-stack e-commerce platform built specifically for manual QA testers and Playwright TypeScript automation engineers. It simulates realistic enterprise environment management across **DEV**, **QA**, and **UAT** with isolated datasets, 34 deterministic intentional defects, a student-facing Defect Lifecycle Tracker, Swagger/OpenAPI documentation, and a hidden Instructor Bug Management Lab.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, JWT Authentication, Swagger UI / OpenAPI 3.0
- **Database:** Built-in SQLite (`node:sqlite`) for zero-config local execution + PostgreSQL (`pg`) / Supabase schemas (`dev`, `qa`, `uat`) for cloud hosting
- **Automation:** Playwright with TypeScript (`playwright-tests/`)

## Multi-Environment Local Ports

| Environment | Badge | Frontend URL | Backend API & Swagger | Database |
| :--- | :--- | :--- | :--- | :--- |
| **DEV** | Orange | `http://localhost:5173` | `http://localhost:4001/api/docs` | `backend/data/testsphere-dev.db` |
| **QA** | Blue | `http://localhost:5174` | `http://localhost:4002/api/docs` | `backend/data/testsphere-qa.db` |
| **UAT** | Green | `http://localhost:5175` | `http://localhost:4003/api/docs` | `backend/data/testsphere-uat.db` |

## Quick Start (Local)

```bash
# 1. Install all workspace dependencies
npm install

# 2. Seed all three environments (30 products, 5 categories, 10 customers, 15 orders, 5 coupons, 34 bugs)
npm run seed:all

# 3. Run DEV, QA, or UAT (or open separate terminals for each)
npm run dev:dev
npm run dev:qa
npm run dev:uat
```

## Predefined Test Accounts

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@testsphere.com` | `Customer@123` | Standard shopper (`customer2`..`customer10@testsphere.com` also exist) |
| **QA Tester** | `tester@testsphere.com` | `Tester@123` | Accesses store + Defect Tracker (`/defects`) |
| **Developer** | `developer@testsphere.com` | `Developer@123` | Accesses store + Defect Tracker (`/defects`) |
| **Admin** | `admin@testsphere.com` | `Admin@123` | Full Admin Panel (`/admin`; restricted delete in UAT) |
| **Instructor** | `instructor@testsphere.com` | `Instructor@123` | Hidden Bug Management Lab (`/instructor/bugs`) |

## Running Tests

```bash
# Backend REST API & Bug Injection Integration Tests
npm run test:api

# Full TypeScript & Vite Production Build
npm run build

# Playwright E2E + API Tests (start DEV/QA/UAT server first)
npx --workspace=playwright-tests playwright install
npm --workspace=playwright-tests run test:dev
```

## Documentation

- [Free-Tier Deployment & GitHub Setup Guide](docs/DEPLOYMENT_GUIDE.md)
- [Application User & Instructor Guide](docs/USER_GUIDE.md)
- [QA Test Scenarios & Playwright Guide](docs/TEST_SCENARIOS.md)

