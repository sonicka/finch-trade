Finch-trade backend

Quickstart:

1. Use Node.js 22.13+ or 24+ (`nvm use` from the repository root).
2. cp .env.example .env && fill values
3. npm install
4. npm run migrate
5. npm run dev

`npm run migrate` applies pending files from `migrations/` and records them in
the `schema_migrations` table. It uses `DATABASE_URL_UNPOOLED` when configured,
falling back to `DATABASE_URL` for local setups. Run migrations explicitly
before starting the server; application startup does not create or modify the
database schema.

Migration `010_import_item_catalog.sql` reads its item data from the adjacent
`010_import_item_catalog.json` file. Keep the JSON and SQL migration together;
the migration runner substitutes the JSON for the migration's
`__ITEM_CATALOG_JSON__` token and applies both within the migration transaction.
Applied migrations are not rerun, so future catalog changes should use a new
migration and its corresponding JSON file.

Use `npm run migrate:status` to see which migration files are applied or
pending. Both commands use the direct database URL when it is configured.

The API limits JSON request bodies to 100 KB, and applies separate per-IP
limits to login (10 requests per 15 minutes) and signup (5 requests per
15 minutes), and password reset requests (5 requests per 15 minutes).
Configure `CORS_ORIGIN` as a comma-separated origin allowlist.
When running behind a reverse proxy, set `TRUST_PROXY_HOPS` to the number of
trusted proxy hops so rate limits use the client IP safely.

Password reset links are valid for one hour and can only be used once. Configure
`SMTP_HOST`, `SMTP_PORT`, and `EMAIL_FROM` in the backend environment to send
reset emails; set `SMTP_USER` and `SMTP_PASSWORD` when the SMTP server requires
authentication. Set `FRONTEND_URL` to the deployed frontend origin so links open
the correct app. Reset requests deliberately use the same response for existing
and unknown email addresses.

Shared account and item input limits are defined in the repository-level
`shared/src/constants/limits.js` module and used by both the backend and
frontend.

Build the backend Docker image from the repository root so the image includes
the shared module:

```sh
docker build -f finch-trade-be/Dockerfile -t finch-trade-be .
```

Notes:

- Server entry: src/server.js
- Database migrations: migrations/
- Add tests in the src/tests folder

Local demo data:

- After running `npm run migrate`, the app seeds two demo users so the trade matcher is immediately usable in a local fork.
- Demo account 1: `demo1@finchtrade.local` / `demo123`
- Demo account 2: `demo2@finchtrade.local` / `demo123`
- Their lists are intentionally built to overlap: `Maya` wants `Classic Diner Roller Skates` and offers `Classic Diner Sundae`; `Noah` wants `Classic Diner Sundae` and offers `Classic Diner Roller Skates`, creating a clear potential trade.
