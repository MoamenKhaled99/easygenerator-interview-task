# Easygenerator — Full-Stack Auth Task

A production-minded authentication module — **sign up**, **sign in**, and a **protected
application page** — built as a monorepo with a NestJS + MongoDB backend and a React + Vite +
TypeScript frontend.

> **Note on scope.** The architecture here is deliberately more than a task this size strictly
> requires (Clean Architecture / DDD on the backend, a fully layered frontend). That is an
> intentional choice to demonstrate how I structure code built to grow — each sub-project's README
> explains the trade-off and how I'd right-size it on a real project. See [`AI.md`](./AI.md) for how
> AI was used throughout.

---

## Repository layout

```
.
├── backend/      # NestJS + MongoDB API — Clean Architecture / DDD modular monolith
├── frontend/     # React 18 + Vite + TypeScript auth UI
├── AI.md         # How AI was used on this project (required by the task)
└── .github/      # CI workflow
```

- **Backend** → [`backend/README.md`](./backend/README.md)
- **Frontend** → [`frontend/README.md`](./frontend/README.md)

## Tech stack

| Layer     | Stack                                                                       |
| --------- | --------------------------------------------------------------------------- |
| Backend   | NestJS 10, MongoDB (Mongoose), JWT (access + refresh w/ rotation), bcrypt, zod, Swagger |
| Frontend  | React 18, Vite, TypeScript (strict), React Router, react-hook-form + zod, Tailwind CSS |
| Testing   | Jest + supertest (backend), Vitest + Testing Library (frontend)             |
| Tooling   | GitHub Actions CI (build + test on every push and PR)                       |

## Quick start

You need **Node.js ≥ 20** and a **MongoDB** instance. The fastest way to get Mongo locally:

```bash
docker run -d -p 27017:27017 --name moca-auth-mongo mongo:7
```

**Backend** (API on `http://localhost:3000`, Swagger at `/docs`):

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run start:dev
```

**Frontend** (app on `http://localhost:5173`):

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Then open `http://localhost:5173`, create an account, and you land on the protected page.

## Features

- Email / name / password **sign-up** and **sign-in** with the required validation rules
  (email format; name ≥ 3 chars; password ≥ 8 chars with a letter, a number, and a special
  character), enforced on both the client and the server.
- **Protected application page** reachable only with a valid session.
- **Access + refresh JWTs** with refresh-token rotation and replay protection; only a hash of the
  refresh token is stored at rest.
- Structured logging with secret redaction, `helmet`, CORS, rate limiting, global validation, and
  consistent error responses.
- **OpenAPI / Swagger** docs, unit tests, and an end-to-end test suite.

## Testing

```bash
cd backend  && npm test          # unit tests
cd backend  && npm run test:e2e  # end-to-end (spins up an in-memory MongoDB)
cd frontend && npm run test      # component + validation tests
```

## Continuous integration

Every push and pull request runs [`.github/workflows/ci.yml`](./.github/workflows/ci.yml), which
builds and tests the backend and the frontend in parallel.
