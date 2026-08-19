# Hunter Cyber Assessment

A Next.js app that runs a short 5-question cybersecurity readiness quiz, scores the respondent out of 100, and stores results in Supabase. Includes an admin dashboard to review submissions and a weekly "security tip" email sender via Resend.

## What it does

- **Assessment** (`/assessment`) — a guided yes/no quiz covering 2FA, password managers, backups, updates, and phishing awareness. Each "Yes" adds 20 points toward a 0-100 score.
- **Results** (`/results`) — shows the respondent's score after submitting.
- **Admin dashboard** (`/admin?secret=...`) — lists all submitted assessments and profiles pulled from Supabase, and can trigger a one-off "weekly security tip" email blast to everyone on file.

## Setup

```bash
npm install
```

Create a `.env.local` file in the project root with:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPABASE_SCHEMA=public
NEXT_PUBLIC_SUPABASE_PROFILES_TABLE=profiles
NEXT_PUBLIC_SUPABASE_ASSESSMENTS_TABLE=assessments

RESEND_API_KEY=
RESEND_FROM_EMAIL=

ADMIN_SECRET=
```

- Supabase vars point the app at your `profiles`/`assessments` tables (schema and table names are overridable).
- `RESEND_API_KEY` / `RESEND_FROM_EMAIL` are only needed for the weekly email trigger.
- `ADMIN_SECRET` gates `/admin` — pick your own value locally and in your deployment environment (e.g. Vercel project settings). It is **not** committed to the repo; without it set, the admin page stays locked.

## Run

```bash
npm run dev
```

## Notes

- The security-tip email content in `app/api/send-update/route.ts` is a fixed rotating list — update `WEEKLY_TIPS` there to change the copy.
- `/admin` reads from Supabase directly with the anon key; row-level security policies on `profiles`/`assessments` need a SELECT policy for the anon role or the dashboard will show no rows.

## Stack

Next.js, React, TypeScript, Tailwind CSS, Supabase, Resend.
