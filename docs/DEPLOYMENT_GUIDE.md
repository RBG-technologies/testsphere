# TestSphere Free-Tier Hosting, GitHub & Multi-Environment Deployment Guide

This guide explains how to host **DEV**, **QA**, and **UAT** on **three independent live URLs** with **zero hosting cost**.

---

## 1. GitHub Repository Setup & CI/CD

1. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial TestSphere platform"
   git branch -M main
   git remote add origin https://github.com/<your-org>/testsphere.git
   git push -u origin main
   ```
2. Automated CI runs via `.github/workflows/ci.yml` on every push to `main`, `dev`, `qa`, or `uat`, running `npm run build` and `npm run test:api`.

---

## 2. Database Setup (Supabase Free Tier)

1. Create a free account at [Supabase](https://supabase.com) and create a project (Free tier gives 500 MB PostgreSQL storage).
2. Copy the PostgreSQL Connection String (URI) from **Project Settings -> Database -> Connection string**.
3. Run `supabase/schema.sql` in the **Supabase SQL Editor** (or let the backend auto-create schemas `dev`, `qa`, and `uat` on startup).
4. Seed each environment schema remotely from your local terminal:
   ```bash
   DATABASE_URL="postgresql://postgres:<PASS>@db.<REF>.supabase.co:5432/postgres" DB_SCHEMA=dev npm --workspace=backend run seed:dev
   DATABASE_URL="postgresql://postgres:<PASS>@db.<REF>.supabase.co:5432/postgres" DB_SCHEMA=qa npm --workspace=backend run seed:qa
   DATABASE_URL="postgresql://postgres:<PASS>@db.<REF>.supabase.co:5432/postgres" DB_SCHEMA=uat npm --workspace=backend run seed:uat
   ```
   All three environments share one free Supabase project while staying **logically isolated** in separate PostgreSQL schemas (`dev`, `qa`, `uat`).

---

## 3. Backend API Hosting (Render Free Tier)

`render.yaml` at the repo root defines three independent Render Web Services:
- `testsphere-api-dev` (`APP_ENV=DEV`, `DB_SCHEMA=dev`, `DEBUG_LOGGING=true`, `SESSION_TIMEOUT_MINUTES=60`)
- `testsphere-api-qa` (`APP_ENV=QA`, `DB_SCHEMA=qa`, `DEBUG_LOGGING=false`, `SESSION_TIMEOUT_MINUTES=30`)
- `testsphere-api-uat` (`APP_ENV=UAT`, `DB_SCHEMA=uat`, `DEBUG_LOGGING=false`, `SESSION_TIMEOUT_MINUTES=20`)

Steps:
1. Log in to [Render](https://render.com) -> **New -> Blueprint**, connect your GitHub repository, and select `render.yaml`.
2. Set `DATABASE_URL` (your Supabase URI) and `CORS_ORIGIN` (the matching Vercel/Netlify frontend URL) on each service.
3. Render automatically redeploys whenever you push changes to GitHub.

---

## 4. Frontend Hosting (Vercel or Netlify Free Tier — 3 Projects)

Create **3 separate projects** in Vercel (or Netlify) pointing to the **same GitHub repository** with Root Directory set to `frontend`:

| Deployment | Example URL | Environment Variables |
| :--- | :--- | :--- |
| **DEV** | `https://testsphere-dev.vercel.app` (or `https://dev.testsphere.example.com`) | `VITE_APP_ENV=DEV`, `VITE_API_URL=https://testsphere-api-dev.onrender.com/api` |
| **QA** | `https://testsphere-qa.vercel.app` (or `https://qa.testsphere.example.com`) | `VITE_APP_ENV=QA`, `VITE_API_URL=https://testsphere-api-qa.onrender.com/api` |
| **UAT** | `https://testsphere-uat.vercel.app` (or `https://uat.testsphere.example.com`) | `VITE_APP_ENV=UAT`, `VITE_API_URL=https://testsphere-api-uat.onrender.com/api` |

Both `frontend/vercel.json` and `frontend/netlify.toml` include SPA fallback rewrites so direct route refreshes (`/products/1`, `/orders`, `/instructor/bugs`) never 404.

### Configuring Custom Subdomains (Optional)
If you own `testsphere.example.com`:
1. In Vercel/Netlify project **Settings -> Domains**, add `dev.testsphere.example.com`, `qa.testsphere.example.com`, and `uat.testsphere.example.com`.
2. At your DNS provider (Cloudflare/Namecheap), create three `CNAME` records:
   - `dev` -> `cname.vercel-dns.com` (or Netlify target)
   - `qa` -> `cname.vercel-dns.com`
   - `uat` -> `cname.vercel-dns.com`
3. Update `CORS_ORIGIN` on each Render backend service to match its `https://...` frontend origin.

---

## 5. Free-Tier Limitations to Know

- **Backend Cold Starts / Sleep (Render Free Tier):** Free web services spin down after 15 minutes of inactivity and take ~30–50 seconds to wake on the first request. Warm up `/api/health` before running Playwright suites against hosted URLs.
- **Database Pause & Storage (Supabase Free Tier):** Free projects pause after 7 days of zero database traffic (unpause takes ~1 minute from dashboard) and are capped at 500 MB storage and 2 active projects per account.
- **Frontend Bandwidth & Build Minutes:**
  - **Vercel Hobby:** 100 GB/month bandwidth, non-commercial use, 6,000 build minutes/month.
  - **Netlify Starter:** 100 GB/month bandwidth, 300 build minutes/month.
- **Automated Deployment Behavior:** Pushing to `main` triggers all 3 deployments unless you configure Vercel/Netlify/Render branch filters (`dev` branch -> DEV, `qa` branch -> QA, `main` -> UAT).

