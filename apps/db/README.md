# db

Data is stored in a single postgres database, but tables are modularised such
that different apps should never access each others data.

For example, `cms_pages` should only be accessed by apps that have the `cms`
prefix. **This is a rule that has no exceptions.**

## Creating a new table

Add a new migration in `/src/migrations` called `<XXXX>_create_table_<app-name>_<table-name>.sql`
where

| Segment      | Value                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `XXXX`       | If the highest number in the migrations directory is 0005, this should be 0006                                       |
| `app-name`   | The name of the app which may access the data. Should be the shortest prefix of all apps (eg. `cms`, not `cms-api`). |
| `table-name` | The name of the table which the migration will create.                                                               |

The content of the file should be all the necessary queries to create the table,
including any initial data.

Once the file has been created, run `npm run db-migrate` to apply the data.

## Suggested naming for migrations

| Segment                                             | Value                          |
| --------------------------------------------------- | ------------------------------ |
| `<XXXX>_update_table_<app-name>_<table-name>.sql`   | Update table structure or rows |
| `<XXXX>_populate_table_<app-name>_<table-name>.sql` | Insert table data              |
