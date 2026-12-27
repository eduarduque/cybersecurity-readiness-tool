# Cybersecurity Readiness Tool

A five-question security check for small businesses. It gives a score from 0 to 100 and tells you what to fix first.

Built with Next.js, TypeScript, Tailwind CSS, Supabase (Postgres) and Resend.

## What it does

- **Assessment** (`/assessment`): yes-or-no questions on two-factor authentication, passwords, backups, updates and phishing. Each "Yes" is worth 20 points.
- **Results**: the score, plus one concrete next step for every "No".
- **Admin dashboard** (`/admin`): recent submissions, the average score, and a button that emails the tip of the week to people who asked for it.
- **Unsubscribe**: every email has a signed link that works for that address only.

## Security decisions

A security tool should follow its own advice.

- **The browser never talks to the database.** Submissions go through an API route that validates them and calculates the score. The tables have row-level security with no policies, so the public API key can't read them.
- **The dashboard fails closed.** With `ADMIN_SECRET` missing or under 16 characters, nobody can sign in.
- **No secrets in URLs.** The password is exchanged for a signed, HTTP-only cookie that expires after 8 hours.
- **Email is opt-in.** Taking the assessment doesn't subscribe anyone.

Known limits: there is one shared admin password, and no rate limiting on sign-in or submissions. Add both before using this with real customers.

## Run it

```bash
npm install
npm run dev
```

The assessment works with no setup; results just aren't saved. For the rest:

1. Create a [Supabase](https://supabase.com) project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL Editor.
2. Create `.env.local`:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=   # server only: never prefix it with NEXT_PUBLIC_
ADMIN_SECRET=                # the dashboard password, 16 characters or more

# Only needed to send emails
RESEND_API_KEY=
RESEND_FROM_EMAIL=
SITE_URL=                    # e.g. https://example.com, used in unsubscribe links
```

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The tests cover scoring, input validation, admin sessions and unsubscribe links. GitHub Actions runs all four on every pull request.
