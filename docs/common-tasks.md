# Common tasks

## Upgrading deps

Most dependencies can be upgraded by merging dependabot releases.

However, some migrations may require user intervention. If so, the following scripts can be run manually:

| Dep                     | Command                                                                   |
| ----------------------- | ------------------------------------------------------------------------- |
| nx                      | `npx nx migrate latest`                                                   |
| internal-ui storybook   | `npx storybook@latest upgrade --config-dir=libs/internal-ui/.storybook`   |
| storefront-ui storybook | `npx storybook@latest upgrade --config-dir=libs/storefront-ui/.storybook` |

## Adding deps

New deps can be added via `npm`:

```sh
npm i package-name

# update packages inside the dev containers
npm run stop
npm run build
npm run dev

# update packages inside the prod containers
npm start -- --build
```

## Database migrations

You can reset the database to a fresh state with `npm run db:reset`.

If you need to alter the database, create a new migration script in `apps/db/src/migrations` and then run `npm run db:migrate`.

### Creating a new table

Add a new migration, `<XXXX>_create_table_<app-name>_<table-name>.sql`

| Segment      | Value                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `XXXX`       | If the highest number in the migrations directory is 0005, this should be 0006                                       |
| `app-name`   | The name of the app which may access the data. Should be the shortest prefix of all apps (eg. `cms`, not `cms-api`). |
| `table-name` | The name of the table which the migration will create.                                                               |

The content of the file should be all the necessary queries to create the table,
including any initial data.

### Suggested naming for migrations

| Segment                                             | Value                          |
| --------------------------------------------------- | ------------------------------ |
| `<XXXX>_update_table_<app-name>_<table-name>.sql`   | Update table structure or rows |
| `<XXXX>_populate_table_<app-name>_<table-name>.sql` | Insert table data              |

## Syncing the workspace

Velo and its dependencies use code-gen to reduce the effort of maintaining a
large codebase. Most of these tasks can be run together in a single command,
`npm run sync`.

You should sync the workspace every time you

- Create a new app or lib
- Import a lib into another app or lib for the first time
- Edit a translation file
- Edit a .env file

This will ensure that generated files remain in sync with your changes.

## Creating a new app or lib

The best way to create a new app or lib is to copy a pre-existing one with similar characteristics, edit the name `package.json` and then run `npm run sync` followed by `npm i`.

Sometimes docker containers can fall out of sync when new packages are introduced. Delete `node_modules` inside any container and then restart to fix.

## Updating translations

There are two ways to update a translation: either edit `libs/i18n/src/data` and then run `nx run i18n-scripts:down` OR edit a translation file in the `libs/storefront-ui` and then run `nx run i18n-scripts:up`.

## Managing environment variables

If you need to create a new environment variable, add it to `libs/env/src/envSchema.ts` and then run
`npm run sync`. You can either manually update your .env files, or delete them beforehand and
let the sync script regenerate them for you.
