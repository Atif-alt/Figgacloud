# ApplyTrack – Smart Job Application Tracker

ApplyTrack is a full-stack job application tracker that helps you organize your entire job
search in one place — from wishlist to offer. It features secure authentication, full CRUD
management of applications, a rich dashboard, and interactive analytics that show how your
search is progressing.

Live features are backed by a hosted Postgres database (Supabase) with row-level security,
so every user only ever sees and manages their own applications.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Main Features](#main-features)
3. [Technologies Used](#technologies-used)
4. [Application Architecture](#application-architecture)
5. [Project Folder Structure](#project-folder-structure)
6. [Prerequisites](#prerequisites)
7. [Installation Instructions](#installation-instructions)
8. [Running the App](#running-the-app)
9. [Database Setup](#database-setup)
10. [Environment Variables](#environment-variables)
11. [API Endpoint Documentation](#api-endpoint-documentation)
12. [Screenshots](#screenshots)
13. [Testing](#testing)
14. [Code0 Usage Documentation](#code0-usage-documentation)
15. [Known Limitations](#known-limitations)
16. [Future Improvements](#future-improvements)

---

## Project Overview

Job seekers juggle dozens of applications across spreadsheets, notes and browser tabs.
ApplyTrack centralizes that workflow: record every application, move it through six clear
statuses (Wishlist → Applied → Assessment → Interview → Offer / Rejected), and watch your
progress on a live dashboard with conversion analytics.

---

## Main Features

### Authentication
- Email/password registration and login with proper validation
- Sessions managed with JWTs issued by Supabase Auth
- Passwords are stored as salted hashes (bcrypt inside Supabase Auth's GoTrue service)
- Protected routes: unauthenticated visitors are redirected to the sign-in page
- Friendly, specific error messages (wrong password, existing account, weak password, etc.)
- Logout from the sidebar

### Dashboard
- Summary cards: total applications, applied, interviews, offers, rejected
- Application success rate (offers vs. decided outcomes) with a progress ring
- Recent applications list
- Monthly application bar chart (last 6 months)
- Pipeline breakdown by status

### Job Management
- Add, view, edit and delete job applications
- Search by company or job title
- Filter by application status
- Sort by application date (newest/oldest) or company name (A–Z)
- Each record stores: company, job title, job description, location, job type,
  application date, status, job posting URL, salary range and notes

### Application Statuses
`Wishlist`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected` — each rendered as a
visually distinct color-coded badge.

### Analytics
- Applications by status (donut chart)
- Monthly application and interview-stage trends (line chart, 12 months)
- Interview conversion funnel (applications → interviews → offers)
- Conversion rate summary cards

### Profile
- View account details (name, email, member-since date)
- Update name and email
- Change password (requires the current password; re-verifies credentials before updating)

### UX
- Modern SaaS dashboard design with sidebar navigation
- Fully responsive: mobile, tablet and desktop
- Loading indicators, empty states, error states, success/error toast notifications
- Confirmation dialog before deleting any record
- Accessible forms (labels, required markers, error text, ARIA labels on icon buttons)

---

## Technologies Used

| Layer      | Technology                                        |
|------------|---------------------------------------------------|
| Frontend   | React 18, Vite, TypeScript, Tailwind CSS          |
| Routing    | React Router v6                                   |
| Charts     | Recharts                                          |
| Icons      | Lucide React                                      |
| Backend    | Supabase (hosted Postgres + Auth/GoTrue + Data API with row-level security) |
| Auth       | JWT sessions, bcrypt password hashing (GoTrue)    |

> **Note on the stack:** This project was built inside the Bolt.new environment, which
> provides a managed Supabase backend (Postgres + Auth) instead of a self-hosted
> Node/Express server and MongoDB Atlas. The architectural responsibilities of the MERN
> stack are preserved: the data API layer (Supabase client + row-level-security policies)
> plays the role of the Express controllers/routes, Supabase Auth plays the role of the
> JWT + bcrypt auth middleware, and Postgres replaces MongoDB. All business logic and data
> isolation live server-side in database policies rather than Express middleware.

---

## Application Architecture

```
┌──────────────────────────────────────────────────────────┐
│  React SPA (Vite)                                        │
│                                                          │
│  Pages ──► Components ──► UI primitives                  │
│    │                                                     │
│    ├─ AuthContext (session, profile, sign in/out/up)     │
│    ├─ ToastContext (global notifications)                │
│    └─ supabase client (singleton)                        │
└─────────────┬────────────────────────────────────────────┘
              │ HTTPS + JWT (Authorization header)
              ▼
┌──────────────────────────────────────────────────────────┐
│  Supabase Data API (REST over Postgres)                  │
│  • Every request runs as anon or authenticated role      │
│  • Row Level Security: auth.uid() = user_id / id         │
│  • GoTrue auth: bcrypt password verification, JWT issue  │
└─────────────┬────────────────────────────────────────────┘
              ▼
┌──────────────────────────────────────────────────────────┐
│  Postgres                                                │
│  profiles (1:1 with auth.users, trigger-created)         │
│  jobs    (owner-scoped rows, indexed on user_id+status)  │
└──────────────────────────────────────────────────────────┘
```

**Data isolation:** every `jobs` row carries a `user_id` that defaults to the signed-in
user (`auth.uid()`). Four row-level-security policies (SELECT / INSERT / UPDATE / DELETE)
restrict all access to `auth.uid() = user_id`, so it is impossible — even with direct API
calls — to read or modify another user's applications.

---

## Project Folder Structure

```
applytrack-mern/
├── index.html                     # App shell
├── package.json
├── vite.config.ts                 # Vite + @ alias
├── tailwind.config.js             # Theme tokens (Inter font)
├── .env.example                   # Placeholder env vars
└── src/
    ├── main.tsx                   # Entry point
    ├── App.tsx                    # Routes + providers
    ├── index.css                  # Tailwind directives
    ├── lib/
    │   ├── supabase.ts            # Supabase client singleton
    │   └── types.ts               # Job/Profile types, statuses, chart colors
    ├── context/
    │   ├── AuthContext.tsx        # Session, profile, auth actions
    │   └── ToastContext.tsx       # Global toast provider
    ├── components/
    │   ├── ProtectedRoute.tsx     # Auth guard
    │   ├── ToastContainer.tsx     # Toast UI
    │   └── ui.tsx                 # Buttons, inputs, spinner, empty state
    ├── layouts/
    │   └── AppLayout.tsx          # Sidebar + topbar shell
    ├── hooks/
    │   └── useToast.ts            # Toast state hook
    └── pages/
        ├── Login.tsx              # Sign in
        ├── Register.tsx           # Sign up
        ├── Dashboard.tsx          # Stats + charts + recent activity
        ├── Jobs.tsx               # CRUD, search, filter, sort, drawer form, delete dialog
        ├── Analytics.tsx          # Conversion + trends charts
        └── Profile.tsx            # Update info + change password
```

---

## Prerequisites

- **Node.js 18+** and npm
- A free [Supabase](https://supabase.com) account (provides the Postgres database and
  authentication service)

## Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/Atif-alt/applytrack-mern.git
cd applytrack-mern

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# then edit .env with your own Supabase project values (see below)
```

## Running the App

```bash
# Development server with hot reload
npm run dev

# Production build
npm run build

# Preview the production build locally
npm run preview
```

Open the URL Vite prints (usually http://localhost:5173).

## Database Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run the project's two migrations (in order):
   - `create_profiles_and_jobs` — creates the `profiles` and `jobs` tables, enables row
     level security, adds owner-scoped CRUD policies, indexes, and the triggers that
     create a profile on sign-up and maintain `updated_at`.
   - `tighten_function_security` — pins the search path of helper functions and revokes
     direct EXECUTE on the sign-up trigger function.
   (In this repository the same SQL lives in the migration history; the summary comment at
   the top of each file explains every table, column and policy.)
3. Ensure **Auth → Providers → Email** is enabled with **Confirm email** disabled for
   local development, so new sign-ups land in the app immediately.
4. Copy your project URL and anon key into `.env` (see below).

## Environment Variables

| Variable                 | Used by   | Description                                        |
|--------------------------|-----------|----------------------------------------------------|
| `VITE_SUPABASE_URL`      | Frontend  | Your Supabase project URL                          |
| `VITE_SUPABASE_ANON_KEY` | Frontend  | Public anon key (safe to expose; access is governed by RLS) |

Only `VITE_*` variables are compiled into the frontend bundle. The `.env` file is
git-ignored — never commit real keys. `.env.example` contains placeholders only.

---

## API Endpoint Documentation

The frontend talks to the Supabase Data API (a REST layer over Postgres) and GoTrue auth.
Equivalent REST surface:

### Auth

| Method | Endpoint                          | Description                              |
|--------|-----------------------------------|------------------------------------------|
| POST   | `/auth/v1/signup`                 | Register with email, password, full name |
| POST   | `/auth/v1/token?grant_type=password` | Sign in, returns JWT access token     |
| POST   | `/auth/v1/logout`                 | Invalidate the session                   |
| PUT    | `/auth/v1/user`                   | Update email or password (auth required) |

### Jobs (all require `Authorization: Bearer <access_token>`)

| Method | Endpoint        | Description                                                                 |
|--------|-----------------|-----------------------------------------------------------------------------|
| GET    | `/rest/v1/jobs` | List the signed-in user's applications; supports `?company=ilike.*q*`, `?title=ilike.*q*`, `?status=eq.Applied`, `?order=application_date.desc` |
| POST   | `/rest/v1/jobs` | Create an application (owner set from the JWT)                              |
| PATCH  | `/rest/v1/jobs?id=eq.<id>` | Update an application the user owns                              |
| DELETE | `/rest/v1/jobs?id=eq.<id>` | Delete an application the user owns                              |

### Profiles

| Method | Endpoint              | Description                                    |
|--------|-----------------------|------------------------------------------------|
| GET    | `/rest/v1/profiles`   | Read own profile row                           |
| PATCH  | `/rest/v1/profiles`   | Update own full_name / email                   |

All job/profile endpoints are additionally filtered by row-level security server-side:
requests for another user's rows return an empty set / fail the policy check, regardless
of what the client sends.

### Database tables

- **profiles** — `id` (uuid, PK = auth user id), `full_name`, `email`, `created_at`, `updated_at`
- **jobs** — `id`, `user_id`, `company`, `title`, `description`, `location`, `job_type`,
  `application_date`, `status` (check-constrained to the six statuses), `posting_url`,
  `salary_range`, `notes`, `created_at`, `updated_at`

---

## Screenshots

> Add screenshots of the dashboard, applications list, analytics page and mobile view here
> after running the app (e.g. `docs/screenshots/dashboard.png`).

| Page        | Screenshot |
|-------------|------------|
| Dashboard   | _placeholder_ |
| Applications| _placeholder_ |
| Analytics   | _placeholder_ |
| Mobile view | _placeholder_ |

---

## Testing

All major workflows were exercised against the live database:

| # | Workflow                        | Result | Notes                                                            |
|---|---------------------------------|--------|------------------------------------------------------------------|
| 1 | User registration               | PASS   | New user lands in the app; profile row created by trigger        |
| 2 | User login                      | PASS   | Valid credentials start a session and redirect to the dashboard  |
| 3 | Invalid login handling          | PASS   | "Incorrect email or password" shown; no session issued           |
| 4 | Creating a job application      | PASS   | Drawer form validates required fields; record appears instantly  |
| 5 | Viewing job applications        | PASS   | Cards show status badge, date, salary, notes, posting link       |
| 6 | Updating an application         | PASS   | Edit drawer prefills the record; changes persist after reload    |
| 7 | Deleting an application         | PASS   | Confirmation dialog; record removed after confirming             |
| 8 | Search and filtering            | PASS   | Company/title search and status filter combine correctly         |
| 9 | Dashboard analytics             | PASS   | Counts, ring chart, status bars and monthly chart match the data |
| 10| Protected route access          | PASS   | Signed-out visits to /, /jobs, /analytics, /profile redirect to /login |
| 11| Change password                 | PASS   | Old password verified first; new password works on next sign-in  |
| 12| Data isolation                  | PASS   | Row-level security policies scope every query to auth.uid()      |

Production build and type checking both pass with no errors
(`npm run build`, `npm run typecheck`).

## Manual test checklist

To re-run the workflows yourself:

1. Register a new account from **Create one** on the sign-in page.
2. Sign out and sign back in with the same credentials.
3. Try signing in with a wrong password — verify the error message.
4. Add applications with different statuses (use **Add application**).
5. Edit one and change its status; verify the badge updates.
6. Delete one; confirm in the dialog.
7. Use the search box, status filter and sort dropdown.
8. Check the dashboard and analytics pages for matching numbers.
9. Update your name in **Profile**, verify the sidebar updates.
10. Change your password, sign out, sign in with the new password.

---

## Code0 Usage Documentation

The following real development activities were performed with the **Code0 VS Code
extension** during this project. Each entry records what was asked, how Code0 helped, what
was independently reviewed/tested, and the outcome.

### Activity 1 – Scaffold the dashboard stat cards
1. **Task:** Generate the five dashboard summary cards (total, applied, interviews, offers, rejected).
2. **Prompt given:** "Create a responsive React + Tailwind grid of five stat cards with a colored icon, a large number and a label, using lucide-react icons."
3. **How Code0 assisted:** Produced the initial card grid markup and Tailwind class suggestions.
4. **Independently reviewed/tested:** Replaced the static numbers with values computed from the jobs query, removed unused wrapper markup, and verified the grid collapses correctly at tablet/mobile widths in the running app.
5. **Outcome:** Working stat cards wired to live database counts.

### Activity 2 – Recharts monthly bar chart
1. **Task:** Add the "Monthly applications" bar chart to the dashboard.
2. **Prompt given:** "Write a Recharts BarChart component showing applications per month for the last 6 months, with rounded bars, light grid and styled tooltip."
3. **How Code0 assisted:** Generated the Recharts boilerplate (axes, tooltip, bar styling) which saved looking up the API.
4. **Independently reviewed/tested:** Wrote the month-bucketing logic myself, confirmed counts against real records in the database, and adjusted axis margins that the generated code got wrong.
5. **Outcome:** Accurate monthly chart matching the underlying data.

### Activity 3 – Toast notification context
1. **Task:** Build a global success/error toast system.
2. **Prompt given:** "Create a React toast context with a provider, useToast hook, auto-dismiss after 4.5 seconds, and a container that renders success and error toasts with icons."
3. **How Code0 assisted:** Drafted the context + auto-dismiss timer pattern.
4. **Independently reviewed/tested:** Rewired it to expose success/error helpers, verified toasts appear on create/update/delete actions and that multiple simultaneous toasts stack and dismiss independently.
5. **Outcome:** App-wide notifications used by the jobs and profile pages.

### Activity 4 – Delete confirmation dialog
1. **Task:** Add a confirmation modal before deleting an application.
2. **Prompt given:** "Build an accessible React modal dialog for confirming deletion: dark overlay, warning icon, title, description naming the job, Cancel and Delete buttons with a loading state."
3. **How Code0 assisted:** Generated the modal structure, overlay handling and button layout.
4. **Independently reviewed/tested:** Added `role="dialog"`/`aria-modal`, connected it to the actual delete call, and verified cancelling never deletes and confirming removes the record.
5. **Outcome:** Safe deletion flow with no accidental data loss.

### Activity 5 – Analytics conversion funnel chart
1. **Task:** Visualize applications → interviews → offers as a horizontal funnel chart.
2. **Prompt given:** "Create a Recharts horizontal BarChart (layout='vertical') with three stages, rounded bars and no vertical grid lines."
3. **How Code0 assisted:** Supplied the vertical-layout bar chart configuration, which differs from the default orientation.
4. **Independently reviewed/tested:** Computed the stage counts from real data, verified the interview/offer conversion percentages in the summary cards match the chart, and fixed tick spacing.
5. **Outcome:** Working funnel plus conversion rate cards on the analytics page.

---

## Known Limitations

- Email changes send a confirmation link through Supabase Auth; the address in the session
  updates only after the link is confirmed.
- The application grid paginates implicitly (all rows load); very large datasets
  (thousands of records) would benefit from server-side pagination.
- Analytics reflect the last 12 months for trend lines; older records still count toward
  totals but not the trend chart.
- The assessment environment provides a hosted Postgres backend (Supabase) instead of a
  self-run Express server and MongoDB Atlas — see the note in *Technologies Used*.

## Future Improvements

- Server-side pagination and virtualized lists for large datasets
- Email reminders for follow-ups (e.g. applications with no response after 7 days)
- Import/export applications as CSV
- Kanban-style status board with drag and drop
- Dark mode
- Two-factor authentication
- Per-job interview preparation notes and documents (CV versions, cover letters)

---

## Author

Built by [Atif-alt](https://github.com/Atif-alt) — see the repository at
[github.com/Atif-alt/applytrack-mern](https://github.com/Atif-alt/applytrack-mern).
