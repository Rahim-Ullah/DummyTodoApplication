# TodoForge

TodoForge is a React and TypeScript task-management app with Supabase
authentication and account-scoped todo CRUD backed by Supabase Postgres.

## Getting started

Requirements: Node.js and npm.

```sh
npm install
cp .env.example .env.local
npm run dev
```

The app uses Vite. npm is the documented package workflow. Set up a free
Supabase project before running the app:

1. Copy the project URL and anon/publishable key from the Supabase dashboard
   into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL
   Editor. It creates the todos table and per-user row-level security policies.
3. In Supabase Auth settings, configure the site URL and redirect URLs for the
   local development URL and your deployed app. Email confirmation may be
   enabled; signup then asks users to confirm their email before signing in.

The anon/publishable key is intended for browser use. Never put a Supabase
service-role key or other secret in a `VITE_*` variable. Todo access is
protected by database row-level security, not by client-side filtering.

## Deploying a preview

1. Push the project to GitHub and import `m-huzaifa-mughal/TodoForge` in Vercel.
   Use the repository root, the Vite preset, `npm run build`, and `dist` as the
   output directory.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Vercel project
   environment variables for Preview and Production deployments. Never add the
   Supabase service-role key.
3. Deploy, then copy the stable Vercel project domain.
4. In Supabase Auth URL Configuration, set the Site URL to that domain and add
   `https://your-domain.vercel.app/**` to the allowed Redirect URLs. Keep
   `http://localhost:5173/**` allowed while developing locally. Signup sends
   confirmation emails back to the same site where signup started, at `/login`,
   so that site must be in the allowed Redirect URLs.
5. Sign up from the deployed site and open the new confirmation email on your
   phone. Links already sent from localhost may still point to localhost; use a
   new test signup after configuring the live URL.

`vercel.json` rewrites browser routes such as `/dashboard` to the app entry
point so direct navigation and page refresh work.

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL | Set in `.env.local` |
| `VITE_SUPABASE_ANON_KEY` | Browser-safe Supabase anon/publishable key | Set in `.env.local` |

Vite exposes `VITE_*` values to browser code. Never use a service-role key here.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

There is currently no automated test script.

## Authentication and todo data

Supabase Auth manages signup, login, session persistence, and logout. Todos
are stored in Supabase Postgres and are associated with the authenticated
Supabase user. The row-level security policies in `supabase/schema.sql` enforce
ownership for every read and mutation, including when requests are made outside
the TodoForge UI.

Signing out revokes refresh tokens for all sessions. Supabase access tokens on
other devices can remain valid until their JWT expiry; the default expiry is
one hour. To shorten that window, adjust **Auth → Sessions → JWT expiry** in
the Supabase dashboard. Supabase recommends keeping the expiry at five minutes
or longer; shorter expiry means more frequent token refreshes.

Existing accounts from the previous authentication provider must be created
again in Supabase Auth. Previously saved browser-local todos are not
automatically migrated; they remain in that browser's local storage.

## Project layout

- `src/apis/` - Typed todo operations
- `src/components/` - Forms, layout, and UI components
- `src/hooks/` - React hooks, including authentication
- `src/pages/` - Route-level pages
- `src/routes/` - Route guards
- `src/types/` - Shared TypeScript types

## Delivery flow

See [the project roadmap](./docs/PROJECT_ROADMAP.md) for the staged delivery
map and acceptance checks.
