# MOCA Auth — Backend (Identity & Access)

A production-minded authentication module (sign up / sign in / protected profile) built with
**NestJS + MongoDB**, structured as a **Clean Architecture / DDD modular monolith**.

- **Access + refresh JWTs** with refresh-token **rotation** and replay protection
- **bcrypt** password hashing; password policy owned by a domain value object
- Dependency-rule-respecting layers (domain → application → infrastructure → interface)
- Global, consistent error responses; zod-validated config; structured logging; Swagger docs
- Unit tests (domain + use cases) and an end-to-end flow test

> **A note on the architecture — this is deliberately more than the task needs.**
> For a problem this small, a simple layered structure (a single Nest module with
> a controller, a service, and a Mongoose model) would be perfectly adequate and
> faster to ship. The Clean Architecture / DDD modular-monolith shape here is an
> intentional choice to demonstrate how I structure a codebase that is built to
> grow: explicit domain boundaries, the dependency rule, ports & adapters, and
> units that are testable in isolation. On a real project I would right-size this
> to the actual constraints — the point here is to show the ceiling, not to claim
> every service needs it.

---

## Table of contents

- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API](#api)
- [Authentication & token design](#authentication--token-design)
- [Testing](#testing)
- [Security notes](#security-notes)
- [Design decisions & trade-offs](#design-decisions--trade-offs)
- [Roadmap / known limitations](#roadmap--known-limitations)

---

## Architecture

A **modular monolith**: one deployable, two modules inside a single bounded context
(**Identity & Access**), each split into Clean Architecture layers.

```
                 ┌───────────────────────── Auth module ─────────────────────────┐
HTTP  ──────────▶│ interface (controller, DTOs, guard)                            │
                 │   └─▶ application (sign-up, sign-in, refresh, logout, profile) │
                 │          └─▶ domain (TokenService port, auth errors)           │
                 │          └─▶ infrastructure (JWT service, passport strategy)   │
                 └───────────────────────────────┬───────────────────────────────┘
                                                  │  IDENTITY_PORT (inbound port)
                 ┌────────────────────────────────▼──────────────────────────────┐
                 │ Identity module                                                │
                 │   application (RegisterUser use case, IdentityFacade)          │
                 │     └─▶ domain (User aggregate, Email/Name/Password VOs, ports)│
                 │     └─▶ infrastructure (Mongoose repo + mapper, bcrypt hasher) │
                 └────────────────────────────────────────────────────────────────┘
```

**The dependency rule:** source dependencies always point inward. The domain knows nothing
about NestJS, Mongoose, or HTTP. Infrastructure implements domain-defined **ports**
(`UserRepository`, `PasswordHasher`, `TokenService`), wired via DI tokens.

**Module communication:** `Auth` never touches the `User` aggregate or its repository
directly. It depends only on `IDENTITY_PORT`, the inbound port exposed by `Identity`, which
returns safe read-models (`UserSnapshot`) — no entities or hashes cross the boundary.

**Error handling:** use cases return an explicit `Result<T, DomainError>` rather than throwing
for expected failures. The thin controller unwraps the result; a `DomainExceptionFilter` maps
each `DomainError` category to an HTTP status, so responses are uniform:

```json
{ "statusCode": 409, "error": "EMAIL_ALREADY_IN_USE", "message": "An account with this email already exists.", "timestamp": "..." }
```

## Project structure

```
src/
├── shared/                         # shared kernel (framework-agnostic bases + cross-cutting)
│   ├── domain/                     # Entity, AggregateRoot, ValueObject, DomainError
│   ├── application/                # Result, UseCase interface
│   └── infrastructure/             # config (zod), logging (pino), DomainExceptionFilter
├── modules/
│   ├── identity/
│   │   ├── domain/                 # User aggregate, value objects, ports, errors
│   │   ├── application/            # RegisterUser use case, IdentityFacade, IDENTITY_PORT
│   │   └── infrastructure/         # Mongoose schema/mapper/repository, bcrypt hasher
│   └── auth/
│       ├── domain/                 # TokenService port, auth errors
│       ├── application/            # sign-up / sign-in / refresh / logout / get-profile
│       ├── infrastructure/         # JWT service, passport strategy, guard
│       └── interface/http/         # AuthController, DTOs, @CurrentUser
├── app.module.ts                   # composition root (Mongo, throttler, global pipe/filter)
├── health.controller.ts
└── main.ts                         # helmet, CORS, Swagger, pino bootstrap
```

## Prerequisites

- **Node.js ≥ 20** (developed on Node 22+)
- **MongoDB** running locally, or a connection string (MongoDB Atlas works too)
  - Don't have Mongo installed? `docker run -d -p 27017:27017 --name moca-mongo mongo:7`
- npm (ships with Node)

## Getting started

```bash
# 1. install dependencies
npm install

# 2. create your env file from the template and edit the secrets
cp .env.example .env         # Windows PowerShell: Copy-Item .env.example .env

# 3. run in watch mode
npm run start:dev
```

The API starts on `http://localhost:3000` by default. Interactive Swagger docs are at
**http://localhost:3000/docs**, and a liveness probe at `GET /health`.

### npm scripts

| Script | What it does |
|---|---|
| `npm run start:dev` | Run with hot reload |
| `npm run build` | Compile to `dist/` (also serves as a typecheck) |
| `npm run start:prod` | Run the compiled build (`node dist/main`) |
| `npm test` | Unit tests (no database needed) |
| `npm run test:e2e` | End-to-end flow test (spins up an in-memory MongoDB) |
| `npm run test:cov` | Unit tests with coverage |
| `npm run format` | Prettier |

## Environment variables

Validated at boot by **zod** (`src/shared/infrastructure/config/env.schema.ts`) — the process
refuses to start if anything is missing or malformed.

| Variable | Required | Default | Notes |
|---|---|---|---|
| `NODE_ENV` | no | `development` | `development` \| `test` \| `production` |
| `PORT` | no | `3000` | |
| `CORS_ORIGIN` | no | `*` | Comma-separated list of allowed origins |
| `MONGODB_URI` | **yes** | — | e.g. `mongodb://localhost:27017/moca-auth` |
| `JWT_ACCESS_SECRET` | **yes** | — | ≥ 16 chars; use a long random string in real envs |
| `JWT_ACCESS_TTL` | no | `15m` | e.g. `15m`, `1h` |
| `JWT_REFRESH_SECRET` | **yes** | — | ≥ 16 chars; distinct from the access secret |
| `JWT_REFRESH_TTL` | no | `7d` | |
| `BCRYPT_ROUNDS` | no | `12` | cost factor (4–15) |

Generate strong secrets with `openssl rand -hex 32`.

## API

Base URL: `http://localhost:3000`

| Method | Route | Auth | Body | Success |
|---|---|---|---|---|
| `POST` | `/auth/sign-up` | public | `{ email, name, password }` | `201 { user, tokens }` |
| `POST` | `/auth/sign-in` | public | `{ email, password }` | `200 { user, tokens }` |
| `POST` | `/auth/refresh` | refresh token | `{ refreshToken }` | `200 { tokens }` |
| `POST` | `/auth/logout` | **access token** | — | `204` |
| `GET`  | `/auth/me` | **access token** (protected) | — | `200 { id, email, name }` |
| `GET`  | `/health` | public | — | `200 { status, timestamp }` |

`user` is `{ id, email, name }`; `tokens` is `{ accessToken, refreshToken }`.

**Field rules** (enforced both at the HTTP edge via `class-validator` and in the domain value
objects):

- `email` — valid email format
- `name` — at least 3 characters
- `password` — at least 8 characters, and at least one letter, one number, and one special character

Example:

```bash
curl -X POST http://localhost:3000/auth/sign-up \
  -H 'Content-Type: application/json' \
  -d '{"email":"jane@example.com","name":"Jane Doe","password":"Str0ng!pass"}'
```

## Authentication & token design

- On **sign-up** and **sign-in**, the API returns a short-lived **access token** (`15m`) and a
  longer-lived **refresh token** (`7d`), signed with **separate secrets**.
- Only a **SHA-256 → bcrypt hash** of the current refresh token is stored on the user document,
  never the token itself. (The SHA-256 pre-hash exists because bcrypt silently truncates inputs
  beyond 72 bytes, and JWTs are longer.)
- `POST /auth/refresh` verifies the token signature, checks it against the stored hash, then
  **rotates**: it issues a new pair and replaces the stored hash. A refresh token therefore
  works **once** — a replayed (pre-rotation) token is rejected.
- `POST /auth/logout` clears the stored hash, invalidating the active refresh token.
- Protected routes use a passport JWT strategy (`Authorization: Bearer <accessToken>`).

## Testing

```bash
npm test          # fast unit tests: value objects + RegisterUser use case (mocked ports)
npm run test:e2e  # boots the full app against an in-memory MongoDB and drives the real HTTP flow
```

The e2e test covers: weak-password rejection, sign-up, duplicate rejection, the protected route
with and without a token, sign-in (right and wrong password), refresh-token rotation, and
replay rejection of a rotated token.

> The e2e suite uses `mongodb-memory-server`, which downloads a mongod binary on first run
> (needs internet once). Unit tests have no such dependency.

## Security notes

- Passwords are bcrypt-hashed; hashes are never returned or logged.
- Separate access/refresh secrets; refresh tokens are hashed at rest and rotated on use.
- `helmet` sets secure HTTP headers; CORS is restricted to configured origins.
- Global `ValidationPipe` with `whitelist` + `forbidNonWhitelisted` strips/forbids unknown fields.
- Baseline rate limiting via `@nestjs/throttler`.
- Sign-in failures are deliberately vague (`Invalid email or password`) to avoid user enumeration.
- Logs redact `authorization` headers and `password` / `refreshToken` bodies.

## Design decisions & trade-offs

- **Plain use-case services over a CQRS bus.** For a handful of use cases, injectable classes
  with a single `execute` keep the code explicit and reviewable without a command-bus layer.
- **`Result` over throwing for expected failures.** Domain failures are values, so the happy and
  unhappy paths are both type-checked; only at the HTTP boundary is the error thrown for the
  global filter to format.
- **UUID string identity generated in the domain.** The aggregate owns its identity from
  creation and stays decoupled from Mongo's `ObjectId`.
- **Relative imports instead of TS path aliases.** `nest build`/`nest start` (plain `tsc`) do not
  rewrite path aliases in emitted JS, which breaks at runtime without extra tooling. Relative
  imports keep dev, prod, and tests working with zero configuration.
- **Refresh hash stored on the User document.** Simple and sufficient here; see the roadmap for
  the multi-session alternative.

## Roadmap / known limitations

- **Single active session per user.** The refresh hash lives on the user, so signing in on a new
  device invalidates the previous device's refresh token. A dedicated `sessions` collection
  (one row per device, each with its own hashed token + `jti`) would enable multi-device
  sessions and granular revocation — the refresh tokens already carry a unique `jti` for this.
- No email verification or password reset flow (out of scope for the task).
- Access tokens are stateless and valid until expiry (by design); logout revokes the refresh
  token, not outstanding access tokens.
