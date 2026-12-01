# Moca Auth — Frontend

A production-minded authentication frontend: **sign-up**, **sign-in**, and a
**protected application page**. Built with React 18, Vite, and TypeScript, it
talks to the NestJS backend over the REST contract documented below.

> **A note on the architecture — this is deliberately more than the task needs.**
> For a three-screen auth flow, a couple of components and one API helper would do.
> The layered split here — a typed contract layer, isolated auth state, route
> guards, validation mirrored from the backend, and reusable primitives — is an
> intentional choice to show how I structure a frontend meant to scale and stay
> testable. On a real project of this size I would happily flatten it; the point
> is to demonstrate the approach, not to claim this scope requires it.

---

## Tech stack

| Concern         | Choice                                         |
| --------------- | ---------------------------------------------- |
| Framework       | React 18 + Vite + TypeScript (strict)          |
| Routing         | `react-router-dom` v6                           |
| Forms           | `react-hook-form` + `zod` (`@hookform/resolvers`) |
| HTTP            | `axios` with a central client + interceptors    |
| Styling         | Tailwind CSS v4 (`@tailwindcss/vite`)           |
| Testing         | Vitest + React Testing Library                  |

---

## Getting started

### Prerequisites

- Node.js 18+ (developed on Node 22)
- The backend running at `http://localhost:3000` (optional — the app builds and
  runs without it; auth calls simply fail with a clear error until it is up).

### Install & run

```bash
npm install          # install dependencies
cp .env.example .env  # configure the API base URL
npm run dev           # start the dev server on http://localhost:5173
```

The dev server is pinned to **port 5173** (`strictPort`) because the backend is
configured to allow CORS from `http://localhost:5173`.

### Environment

Only one variable is required:

```ini
# .env
VITE_API_BASE_URL=http://localhost:3000
```

If it is missing, the app falls back to `http://localhost:3000` and logs a
warning in development (see [`src/config/env.ts`](src/config/env.ts)).

### Other scripts

```bash
npm run build      # type-check (tsc -b) and build for production
npm run preview    # preview the production build on port 5173
npm run typecheck  # type-check only
npm run test       # run the unit/component tests once
npm run test:watch # run tests in watch mode
```

---

## Routes

| Path       | Access                      | Behaviour                                                        |
| ---------- | --------------------------- | --------------------------------------------------------------- |
| `/sign-up` | public (signed-out only)    | Register with name, email, password. Signed-in users → `/`.     |
| `/sign-in` | public (signed-out only)    | Log in with email + password. Signed-in users → `/`.            |
| `/`        | **protected**               | Shows `Welcome to the application.` and a logout button.        |
| `*`        | —                           | Redirects to `/` (which then enforces auth).                    |

---

## Validation rules

Mirrored from the backend DTOs for instant field-level feedback. The backend
remains the source of truth and re-validates every request
([`src/validation/authSchemas.ts`](src/validation/authSchemas.ts)):

- **Email** — valid email format.
- **Name** — at least 3 characters.
- **Password** — at least 8 characters, with **at least one letter, one number,
  and one special character**.

---

## Auth & token flow

The REST contract (base URL from `VITE_API_BASE_URL`):

| Method & path       | Body / headers                        | Success → shape                                                   |
| ------------------- | ------------------------------------- | ----------------------------------------------------------------- |
| `POST /auth/sign-up`| `{ email, name, password }`           | `201` `{ user: { id, email, name }, tokens: { accessToken, refreshToken } }` |
| `POST /auth/sign-in`| `{ email, password }`                 | `200` same shape as sign-up                                       |
| `POST /auth/refresh`| `{ refreshToken }`                    | `200` `{ tokens: { accessToken, refreshToken } }`                 |
| `POST /auth/logout` | `Authorization: Bearer <accessToken>` | `204`                                                             |
| `GET  /auth/me`     | `Authorization: Bearer <accessToken>` | `200` `{ id, email, name }`                                       |

All failures use the shape `{ statusCode, error, message, timestamp }`, where
`message` is a string or an array of strings. The UI surfaces `message` on
failed sign-in/sign-up (see [`src/api/errors.ts`](src/api/errors.ts)).

### How it works

1. **Sign-up / sign-in** store the `accessToken` + `refreshToken` and populate
   the in-memory user, flipping auth status to `authenticated`.
2. **`<AuthProvider>`** bootstraps on load: if tokens exist it validates the
   session with `GET /auth/me`, otherwise it is `unauthenticated`. The result
   drives all route guards, so there are no duplicate `/auth/me` calls.
3. **`<ProtectedRoute>`** renders the app only when authenticated, redirecting
   to `/sign-in` otherwise (and remembering the intended path).
   **`<PublicOnlyRoute>`** sends authenticated users away from the auth pages.
4. **axios interceptors** ([`src/api/client.ts`](src/api/client.ts)):
   - a request interceptor attaches `Authorization: Bearer <accessToken>`;
   - a response interceptor catches `401`, calls `POST /auth/refresh` **once**
     (single-flight, so concurrent 401s refresh only once), stores the rotated
     tokens, and retries the original request. If refresh fails, it clears
     tokens and notifies the auth layer, which redirects to `/sign-in`.
5. **Logout** calls `POST /auth/logout`, then clears tokens locally regardless
   of the network result.

### Token storage & the XSS trade-off

Tokens are stored in **`localStorage`** ([`src/auth/tokenStorage.ts`](src/auth/tokenStorage.ts)).
This keeps the session across reloads and tabs and keeps the implementation
simple, but `localStorage` is readable by any JavaScript on the page — so a
successful **XSS** attack could exfiltrate the tokens.

The production-grade alternative is to have the backend set the refresh token
(and ideally the access token) as **httpOnly, Secure, SameSite cookies**, which
JavaScript cannot read. Because all token access is funnelled through a single
`tokenStorage` module, switching strategies would not touch any UI code. For
this task, `localStorage` is used as explicitly permitted by the brief.

---

## Project structure

```
src/
├─ api/
│  ├─ client.ts        # axios instance + request/response interceptors (refresh-and-retry)
│  ├─ auth.ts          # typed wrappers for the auth endpoints
│  ├─ errors.ts        # map any thrown error → a display message
│  └─ types.ts         # REST contract types (no `any`)
├─ auth/
│  ├─ AuthContext.ts   # context + types
│  ├─ AuthProvider.tsx # session state, bootstrap, sign-in/up/out
│  ├─ useAuth.ts       # typed hook
│  └─ tokenStorage.ts  # localStorage wrapper (single swap point)
├─ components/         # Button, TextField, Alert, Spinner, AuthLayout, PageLoader, ErrorBoundary
├─ config/env.ts       # typed env access
├─ pages/              # SignUpPage, SignInPage, AppPage
├─ routes/             # ProtectedRoute, PublicOnlyRoute
├─ validation/         # zod schemas (mirror backend rules)
├─ App.tsx             # router
└─ main.tsx            # entry (StrictMode + ErrorBoundary)
```

---

## Production-readiness notes

- **Loading & error states** on every form and on the protected page; submit
  buttons disable and show a spinner while pending.
- **Server errors surfaced** to the user, including array-valued validation
  messages and network/CORS failures.
- **Typed API layer** end-to-end — no `any`; strict TypeScript.
- **Accessibility** — labelled inputs, `aria-invalid` / `aria-describedby`,
  `role="alert"` errors, focus-visible styles.
- **App-level error boundary** so one broken component can't blank the page.
- **Dark mode** out of the box via `prefers-color-scheme`.

## Tests

```bash
npm run test
```

Covers the validation schemas (password/name/email rules), the API error mapper
(string, array, and network errors), and the `TextField` component
(label association, error/`aria-invalid`, hints).
