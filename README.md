# Axivers storefront

The Next.js App Router serves [axis.axivers.com](https://axis.axivers.com). Install with `npm ci`, configure `.env.local` using `.env.example`, then run `npm run dev`.

## Published content

Set the server-only variable below in `.env.local` and Vercel Production.

```dotenv
AXIVERS_ADMIN_ORIGIN=https://admin.axivers.com
```

For an isolated development session, point it at the local editor origin such as `http://127.0.0.1:3087`, restart Next.js, save locally in the editor, and reload the storefront page. Changing an environment variable requires restarting the server or redeploying on Vercel. Publishing content to the configured origin only requires a storefront refresh.

Each page uses `lib/storefront/server.tsx` to request its document and the shared documents in parallel. The server uses a public GET to `/api/content?page=<id>` without credentials. It deduplicates requests within the render and disables persistent fetch caching. The admin project and its credentials are unnecessary at runtime. Store settings, inventory, pricing, and transactions still use the existing commerce services.

A valid schema 1 response replaces its entire document. Missing sections, fields and items stay absent. An enabled section with empty fields can still represent a functional control. The server projects the bundled defaults for individual documents only when configuration is missing or invalid, a request fails or times out, or validation fails. During client navigation a previously loaded valid document takes precedence over this fallback.

The main element has `data-content-source="admin"` when all server requests succeeded. A value of `fallback` indicates at least one request needed recovery. Check the configured origin and public endpoint before changing the bundled defaults.

## Verification

- `npm run test:storefront` checks the registry, projection, visibility fixtures, and shopping controls. Set `CHECK_PUBLIC_CONTENT=1` to include a read-only validation of all deployed admin documents.
- `node scripts/verify-storefront.cjs` checks each published storefront route for a successful, uncached render using admin data. Supply a local origin as the first argument to check a running production build locally.
- Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` before deployment. Use `npm start` to serve the production build.

Keep the schema and defaults in `lib/storefront` and the registry coverage in `scripts/storefront-bindings.json` in sync with changes to the public contract. Use local data for visibility tests and never publish fixtures.
