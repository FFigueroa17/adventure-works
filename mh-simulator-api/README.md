### Adventure Works API (Backend)

Backend API for Adventure Works S.A. de C.V. This repo powers the product’s own application API and integrates with the Adventure Works sample database (Sales domain).

This repository focuses on the product backend API only.

### Tech stack

- Node.js 20, TypeScript
- Express 5, Helmet, CORS, Morgan
- PostgreSQL (AdventureWorks sample DB)
- Prisma ORM
- Vitest, Supertest
- ESLint (Antfu config), Prettier-compatible formatting

### Domain scope (Sales)

Primary data comes from AdventureWorks (Sales area). Initial focus includes:

- Sales order headers and lines (e.g., `SalesOrderHeader`, `SalesOrderDetail`)
- Customers and products (read-first approach)

### Getting started

Prerequisites:

- Node.js 20+
- pnpm 9+
- PostgreSQL database with AdventureWorks data (or access to an instance)

Install dependencies:

```
pnpm install
```

Run in development:

```
pnpm run dev
```

Run tests:

```
pnpm run test
```

Lint:

```
pnpm run lint
```

### Environment & secrets

- Create `.env` locally (use `.env.example` as a template if present). Do not commit `.env`.
- In CI, prefer HashiCorp Vault via GitHub OIDC; fallback to GitHub Encrypted Secrets.
- Secrets must never be stored in plain text.

Vault (OIDC) outline:

1. Create a GitHub OIDC auth role in Vault limited by repository and environment.
2. Store required secrets (e.g., `DATABASE_URL`) in Vault KV; grant least-privilege policy.
3. Use `hashicorp/vault-action` in workflows to fetch secrets at runtime.

Database URL example (PostgreSQL):

```
DATABASE_URL="postgresql://APPUSER:CHANGE_ME@HOST:5432/adventureworks?schema=public&connection_limit=5&pgbouncer=true"
```

### Prisma & database

- Provider: PostgreSQL
- Introspection-first for leveraging AdventureWorks schema

Common commands:

```
pnpm run prisma:pull   # Introspect DB schema
pnpm run prisma:gen    # Generate Prisma Client
```

Notes:

- Prefer read-only queries initially while domain endpoints are defined.
- If you control schema changes, manage them outside this repo or add migrations cautiously.

### Available scripts

From `package.json`:

```
dev            # Start in watch mode
build          # Compile TypeScript
start          # Run compiled app
test           # Run tests
lint           # ESLint with fixes
typecheck      # TypeScript type checking
prisma:pull    # Prisma DB introspection
prisma:gen     # Prisma client generation
```

### API surface (initial)

- `GET /` Health/info
- `GET /api/v1/...` Namespaced routes (to be expanded for Sales domain)

### Security & CI

Workflows (see `.github/workflows/`):

- CodeQL (SAST) — `codeql.yml`
- Trivy repo/dependency scan — `security-trivy.yml`
- Gitleaks secret scan — `security-gitleaks.yml`

Acceptance criteria enforced by CI:

- CI fails on critical/high findings (Trivy) and any detected secret (Gitleaks)
- SARIF reports uploaded to GitHub Security; full reports attached as artifacts per PR
- Secrets pulled from Vault/GitHub Secrets; no plaintext secrets in repo

### Contributing

- Use conventional commits.
- Open PRs against `main`; all security checks must pass.
- Add JSDoc comments to exported functions/types and document any business rules.
