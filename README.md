# Auth Service (NestJS)

Simple authentication service built with NestJS and TypeORM.

Overview
- Central auth service: user store, JWT issuance (HS256), token blacklist, and employee sync via RabbitMQ.
- Short access tokens (default 15 minutes) with automatic refresh when near expiry.

Tech
- NestJS, TypeScript
- TypeORM, PostgreSQL
- RabbitMQ (amqplib)
- bcrypt, jsonwebtoken (HS256)

Environment
- Copy `.env.example` to `.env` and set values. Important variables:
  - `POSTGRES_URL` (e.g. `postgres://postgres:password@postgres:5432/authdb`)
  - `RABBITMQ_URL` (e.g. `amqp://guest:guest@rabbitmq:5672`)
  - `JWT_SECRET` (HMAC secret)
  - `BCRYPT_SALT` (e.g. `10`)
  - `PORT` (default `3000`)
  - `JWT_ACCESS_SECONDS` (default `900`)
  - `JWT_REFRESH_THRESHOLD_SECONDS` (default `300`)

Database migration
- SQL migration lives at `migrations/001_init_auth.sql` and creates the `auth` schema with `users` and `token_blacklist` tables. It enables `pgcrypto` for UUIDs.
- Run directly with `psql` or using the included npm scripts (build first, then TypeORM CLI):

```powershell
npm run migration:run
```

Run locally

```powershell
npm install
npm run start:dev
```

Docker (quick)

```powershell
# start DB + RabbitMQ
docker-compose up -d postgres rabbitmq
# build and run service
docker-compose up --build auth-service
```

Endpoints (JSON)
- POST `/auth-service/login` — body: `{ "email": "...", "password": "..." }`
  - Response: `{ accessToken, tokenType: 'Bearer', expiresIn, jti }`
- POST `/auth-service/refresh` — body or Authorization header with token
  - Returns rotated token `{ refreshed: { accessToken, tokenType, expiresIn, jti } }`
- POST `/auth-service/revoke-token` — body: `{ jti, userId, reason }`
- POST `/auth-service/revoke-user` — body: `{ userId, reason }` (disables user and blacklists)
- POST `/auth-service/validate` — body or header with token
  - Returns decoded claims and may include `refreshed` token if auto-rotation occurred

Auto-refresh behavior
- Access tokens expire quickly (default 900s). During `/validate`, if remaining TTL <= `JWT_REFRESH_THRESHOLD_SECONDS` the service will rotate the token: it blacklists the old `jti` and emits a new token in `refreshed`.

RabbitMQ
- Configurable exchange and queue via env. Default consumer listens for employee create/update/deactivate/delete events and upserts or deactivates users accordingly.

Blacklist strategy
- Token-level: entries in `auth.token_blacklist` keyed by `token_jti`.
- User-level: a `token_jti` like `user:<userId>` indicates all tokens for that user are invalid.

Troubleshooting
- If `findOne` returns null while data exists, verify:
  - `POSTGRES_URL` used at runtime matches the DB with data
  - Only one runtime DataSource is used by Nest; ensure `TypeOrmModule.forRoot(...)` and CLI `data-source.ts` share the same config
  - Entities are registered for the runtime (use explicit imports or correct `entities` globs for `dist`)
- Ensure the migration was applied and `CREATE EXTENSION IF NOT EXISTS pgcrypto;` has run for UUID functions.

Tests
- Basic Jest skeleton exists. Run with:

```powershell
npm test
```

If you want, I can:
- Switch entity registration to explicit imports to avoid src/dist glob issues
- Implement Redis cache for blacklist lookups
- Add refresh-token persistence (long-lived refresh tokens)

---
Simple, focused, ready for local debugging. Replace any env values and run migrations before starting.
# Auth Service (NestJS)

Overview
- Central authentication service for HRIS. Issues JWTs (HS256), maintains a user store and token blacklist, and consumes employee events from RabbitMQ to sync users.

Quick start

1. Copy `.env.example` to `.env` and update values.
2. Run Postgres migration:

```powershell
psql $env:POSTGRES_URL -f migrations/001_init_auth.sql
```

3. Start dependencies (docker-compose):

```powershell
docker-compose up -d postgres rabbitmq
```

4. Install and run locally:

```powershell
npm ci
npm run start:dev
```

Endpoints
- POST /auth/login
  - body: { "email": "...", "password": "..." }
  - success response: { "accessToken": "...", "tokenType":"Bearer", "expiresIn":900, "jti":"..." }

- POST /auth/refresh (scaffold)

- POST /auth/revoke-token
  - body: { "jti": "...", "userId": "...", "reason":"..." }

- POST /auth/revoke-user
  - body: { "userId": "...", "reason":"disable|delete|compromise" }

- POST /auth/validate
  - body: { "token": "Bearer ..." } or use Authorization header

RabbitMQ
- Connects to exchange `employee.events` and queue `auth.employee.status` with routing keys: `employee.created`, `employee.updated`, `employee.deactivated`, `employee.deleted`.

Database
- Migration: `migrations/001_init_auth.sql` creates `auth.users` and `auth.token_blacklist`.
- User admin 
INSERT INTO AUTH.USERS(EMPLOYEE_ID, EMAIL, PASSWORD_HASH, ROLE, ACTIVE)
VALUES ('fdbce858-4e92-4395-9a3e-0b36c96481b6', 'apoy@gmail.com', '$2b$10$Z38Rx7QQn/MUV/98xgM/F.99ZcH3zzk3bSwg4d9/6LJFSERUWItbm' ,'ADMIN', 'TRUE'); 

Security notes
- Passwords hashed with `bcrypt` (salt from `BCRYPT_SALT` env).
- JWT uses `JWT_SECRET` (HS256). To migrate to RSA, replace signing/verification with private/public keys and algorithm `RS256`.

Sample curl

Login:

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"user@example.com","password":"secret"}'
```

Validate:

```bash
curl -X POST http://localhost:3000/auth/validate -H "Content-Type: application/json" -d '{"token":"Bearer <token>"}'
```

