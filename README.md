# TodoForge

TodoForge is a React and TypeScript task-management app with signup, login,
protected dashboard routing, and account-scoped todo CRUD. Todos are stored in
the current browser and are not synced to a server or other devices.

## Getting started

Requirements: Node.js and npm.

```sh
npm install
cp .env.example .env.local
npm run dev
```

The app uses Vite. The documented package workflow is npm; the repository also
contains a pnpm lockfile, so the package-manager choice should be reconciled
before dependency updates.

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | API base URL used by the Axios client | `https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/` |

Create `.env.local` for local overrides. Do not put secrets in `VITE_*`
variables: Vite exposes them to browser code.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

There is currently no automated test script.

## Todo storage

Todos are stored in browser local storage under a key derived from the signed-in
email. This keeps different accounts on the same browser separate, but the data
is not encrypted and does not sync across devices. The current FreeAPI todo
endpoints do not associate todos with a user, so TodoForge does not send user
tasks to those shared endpoints.

## Project layout

- `src/apis/` - HTTP client and API operations
- `src/components/` - Forms, layout, and UI components
- `src/hooks/` - React hooks, including authentication
- `src/pages/` - Route-level pages
- `src/routes/` - Route guards
- `src/types/` - Shared TypeScript types

## Delivery flow

See [the project roadmap](./docs/PROJECT_ROADMAP.md) for the staged delivery
map, dependencies, exit criteria, and the first end-to-end milestone.
