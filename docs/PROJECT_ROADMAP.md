# TodoForge project roadmap

## Outcome

Deliver a dependable, accessible task manager with working authentication,
reliable todo persistence, clear error handling, and repeatable release checks.
Ship one verified stage at a time; do not build UI behavior on an unverified API
contract.

## Current status

**Active stage: 4 - Dashboard CRUD vertical slice (browser-local).**

- Stage 0 documentation and API configuration are in place. The TypeScript and
  production build and full lint now pass.
- Stage 1 signup and login now work, as confirmed by the user. Shared auth
  state, reactive route protection, and visible form errors are implemented.
- Stage 2 found that FreeAPI's todo controller uses a shared collection without
  per-user ownership. The selected approach is browser-local storage scoped by
  a hash of the signed-in email; it is not encrypted or synced.
- Stage 3 defines a typed local todo model and validates data restored from
  browser storage.
- Stage 4 implements create, list, complete/uncomplete, and confirmed delete.
  Focused storage checks pass; the browser CRUD smoke test is still pending.

**Next:** run the todo smoke test below. A user-scoped remote backend can replace
local storage later if cross-device sync is needed.

### Authentication smoke test

1. Start the app with `npm run dev` and open the local URL printed by Vite.
2. Sign up with a new email, a username of at least three characters, and a
   password accepted by the API. A successful signup should take you to login
   with a confirmation message.
3. Sign in with those credentials. Confirm the dashboard opens and the browser
   stores a `token` in local storage.
4. Refresh the dashboard; it should remain accessible. Log out; it should
   return to login and remove the token.
5. Try an invalid password and a signed-out visit to `/dashboard`. The form
   should show an error, and the protected route should redirect to login.

### Todo smoke test

1. If the dashboard asks you to sign out and back in, do so once to initialize
   the local account scope for an existing login.
2. Create a todo with a title and optional description. Confirm it appears as
   incomplete, then refresh and confirm it remains.
3. Complete and uncomplete it; confirm the status persists after refresh.
4. Delete it, cancel once to verify it remains, then confirm deletion.
5. Sign out and sign into another account in the same browser; its todo list
   should be separate. Sign back into the original account to see its list.

## Delivery flow

```mermaid
flowchart TD
    A[0. Baseline and configuration] --> B[1. Authentication foundation]
    B --> C[2. Verify todo API contract]
    C --> D{Todo data isolated by user?}
    D -->|Yes| E[3. Remote todo service and typed contract]
    D -->|No: current choice| F[3. Account-scoped local storage]
    D -->|Need sync| G[Choose a user-scoped backend]
    E --> H[4. Dashboard CRUD vertical slice]
    F --> H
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
- Keep API configuration environment-based; never expose secrets in `VITE_*`
  variables.
- Select one package manager and reconcile the existing npm and pnpm lockfiles
  before dependency changes.
- Run the current build and lint commands and record/fix only issues in scope.

**Exit:** A new contributor can configure and run the app; build and lint have
known, reproducible results.

### 1. Authentication foundation

- Replace per-component authentication state with one app-level auth provider.
- Keep token, user, loading, and signed-in state synchronized across login,
  signup, logout, and page reload.
- Attach credentials through the shared API client and handle authentication
  failures consistently.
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

- Define the minimum typed todo fields and validate restored browser data.
- Use account-scoped local storage until a user-scoped remote backend is chosen.
- If remote sync is added, normalize responses at the API boundary and verify
  ownership enforcement server-side.
- Define explicit empty and error behavior for synchronous browser storage.

**Exit:** UI code uses typed storage/service methods and never assumes that
unowned shared todos belong to the signed-in user.

### 4. Dashboard CRUD vertical slice

- Load and display the signed-in user's account-scoped todos.
- Create a todo with title validation and submission feedback.
- Complete/uncomplete and delete todos, keeping the displayed list consistent.
- Handle empty, loading, and request-failure states.

**Exit:** A signed-in user can create, view, complete, and delete a persisted
todo in their browser scope; failures do not silently lose or misrepresent data.

### 5. State reliability and UX

- Choose a single server-state strategy and define mutation/cache behavior.
- Add edit, active/completed filters, and useful sorting only when the data
  contract supports them.
- Prevent data leaking between accounts and clear user-scoped state on logout.
- Add rollback or recovery behavior before enabling optimistic updates.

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
recoverable error on failure. Editing, advanced filters, and remote sync are
intentionally deferred until this path is reliable.
