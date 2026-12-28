# Bardahab Mining Corporation — Website

Monorepo for the corporate website: `apps/web` (Next.js), `apps/api` (Express), `packages/shared` (Zod schemas and types used by both).

The API is described in `docs/openapi.json`. The SRS and system design documents are held by Bardahab, outside this repository.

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

## Editing the website

Sign in at `/admin`. Each page has its own entry in the menu: change the text, pictures or sections, then **Publish**. Menu names, logos and footer links are under **Header & footer**; address, phone and desk emails under **Settings**.

Wording that is not part of a section is listed in `packages/shared/src/page-fields.ts`. To make a new text editable, add it there and read it in the component.

## Languages

Visitors choose English or Somali with the button at the top right of the header. Somali wording is in `apps/web/lib/i18n/so.ts`; staff correct or add it on the **Translations** screen. Have a native speaker review it, the legal pages most of all.

## Secrets

`.env` files are never committed. To keep an encrypted copy, run `npm run env:lock` and store `env.vault` somewhere safe, away from this computer. `npm run env:unlock` restores the files. The password cannot be recovered.

## Before going live

1. Set the API values in `apps/api/.env.example` in the host's protected settings, with new random secrets and `NODE_ENV=production`.
2. Set `TRUST_PROXY_HOPS` to the number of proxies in front of the API, and check the inquiry limit on the real host.
3. On the live site only, set `SITE_INDEXABLE=true` before building the web app.
4. Run `npm run setup-db --workspace apps/api` once with a database account that may change collection rules.
5. Add a cloud storage provider in `apps/api/src/lib/storage.ts` (uploads currently go to local disk).
6. Schedule a daily `npm run backup --workspace apps/api -- <folder>`, stored away from the server and kept 30 days.
   Restore into an empty database with `npm run restore --workspace apps/api -- <folder>`.
