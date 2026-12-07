# ZoabyFix Enterprise

ZoabyFix public website, customer portal, and protected staff workspace.

## Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Environment variables

Copy `.env.example` to `.env.local` and configure:

- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `SESSION_SECRET`
- `STAFF_EMAIL`
- `STAFF_PASSWORD`

Never commit real credentials or `.env.local` files.

## Production build

```bash
pnpm build
```

## Staff portal

The staff portal is available at `/staff/login`. Dashboard routes require a signed staff session.
