# Bardahab Mining Corporation — Website

Monorepo for the corporate website: `apps/web` (Next.js), `apps/api` (Express), `packages/shared` (Zod schemas and types used by both).

See `docs/` for the SRS and system design documents this build follows.

## Stage 1 — Foundation

```
npm install
npm run dev:api    # http://localhost:4000/api/health
npm run dev:web    # http://localhost:3000
```

Requires a local MongoDB at `mongodb://127.0.0.1:27017/bardahab` (or set `MONGODB_URI` in `apps/api/.env`). The API starts and serves `/api/health` even if MongoDB is not reachable; it reports `"degraded"` until connected.

## Testing

```
npm run typecheck
npm test            # API tests, temporary database
npm run test:e2e    # builds, then browser tests in installed Chrome and Edge
```

## Before going live

1. Set the API values in `apps/api/.env.example` in the host's protected settings, with new random secrets and `NODE_ENV=production`.
2. Set `TRUST_PROXY_HOPS` to the number of proxies in front of the API, and check the inquiry limit on the real host.
3. On the live site only, set `SITE_INDEXABLE=true` before building the web app.
4. Run `npm run setup-db --workspace apps/api` once with a database account that may change collection rules.
5. Add a cloud storage provider in `apps/api/src/lib/storage.ts` (uploads currently go to local disk).
6. Schedule a daily `npm run backup --workspace apps/api -- <folder>`, stored away from the server and kept 30 days.
   Restore into an empty database with `npm run restore --workspace apps/api -- <folder>`.
