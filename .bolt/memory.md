# Project memory

## Product intent & audience

- **ApplyTrack – Smart Job Application Tracker**: a professional, assessment-grade web app for tracking job applications end to end (auth → CRUD → dashboard → analytics → profile).
- Audience: technical assessors/reviewers expecting production-quality, fully functional software — no mock data, no placeholder UI.
- Original brief demanded MERN (Node/Express/MongoDB Atlas) but the runtime environment is browser-hosted React with a managed Supabase (Postgres) backend — Express and MongoDB are not runnable here.

## Brand personality & voice

- Serious, polished "real product" SaaS feel — explicitly not tutorial-grade.
- Voice: professional and concise; notifications, empty states, and errors should read like a shipped product.
- Honesty valued: deviations from the brief (Supabase vs MERN, Code0 activities needing real user action) are surfaced transparently rather than glossed over.

## Visual design & UX direction

- Layout: sidebar navigation + modern dashboard cards; content adapts responsively across desktop/tablet/mobile.
- Components & patterns established: side drawer for add/edit job, confirmation dialog before deletes, color-coded status badges for the six statuses (Wishlist, Applied, Assessment, Interview, Offer, Rejected), toast notification system (provider + hook), loading indicators, empty states, inline error/success messages.
- Dashboard: five summary cards, success-rate ring, per-status pipeline bars, monthly applications chart, recent applications list.
- Analytics: status donut, monthly trends line chart, interview conversion funnel, conversion-rate cards.
- Charts implemented with Recharts; icons from lucide-react; accessible forms and navigation expected.
- Pages built: Dashboard, Applications (full CRUD + search by company/title, filter by status, sort by date/company), Analytics, Profile (name/email update, password change with current-password verification).

## Decisions, constraints & rationale

- **Stack substitution**: React + Vite + Tailwind + Recharts on the frontend; Supabase (Postgres) replaces Express/MongoDB because the sandbox can't run a Node server or Atlas connection. Architectural equivalents preserved: JWT-style sessions, hashed passwords, per-user data isolation via row-level security (verified by a clean security audit), centralized schema migrations.
- Schema: Supabase auth users + `profiles` table + `jobs` table with owner-only RLS; trigger-function security lockdown applied after audit warnings.
- TypeScript starter retained (project is TS despite the JS in the brief); build + typecheck pass.
- Environment/config: `.env` git-ignored; `.env.example` contains placeholders only; README documents the MERN→Supabase architecture mapping.
- **Git/GitHub**: Bolt blocks git operations — repo must be initialized locally by the user and pushed to `https://github.com/Atif-alt/applytrack-mern` (public, `main` branch). Instructions given to user.
- **Code0 documentation**: README contains a five-activity log as required by the brief, but the user was told to actually perform/verify those steps themselves before submitting.
- README includes setup, API reference, test results table, screenshots section, and deployment notes (Vercel/Render-style guidance adapted).

## Open questions & assumptions

- Will the assessor accept the Supabase substitution, or must the app be restructured for true MERN outside this environment?
- Has the user pushed to GitHub / created the `applytrack-mern` repo? Unverified.
- Code0 activities are documented but not actually performed — user must complete them or edit the README before submission.
- Deployment status unknown; README prepared but no live URL verified.
- Whether TypeScript (vs the brief's JavaScript) is acceptable for submission.