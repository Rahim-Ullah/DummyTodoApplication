# TodoForge project roadmap

## Outcome

Deliver a dependable, accessible task manager with working authentication,
reliable todo persistence, clear error handling, and repeatable release checks.
Ship one verified stage at a time; do not build UI behavior on an unverified API
contract.

## Current status

**Active stage: 6 - Accessibility and responsive polish.**

The local Stage 5 implementation is complete, including server-confirmed CRUD, editing,
filters, search, sorting, progress summaries, account-scoped state, and a redesigned
dashboard workspace. Stage 6 is now in progress.

- Stage 0 documentation and environment configuration are in place. npm is the
  documented package workflow.
- Stage 1 now uses Supabase Auth for signup, login, persisted sessions, and
  logout. Configure a Supabase project and its local environment values before
  running the authentication smoke test.
- Stage 2 selected Supabase Postgres. `supabase/schema.sql` defines the todo
  contract and database-enforced row-level ownership policies.
- Stage 3 has a typed todo API service that maps the database contract to the
  UI model.
- Stage 4 implements remote list, create, complete/uncomplete, and confirmed
  delete with visible loading and error states. The user verified live CRUD,
  delete cancellation, persistence, and account isolation.
- Stage 5 adds server-confirmed editing, active/completed filters, search,
  sorting, progress summaries, and clearer loading, empty, success, and error
  states. Account-scoped dashboard state resets when the signed-in account
  changes.

**Next:** verify the redesigned dashboard and Stage 5 flows on the deployed app,
including edit, filter/search/sort combinations, account switching, recoverable
failures, keyboard operation, visible focus, dialogs, and mobile responsiveness.
Stage 5 is locally complete; its deployed acceptance check and the Stage 6 polish
check remain outstanding.

### Authentication smoke test

1. Start the app with `npm run dev` and open the local URL printed by Vite.
2. Sign up with a new email, a username of at least three characters, and a
   password accepted by Supabase Auth. A successful signup should take you to login
   with a confirmation message.
3. Sign in with those credentials and confirm the dashboard opens.
4. Refresh the dashboard; the Supabase session should be restored. Log out and
   confirm the protected route redirects to login.
5. Try an invalid password and a signed-out visit to `/dashboard`. The form
   should show an error, and the protected route should redirect to login.

### Todo smoke test

1. Create a todo with a title and optional description. Confirm it appears as
   incomplete, then refresh and confirm it remains.
2. Complete and uncomplete it; confirm the status persists after refresh.
3. Delete it, cancel once to verify it remains, then confirm deletion.
4. Sign out and sign into another account; its todo list should be separate
   and the original account's tasks must not be visible or mutable.

## Delivery flow

```mermaid
flowchart TD
    A[0. Baseline and configuration] --> B[1. Authentication foundation]
    B --> C[2. Verify todo API contract]
    C --> D{Todo data isolated by user?}
    D -->|Yes| E[3. Remote todo service and typed contract]
    D -->|No| G[Choose a user-scoped backend]
    E --> H[4. Dashboard CRUD vertical slice]
    G --> C
    H --> I[5. State reliability and UX]
    I --> J[6. Accessibility and responsive polish]
    J --> K[7. Tests, CI, and release readiness]
    K --> L{Acceptance checks pass?}
    L -->|No| I
    L -->|Yes| M[Release]
```

## Stages and exit criteria

### 0. Baseline and configuration

- Document the app, setup, commands, architecture, and runtime configuration.
- Keep Supabase configuration environment-based; never expose secrets in `VITE_*`
  variables.
- Select one package manager and reconcile the existing npm and pnpm lockfiles
  before dependency changes.
- Run the current build and lint commands and record/fix only issues in scope.

**Exit:** A new contributor can configure and run the app; build and lint have
known, reproducible results.

### 1. Authentication foundation

- Replace per-component authentication state with one app-level auth provider.
- Keep session, user, loading, and signed-in state synchronized across login,
  signup, logout, and page reload.
- Use Supabase Auth sessions and handle authentication failures consistently.
- Make route guards react to auth changes and ensure logout returns to login.
- Show API and validation errors in the auth forms; prevent duplicate submits.

**Exit:** Login and signup failures are recoverable, protected routes respond to
the current auth state, and logout clears in-memory and persisted auth state.

### 2. Verify the todo API contract

- Confirm supported list, create, update/complete, and delete operations from
  the backend's authoritative documentation or verified responses.
- Confirm authentication headers, request fields, response envelopes, ownership,
  pagination, and error formats.
- If the current backend does not support the required operations, choose a
  compatible backend before implementing todo persistence.

**Exit:** The team has a documented contract and a clear backend decision. No
guessed endpoints or success-shaped mock responses remain in the production
path.

### 3. Todo data contract and persistence

- Define the minimum typed todo fields and normalize database responses at the
  API boundary.
- Enforce todo ownership with server-side row-level security.
- Define explicit loading, empty, and error behavior for remote storage.

**Exit:** UI code uses typed service methods and server-enforced account scope.

### 4. Dashboard CRUD vertical slice

- Load and display the signed-in user's account-scoped todos.
- Create a todo with title validation and submission feedback.
- Complete/uncomplete and delete todos, keeping the displayed list consistent.
- Handle empty, loading, and request-failure states.

**Exit:** A signed-in user can create, view, complete, and delete a persisted
todo in their server-enforced account scope; failures do not silently lose or
misrepresent data.

### 5. State reliability and UX

- Keep Supabase as the source of truth; update the displayed list only after
  successful server responses rather than relying on optimistic writes.
- Support editing titles and descriptions, active/completed filters, text
  search, and sorting by creation date or title.
- Keep counts, progress, empty states, and mutation feedback synchronized with
  the visible list.
- Prevent data leaking between accounts and clear user-scoped state on logout.
- Keep recoverable errors visible and allow retrying failed loads.

**Exit:** Mutations, filters, reloads, and account changes remain consistent.

### 6. Accessibility and responsive polish

- Verify keyboard operation, visible focus, labels, announcements, and dialog
  focus behavior.
- Make dashboard and forms usable on mobile, tablet, and desktop.
- Provide clear saving, success, empty, and failure feedback.

**Exit:** Core flows work without a pointer and remain legible at common
viewport sizes.

### 7. Tests, CI, and release readiness

- Add focused unit/component tests for auth, validation, and todo CRUD states.
- Add end-to-end coverage for signup/login, reload, logout, and dashboard CRUD.
- Run lint, type-check/build, and tests in CI.
- Review token handling, data exposure, input rendering, dependency risk, and
  deployment configuration.

**Exit:** CI is repeatable and critical journeys are covered from browser entry
through persisted todo CRUD.

## First implementation milestone

The first user-visible milestone is one authenticated end-to-end path:

1. Sign in and reach the protected dashboard.
2. Load the current account's saved todos.
3. Create a todo.
4. Mark it complete.
5. Delete it.

Each operation must stay scoped to the current account and give a visible,
recoverable error on failure. Editing and advanced filters are deferred until
this path is reliable.
