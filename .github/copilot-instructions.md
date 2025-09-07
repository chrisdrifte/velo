# Copilot Instructions for Velo

## Commit messages

- Use the Conventional Commits spec.
- Format: <type>(<optional scope>): <short, imperative summary>
- Allowed types: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
- Summary ≤ 72 chars; body wrapped at ~72.
- Use `!` after type/scope or a `BREAKING CHANGE:` footer for breaking changes.
- No emojis.
- Examples:
  - feat(auth): add refresh token endpoint
  - fix(ui): correct button focus ring
  - refactor(core)!: remove legacy parser
  - docs: add contributing guide

## System Requirements

- **Node.js**: v22.18.0 (exact version specified in `.nvmrc`)
- **Docker**: v28+ required for container development
- **Package Manager**: npm (lockfile: `package-lock.json`)

### Bootstrap Commands

```bash
nvm use                    # Switch to Node.js v22.18.0
npm run init              # Initialize project (runs bash scripts/init.sh)
```

## Working Effectively

### Quality Assurance Commands

```bash
npm run lint              # ESLint across all projects (43s)
npm run typecheck         # TypeScript checking (1m 11s)
npm run test              # Unit tests with Vitest (18s)
npm run qa                # Combined lint+typecheck+test (3.6s with caching)
npm run sync              # Sync environment and i18n files (18s)
```

**⚠️ NEVER CANCEL** builds/tests early - they use caching and subsequent runs are much faster.

### Docker Development Environment

```bash
npm run build             # Build all Docker images
npm run dev               # Start dev environment with hot reload
npm run start             # Start production environment
npm run stop              # Stop all services and cleanup
```

### Database Management

```bash
npm run db-reset          # Reset database (drops volume, rebuilds)
npm run db-migrate        # Run migrations only
```

## Validation & Testing

### Pre-Push Validation

The repository has Husky pre-push hooks that run:

1. `nx affected --base=<base> --target=lint --parallel=3`
2. `nx affected --base=<base> --target=typecheck --parallel=3`
3. `nx affected --base=<base> --target=test --parallel=3`

Where `<base>` is determined by branch availability: `main` → `origin/main` → `HEAD~1` → `HEAD`

### Manual Test Scenarios

```bash
npm run e2e               # Full E2E test suite
npm run e2e:smoke         # Smoke tests only (@smoke tagged)
npm run playwright        # Run Playwright directly
```

### Development URLs (Docker Dev Environment)

- **CMS**: http://cms.velo.localhost
- **CMS API**: http://cms-api.velo.localhost
- **CMS API Spec**: http://cms-api.velo.localhost/swagger-json
- **PIM**: http://pim.velo.localhost
- **PIM API**: http://pim-api.velo.localhost
- **PIM API Spec**: http://pim-api.velo.localhost/swagger-json
- **Storefront**: http://velo.localhost
- **Storefront API**: http://storefront-api.velo.localhost
- **Storefront API Spec**: http://storefront-api.velo.localhost/swagger-json
- **Storefront Worker**: (background service)
- **Database Management**: http://postgres.velo.localhost
- **RabbitMQ Management**: http://rabbitmq.velo.localhost
- **Redis Management**: http://redis.velo.localhost
- **Traefik Dashboard**: http://traefik.velo.localhost
- **Docs**: http://docs.velo.localhost

## Project Structure

### Applications (`apps/`)

- **cms**: Content Management System (React + TanStack Router)
- **cms-api**: CMS Backend API (NestJS)
- **db**: Database migrations and schemas
- **pim**: Product Information Management (React + TanStack Router)
- **pim-api**: PIM Backend API (NestJS)
- **storefront**: Customer-facing e-commerce site (Remix)
- **storefront-api**: Storefront Backend API (NestJS)
- **storefront-worker**: Background job processor (Node.js + RabbitMQ)
- **tests**: E2E tests (Playwright)

### Libraries (`libs/`)

- **cms-events**: Event definitions for CMS
- **env**: Environment configuration utilities
- **env-scripts**: Environment file generation
- **env-types**: TypeScript types for environment
- **helpers**: Shared utility functions
- **i18n**: Internationalization core
- **i18n-config**: i18n configuration
- **i18n-react**: React i18n components
- **i18n-scripts**: i18n file management
- **internal-layouts**: Admin panel layouts
- **internal-ui**: Shared admin UI components
- **nest-helpers**: NestJS utilities
- **pg-helpers**: PostgreSQL utilities
- **puck-config**: Puck CMS configuration
- **puck-helpers**: Puck CMS utilities
- **rabbitmq**: Message queue client
- **storefront-ui**: Customer-facing UI components
- **tracker**: Analytics tracking core
- **tracker-react**: React analytics components

## NX Commands

### Targeted Operations

```bash
nx run <project>:<target>                    # Run specific target
nx run-many -t=<target>                      # Run target for all projects
nx affected --base=<base> --target=<target>  # Run for affected projects only
nx graph                                     # View dependency graph
nx show project <project>                    # Show project details
```

### Common Targets

- `build`: Build the project
- `lint`: Run ESLint
- `typecheck`: Run TypeScript compiler checks
- `test`: Run unit tests (Vitest)
- `e2e`: Run E2E tests (Playwright)
- `dev`: Start development server
- `storybook`: Start Storybook (for UI libraries)

## Common Issues & Solutions

### Node.js Version Issues

- **Problem**: "Class extends value undefined is not a constructor or null"
- **Solution**: Ensure Node.js v22.18.0 is active (`nvm use`)

### Docker Build Issues

- **Problem**: Build failures or permission issues
- **Solution**: Check Docker version (v28+), verify `.env.dev.local` exists

### Playwright Issues

- **Problem**: Browser download failures in restricted environments
- **Solution**: Use `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` or run tests in Docker

### Permission Issues

- **Problem**: File permission errors in Docker
- **Solution**: Check `CUSTOM_UID` and `CUSTOM_GID` environment variables

### Dependency Issues

- **Problem**: Module not found errors
- **Solution**: Run `npm ci` to ensure clean install of exact versions

## CI/CD Integration

### GitHub Actions Workflow

- **File**: `.github/workflows/ci.yml`
- **Triggers**: Push to main, PR events
- **Steps**: Install → Lint → Typecheck → Test → E2E → Build

### Environment Variables Required

```bash
CUSTOM_UID=1000           # Docker user ID
CUSTOM_GID=1000           # Docker group ID
NODE_ENV=development      # Environment mode
```

## Performance Notes

### Build Times (with proper caching)

- **npm install**: ~4 minutes (first time)
- **npm run lint**: ~43 seconds
- **npm run typecheck**: ~1 minute 11 seconds
- **npm run test**: ~18 seconds
- **npm run qa**: ~3.6 seconds (cached)
- **npm run sync**: ~18 seconds

### Timeout Specifications

- **Linting**: 120 seconds minimum
- **Type checking**: 180 seconds minimum
- **Testing**: 180 seconds minimum
- **E2E tests**: 600 seconds minimum
- **Docker builds**: 300 seconds minimum

## Debugging

### Bundle Analysis

```bash
nx run <app>:build --analyze        # Generate bundle analysis
```

### E2E Debugging

```bash
npm run playwright -- --headed     # Run with browser visible
npm run playwright -- --debug      # Run with debugger
```

### Log Access

```bash
docker compose logs -f <service>    # Follow logs for specific service
docker compose logs --tail=100     # Show last 100 log lines
```

### Development Tips

- Use `nx graph` to understand project dependencies
- Run `npm run sync` after environment changes
- Use `--parallel=3` for faster multi-project operations
- Always run QA commands before pushing to verify changes
- Check `.nx/cache` for build artifacts and caching information
- Use conventional commits (feat:, fix:, refactor:, test:, doc:, etc.)

## Critical QA Requirements

⚠️ **ALWAYS ensure `npm run qa` passes before pushing changes** - failed QA will cause Husky pre-push hooks to fail.

### Testing Conventions

- **NEVER use Jest** for new libraries - use Vitest instead
- Follow patterns from `libs/env-scripts` and `libs/i18n-scripts` for library testing setup
- Use implicit tasks with Vitest configuration in `vite.config.ts`
- Always include proper TypeScript configuration for tests in `tsconfig.spec.json`

### Unit Testing Rules

- **Unit tests should never rely on generated files** - Mock dependencies and test logic directly
- **Unit tests should always test code from one file** - Test file name should match source file (e.g., `someFunc.ts` → `someFunc.spec.ts`)
- **Use black box testing with mocking** - Test the public interface, mock file system and external dependencies
- **Write tests that tolerate implementation changes** - Focus on the most important positive/negative paths, not internal implementation details

### Code Quality Standards

- **Maximize readability and simplicity** - Prefer throwing errors to increasing code complexity
- **Use full variable names consistently** - Always use the same name for the same thing
- **Prefer more lines over "clever" shortcuts** - Code clarity is more important than brevity
- **Check for similar features before implementing** - Maintain consistency with existing codebase patterns
- **Prefer re-using existing approaches** - Don't reinvent patterns that already exist in the codebase

### NX Library Generation Rules

When generating new NX libraries:

- **DO NOT select Jest** as test runner - always choose Vitest
- Remove any Jest-related files (jest.config.ts, .spec.swcrc) immediately after generation
- Set up Vitest configuration following existing patterns
- Update tsconfig.spec.json to use Vitest types instead of Jest types

### Documentation Standards

- **DO NOT create README.md files** in individual library directories
- Document libraries properly in `/docs` directory
- Follow existing documentation patterns and update `_sidebar.md`
- Remove any auto-generated README or EXAMPLES files from NX generators

## Icons Library

The project includes a modern, tree-shakeable React icon library:

- **`@velo/icons`** - React icon components with accessibility features
- **`@velo/icons-scripts`** - SVG-to-React generation pipeline using SVGR
- Features: TypeScript support, Tailwind compatibility, automatic optimization
- Commands: `nx run icons-scripts:sync` to generate new icons
- See `/docs/icons.md` for complete documentation

## Architecture Notes

This is an NX monorepo containing a full-stack e-commerce platform with:

- **Frontend**: React (CMS/PIM admin panels) + Remix (customer storefront)
- **Backend**: NestJS APIs with PostgreSQL + Redis + RabbitMQ
- **Infrastructure**: Docker Compose with Traefik reverse proxy
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Tooling**: ESLint, TypeScript, Husky, Storybook

The system follows microservices architecture with event-driven communication between services via RabbitMQ.
