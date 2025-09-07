# Velo E-commerce Platform

Velo is an Nx monorepo containing a complete e-commerce platform with multiple applications: CMS, PIM (Product Information Management), and Storefront, each with corresponding APIs, plus a background worker system. The platform uses Docker Compose for local development with PostgreSQL, Redis, RabbitMQ, and Traefik reverse proxy.

Always reference these instructions first and fallback to search or bash commands only when you encounter unexpected information that does not match the info here.

## Working Effectively

### Bootstrap and Setup
- **Node.js Installation**: Download and install Node.js v20.18.1 (v22.18.0 has npm compatibility issues):
  ```bash
  wget https://nodejs.org/dist/v20.18.1/node-v20.18.1-linux-x64.tar.xz
  sudo tar -xf node-v20.18.1-linux-x64.tar.xz -C /usr/local --strip-components=1
  ```
- **Verify versions**: Ensure Node.js v20.18.1+ and Docker v28+
- **Install dependencies**: `npm ci` -- takes 4 minutes. NEVER CANCEL. Set timeout to 10+ minutes.
- **Sync workspace**: `npm run sync` -- takes 20 seconds. Generates environment files and syncs workspace.

### Build and Test Process
- **QA checks**: `npm run qa` -- runs lint, typecheck, and test for all projects. Takes 2 minutes 20 seconds. NEVER CANCEL. Set timeout to 10+ minutes.
- **Lint only**: `npm run lint` -- faster lint-only check
- **Type check only**: `npm run typecheck` -- TypeScript validation
- **Tests only**: `npm run test` -- unit tests for all projects

### Environment Configuration
- **Required files**: `.env.dev.local` and `.env.production.local` must exist before Docker operations
- **Default values**: If missing, create with minimal configuration:
  ```bash
  # .env.dev.local
  COMPOSE_PROFILES=infra,dev,docs
  COMPOSE_PROJECT_NAME=velo
  CUSTOM_UID=1000
  CUSTOM_GID=1000
  # ... (full configuration in libs/env/src/lib/envSchema.ts)
  ```

### Docker Development Environment
- **Infrastructure only**: `docker compose --env-file .env.dev.local --profile infra up -d` -- starts PostgreSQL, Redis, RabbitMQ, Traefik. Takes 30 seconds.
- **Full development**: `npm run dev` -- starts all services including applications
- **Stop services**: `npm run stop` -- stops all Docker services
- **Reset database**: `npm run db-reset` -- destroys and recreates database with migrations

## Known Issues and Workarounds

### Node.js Version Compatibility
- **Issue**: Node.js v22.18.0 (as specified in .nvmrc) has npm compatibility issues in some environments
- **Workaround**: Use Node.js v20.18.1 which works with minor warnings for @vitejs/plugin-react and sonda packages
- **Validation**: Always test with `node --version` and `npm --version` before proceeding

### Playwright Installation
- **Issue**: `npx playwright install` fails due to download restrictions in CI environments
- **Workaround**: For E2E testing validation, use `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` environment variable
- **Alternative**: Install only Chromium if needed: `npx playwright install chromium`

### Docker Build Limitations
- **Issue**: Full application Docker build fails due to Alpine package repository access restrictions
- **Workaround**: Test infrastructure services only with `--profile infra`
- **Development**: Use the init script in unrestricted environments: `npm run init`

### Init Script Behavior
- **Interactive prompts**: The init script requires user confirmation for destructive operations
- **Sudo usage**: Optional sudo for file ownership fixes in Docker environments
- **Branch switching**: Offers to switch to main branch if on different branch

## Critical Timing Information

**NEVER CANCEL builds or long-running commands. All timeouts should include significant buffers:**

- `npm ci`: 4 minutes (set timeout to 10+ minutes)
- `npm run sync`: 20 seconds (set timeout to 2+ minutes)  
- `npm run qa`: 2 minutes 20 seconds (set timeout to 10+ minutes)
- `npm run init`: 10-20 minutes depending on network (set timeout to 30+ minutes)
- Docker infrastructure startup: 30 seconds (set timeout to 5+ minutes)
- E2E tests: Variable (set timeout to 20+ minutes)

## Validation Workflows

### After Making Changes
1. **Always run**: `npm run qa` to ensure lint, typecheck, and tests pass
2. **For Docker changes**: Test infrastructure with `docker compose --env-file .env.dev.local --profile infra up -d`
3. **For E2E changes**: Run smoke tests with `npm run e2e:smoke` (requires Playwright setup)

### Complete Validation Scenario
After making code changes, validate with:
```bash
# 1. Install dependencies (if needed)
npm ci

# 2. Sync workspace
npm run sync

# 3. Run all quality checks
npm run qa

# 4. Test infrastructure services
docker compose --env-file .env.dev.local --profile infra up -d
docker compose --env-file .env.dev.local ps  # Verify all healthy
docker compose --env-file .env.dev.local down

# 5. For full validation (in unrestricted environments)
npm run init  # Interactive full setup
```

## Project Structure

### Applications (apps/)
- **cms**: Content Management System (React/Vite)
- **cms-api**: CMS API backend (NestJS)
- **pim**: Product Information Management (React/Vite)  
- **pim-api**: PIM API backend (NestJS)
- **storefront**: Customer-facing store (React/TanStack Router)
- **storefront-api**: Storefront API backend (NestJS)
- **storefront-worker**: Background worker (Node.js/RabbitMQ)
- **tests**: Playwright E2E tests
- **db**: Database migrations and utilities

### Libraries (libs/)
- **env**: Environment configuration and validation
- **helpers**: Shared utility functions
- **internal-ui**: Internal application components
- **storefront-ui**: Customer-facing components
- **i18n**: Internationalization utilities
- **nest-helpers**: NestJS shared utilities
- **rabbitmq**: Message queue utilities
- **tracker**: Analytics and tracking

## Common Tasks

### Repository Status Check
```bash
git --no-pager status && git --no-pager diff
```

### View Application URLs
```bash
# After starting dev environment, applications are available at:
# - Storefront: http://velo.localhost
# - CMS: http://cms.velo.localhost  
# - PIM: http://pim.velo.localhost
# - Traefik Dashboard: http://traefik.velo.localhost
# - PostgreSQL Admin: http://postgres.velo.localhost
```

### Debug Container Issues
```bash
docker compose --env-file .env.dev.local logs [service-name]
docker compose --env-file .env.dev.local ps
```

### Update Dependencies
```bash
npm update
npm run sync  # Always sync after dependency changes
```

Remember: This is a complex monorepo with strict dependency management. Always follow the sync → qa → test workflow after making changes.