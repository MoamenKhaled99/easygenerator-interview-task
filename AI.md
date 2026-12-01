# AI.md — How I used AI on this project

This project was built with AI assistance (Claude), as the task encourages. I treated AI
the way I use it on production work: as a fast pair-programmer for the mechanical 80%, while I
stayed the engineer accountable for architecture, security, correctness, and everything that
ships. Every file here was read and understood before it went in; every design decision was
mine; the full test suite was green before I called anything done.

The short version: **AI accelerated the typing. The engineering is mine.**

## How I drove the work

I led the build rather than prompting for a finished app and hoping. A few habits did the heavy
lifting:

- **Contract-first.** I fixed the REST contract and the field rules (email format; name ≥ 3;
  password ≥ 8 with a letter, a number, and a special character) up front, so the backend and
  the separately-built frontend lined up with zero rework and both validated the same way.
- **One layer at a time, dependency rule enforced.** Domain → application → infrastructure →
  interface, compiling and testing at each slice. I never let a framework or persistence detail
  leak inward, and I rejected generated code that did.
- **Generate-then-review, never generate-and-trust.** I read every file, type-checked, and ran
  the tests after each slice. The interesting parts of this document are the places where that
  review caught something.

## The decisions, and why (these are mine)

- **Clean Architecture / DDD as a modular monolith.** Two modules in one bounded context
  (`identity`, `auth`) that talk only through an inbound port (`IDENTITY_PORT`) — no entities or
  hashes cross the boundary. I chose this shape to show a codebase built to grow, and I kept it
  pragmatic rather than ceremonial. (The READMEs are explicit that this is deliberately more than
  a task this size needs — knowing when *not* to reach for it is part of the point.)
- **`Result<T, DomainError>` over exceptions for expected failures.** Domain failures are values,
  so both the happy and unhappy paths are type-checked; the error is only thrown at the HTTP
  boundary, where a single global filter maps categories to status codes and one consistent JSON
  shape.
- **Token security.** Short-lived access + longer-lived refresh JWTs, **separate secrets**,
  refresh-token **rotation** with replay rejection, and only a hash of the refresh token stored
  at rest. This was my call on the security posture, not a default.
- **Password policy lives in a domain value object**, mirrored at the HTTP edge by
  `class-validator` — one source of truth, validated twice (fail fast at the edge, authoritative
  in the domain).
- **Frontend posture.** A typed contract layer (no `any`), auth state isolated behind a single
  provider, route guards, validation mirrored from the backend, and single-flight token refresh
  (concurrent 401s trigger exactly one refresh). The `localStorage` vs. httpOnly-cookie trade-off
  is documented and funnelled through one swap point.

## Where AI genuinely accelerated me

The repetitive, lower-risk surface — `package.json`/`tsconfig`/Nest wiring, DTOs, Swagger
annotations, the Mongoose schema and mapper, the base classes (`Entity`, `ValueObject`,
`Result`), the value objects from my field spec, and the first drafts of the unit and e2e
tests. This is exactly the code that is faster to generate-and-review than to type, and reviewing
it is cheap when the architecture around it is already decided.

## What my review caught in the AI's output

This is the part that matters. Generated code compiles and looks right far more often than it *is*
right; these are the issues I caught and corrected — the reason "read every file" is non-negotiable:

1. **Path aliases that wouldn't survive runtime.** The first pass used `@shared/*` / `@modules/*`
   aliases. `nest build` / `nest start` run plain `tsc`, which doesn't rewrite path aliases in the
   emitted JS, so `start:dev` would have crashed at runtime without extra tooling. I converted the
   whole codebase to relative imports so dev, prod, and tests all work with zero configuration.

2. **bcrypt's 72-byte truncation on refresh tokens.** Hashing the refresh JWT directly is subtly
   broken: bcrypt silently truncates past 72 bytes, and two refresh tokens issued close together
   share their first 72 bytes (same header + start of payload), which can cause false hash matches.
   I added a **SHA-256 pre-hash** before bcrypt so the token's full entropy is covered.

3. **Rotation that wasn't actually unique or testable.** Refresh tokens issued in the same second
   with the same payload are byte-identical, so "rotation" couldn't be verified and replay
   protection was weak. I added a unique **`jti`** per refresh token — guaranteeing a fresh token
   on every rotation and laying the groundwork for per-token revocation.

4. **An env-timing bug in the e2e suite.** `ConfigModule.forRoot` validates env the moment
   `AppModule` is *imported*, which (via a top-level `import`) happened before the test set its
   env. I set the env first and **dynamically import** `AppModule`, so config validation sees a
   fully-formed environment.

None of these throw an obvious error at author time — they're the kind of thing that surfaces in
production. Catching them is the difference between using AI well and shipping its mistakes.

## Verification — stated because I ran it, not because I assumed it

- `npm run build` — compiles clean (doubles as a typecheck).
- `npm test` — unit tests pass (value objects + the `RegisterUser` use case with mocked ports).
- `npm run test:e2e` — end-to-end tests pass against an in-memory MongoDB: sign-up, duplicate
  rejection, the protected route with and without a token, sign-in (right and wrong password),
  refresh-token rotation, and replay rejection of a rotated token. Logs confirmed the
  `authorization` header and password/token fields are redacted.
- **Manual end-to-end check** in a browser against a live Mongo: sign-up → protected page → logout
  → route-guard redirect → sign-in, plus live inline validation. All passing.

## What I'd do next in a real production setting

Called out so the trade-offs I made for scope are explicit, not accidental:

- A dedicated `sessions` collection (one hashed token + `jti` per device) for multi-device
  sessions and granular revocation — the refresh tokens already carry the `jti` for it.
- Move tokens to **httpOnly, Secure, SameSite cookies** to close the `localStorage` XSS surface;
  the single token-storage module means this wouldn't touch UI code.
- Email verification and password reset; tighter, per-route rate limits; and CI running
  lint + typecheck + both test suites on every push.
