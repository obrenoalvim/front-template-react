English | [Português](README.pt.md)

# front-template-react

<img src=".github/social-preview.png" alt="front-template-react: React starter, ready to build on." width="860">

[![CI](https://github.com/obrenoalvim/front-template-react/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/front-template-react/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Production-ready front-end template: Vite + React 19, TypeScript, Tailwind CSS v4, a copy-in UI kit, i18n, dark mode, forms, and a reference CRUD example. Calls [back-template-fastapi](https://github.com/obrenoalvim/back-template-fastapi) directly from the browser over CORS. Sibling of `front-template-angular`, `front-template-vue`, and `front-template-sveltekit`: same checklist, different stack and architecture tradeoffs.

## Contents

- [Stack](#stack)
- [Architecture: SPA + CORS, not a BFF](#architecture-spa--cors-not-a-bff)
- [Project structure](#project-structure)
- [Getting started (Docker)](#getting-started-docker-recommended)
- [Getting started (without Docker)](#getting-started-without-docker)
- [Environment variables](#environment-variables)
- [Auth](#auth)
- [i18n](#i18n)
- [Example CRUD resource](#example-crud-resource)
- [SEO](#seo)
- [Testing](#testing)
- [CI/CD](#cicd)
- [Docker](#docker)
- [Scripts](#scripts)
- [Using this as a template](#using-this-as-a-template)
- [Design notes and gotchas](#design-notes-and-gotchas)

## Stack

- [Vite](https://vite.dev) + [React](https://react.dev) 19 + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- Copy-in UI kit (`src/components/ui`): Button, Input, Card, Dialog, sortable/paginated Table, built on [Radix UI](https://www.radix-ui.com) primitives and [tailwind-variants](https://www.tailwind-variants.org). Components you own and edit.
- [react-router](https://reactrouter.com) 7: locale-aware routes (`en` unprefixed, `pt` under `/pt/...`)
- [react-i18next](https://react.i18next.com): i18n, language switcher in the header
- Dark mode via a small `useTheme` hook + `localStorage` (no dependency)
- [sonner](https://sonner.emilkowal.ski): toast notifications for auth/form feedback
- [Zod](https://zod.dev) v4: validates env vars when Vite starts or builds (`env.schema.ts`); also backs every form schema (locale-aware error messages via i18next)
- [react-hook-form](https://react-hook-form.com) + Zod: schema-validated forms across login/register/account/notes
- `src/lib/api-client.ts`: the **only** thing that talks to back-template-fastapi, with one `ApiError` shape instead of scattered try/catch
- [zustand](https://zustand.docs.pmnd.rs): auth store (see [Architecture](#architecture-spa--cors-not-a-bff) for what's persisted and why)
- [TanStack Query](https://tanstack.com/query): cache/loading/retry for client-side data fetching (notes example)
- `/health` (served by nginx) for the Docker healthcheck
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com): unit/component tests
- [Playwright](https://playwright.dev): E2E for i18n switch and auth. Validation and failure-toast checks always run; register/login/notes CRUD run once a live backend is seeded (see [Testing](#testing))
- [oxlint](https://oxc.rs/docs/guide/usage/linter) + Prettier (with `prettier-plugin-tailwindcss`). oxlint is Vite's own scaffold default (Rust-based, fast); no ESLint here
- Husky + lint-staged: lint/format on commit
- Docker + docker-compose: static build served by `nginx-unprivileged`
- GitHub Actions CI: lint/unit/build, Docker image build, and a full E2E run against a real back-template-fastapi service
- SEO: dynamic per-page meta/OG/Twitter tags + canonical (`src/components/seo.tsx`, plain DOM API; no react-helmet needed for a client-only SPA), JSON-LD helper, `public/llms.txt`

## Architecture: SPA + CORS, not a BFF

Unlike `front-template-sveltekit` (which proxies every backend call through its own server and keeps tokens in httpOnly cookies), this is a **pure client-side SPA**. After the initial `nginx` response there is no server runtime at all, so there's nothing to run a BFF on. It calls `back-template-fastapi` **directly from the browser**, which is why that backend has `CORS_ORIGINS` configured (unlike the BFF-only `back-template-spring`).

Token storage tradeoff, documented rather than hidden:

- The **refresh token** is persisted to `localStorage` (`src/store/auth-store.ts`, zustand's `persist` middleware with `partialize`) so a page reload doesn't force a re-login.
- The **access token** is kept **in memory only**, never written to `localStorage`, and re-derived via a silent `POST /auth/refresh` call on app boot (`src/App.tsx`). This shrinks the XSS blast radius versus persisting both tokens (a stolen access token is only ever a few seconds old), but a stolen _refresh_ token is still fully usable until it's rotated or its TTL expires. There's no way around that in a pure SPA without a server-side session store.
- If you need the stronger guarantee (tokens never touch `localStorage`/JS-readable storage at all), that requires a BFF with httpOnly cookies; see `front-template-sveltekit` for that pattern.

## Project structure

```
src/
  App.tsx                  # routes (duplicated en/unprefixed + pt-prefixed), locale↔i18next sync, boot-time silent refresh
  main.tsx                  # providers: QueryClientProvider, BrowserRouter, Toaster
  components/
    ui/                       # copy-in kit, yours to edit
    site-header.tsx, language-switcher.tsx, locale-link.tsx, theme-toggle.tsx
    protected-route.tsx        # the single route guard used by every protected route
    seo.tsx, json-ld.tsx
  pages/
    home, login, register, forgot-password, reset-password, verify-email
    account, admin, notes         # protected
  lib/
    api-client.ts               # the only code that calls back-template-fastapi
    env.ts, locale.ts, jwt.ts, schemas.ts, utils.ts
  store/
    auth-store.ts                # zustand: tokens, user, login/refresh/logout
  i18n/
    config.ts, locales/en.json, locales/pt.json
tests/
  i18n.e2e.ts, auth.e2e.ts, notes.e2e.ts
```

## Getting started (Docker, recommended)

Requires a running `back-template-fastapi` with `CORS_ORIGINS` including this app's origin.

```bash
cp .env.example .env
docker compose up -d --build
```

App: [http://localhost:5174](http://localhost:5174).

## Getting started (without Docker)

```bash
cp .env.example .env   # point VITE_API_URL at your backend
npm install
npm run dev
```

## Environment variables

See `.env.example` for the full, commented list.

| Variable                                     | Required    | Purpose                                                                                                                     |
| -------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`                               | no          | Base URL of back-template-fastapi. Called directly from the browser, so this **is** public. Default `http://localhost:8082` |
| `VITE_SITE_URL`                              | no          | This app's own public URL, for canonical links and OG tags. Default `http://localhost:5173`                                 |
| `DOCKER_VITE_API_URL`/`DOCKER_VITE_SITE_URL` | Docker only | Baked into the JS bundle at **image build time** (Vite env vars can't change after the image exists)                        |

`env.schema.ts` validates `VITE_API_URL`/`VITE_SITE_URL` with Zod when `vite`, `vite build` or the tests load `vite.config.ts`; `src/lib/env.ts` only exposes the values.

## Auth

Full flow against FastAPI's `/auth/*` endpoints, called directly from the browser:

- `/register`, `/login`: email/password
- `/verify-email?token=...`, `/forgot-password`, `/reset-password?token=...`
- `/account`: change password, delete account (protected)
- `/admin`: example admin-only page, gated on `role` from the decoded access token (a UI hint only; `back-template-fastapi`'s `require_admin` dependency is the real check, re-validated server-side on every call)
- `src/components/protected-route.tsx`: the single route guard every protected route uses. **Does not** trigger its own token refresh (see [Design notes](#design-notes-and-gotchas) for why that used to be a real bug)
- `src/store/auth-store.ts`: silently refreshes the access token on app boot if a refresh token is present but no session is loaded yet

## i18n

Locales live in `src/i18n/locales/en.json` / `pt.json`. `en` is the default and unprefixed (`/login`); `pt` is prefixed (`/pt/login`). `src/App.tsx` renders the route tree twice (once per prefix) and syncs `i18next`'s active language to `location.pathname` on every navigation via `useEffect`. `src/components/locale-link.tsx` wraps react-router's `Link` to auto-prefix hrefs with the current locale; always use it instead of the router's own `Link` for internal navigation. `src/lib/schemas.ts` exports schema-**factory functions** (`loginSchema(t)`, not a static schema) so Zod error messages come from the current `i18next` instance, not baked in at module load.

## Example CRUD resource

`/notes` (`src/pages/notes.tsx`) is a full reference implementation: FastAPI's `/api/notes` → `apiFetch` → TanStack Query → a sortable/paginated `Table`. Copy this shape for your first real feature, then delete `/notes` once you don't need the reference.

## SEO

`src/components/seo.tsx` imperatively sets `document.title`, meta description, canonical link, and OG/Twitter tags per page via the DOM API directly (no `react-helmet-async` needed; there's no SSR here, so there's nothing a Helmet-style abstraction buys over `useEffect` + `document.head`). `src/components/json-ld.tsx` appends/removes a JSON-LD `<script>` per page. `public/llms.txt` gives AI agents/IDE tools a short, structured summary of the project. There's no server-rendered `sitemap.xml`/`robots.txt` here (a static SPA has no server to generate them from). For either, add a small build script that writes them into `public/` before `vite build`, or serve them as static files directly.

## Testing

- **Unit/component** (`npm run test:unit`): Vitest + Testing Library. `src/lib/schemas.test.ts` (pure validation logic) and `src/components/ui/table.test.tsx` (sort behavior) are the examples.
- **E2E** (`npm run test:e2e`): Playwright, `workers: 1` deliberately, because the backend rate-limits `/auth/login` and `/auth/register` to 5 req/min/IP; parallel workers would trip that limit and flake unrelated tests.
  - `tests/i18n.e2e.ts`: switches locale via the header, checks translated content and the URL prefix
  - `tests/auth.e2e.ts`: client-side validation and failed-login-toast always run (no backend needed); register/login-with-seeded-user run only when `E2E_TEST_EMAIL`/`E2E_TEST_PASSWORD` are set (see CI job below)
  - `tests/notes.e2e.ts`: create/edit/delete a note, gated the same way
  - `playwright.config.ts` reuses an already-running dev server locally (`reuseExistingServer`) or builds+starts one itself in CI

To run the gated tests locally: start back-template-fastapi with `CORS_ORIGINS` including `http://localhost:5173`, register a user, verify it (dev mode logs the verification token to the FastAPI console instead of emailing it), then `E2E_TEST_EMAIL=... E2E_TEST_PASSWORD=... npm run test:e2e`.

## CI/CD

`.github/workflows/ci.yml` runs three jobs on every push/PR:

1. **build**: `npm ci`, `npm audit`, lint (oxlint + Prettier), unit tests, `npm run build`
2. **docker**: builds the production image (`docker/build-push-action`, no push) to catch Dockerfile breakage early
3. **e2e**: checks out `back-template-fastapi` alongside this repo, brings it up via its own `docker compose` with `CORS_ORIGINS` pointed at the CI preview server, registers+SQL-verifies a test user, then runs the full Playwright suite against a built-and-previewed app

Dependabot (`.github/dependabot.yml`) checks npm, GitHub Actions, and the Dockerfile weekly.

## Docker

- `Dockerfile`: multi-stage (`deps` → `build` → `runtime`). The runtime stage is `nginxinc/nginx-unprivileged` serving the static `dist/` build; there's no Node runtime in the final image at all.
- `docker/nginx.conf`: SPA fallback (`try_files ... /index.html`) so client-side routes survive a hard refresh, `/health` for the healthcheck, long-cache headers for hashed assets.
- `docker-compose.yml`: a single `app` service. `VITE_API_URL`/`VITE_SITE_URL` are passed as **build args** (`DOCKER_VITE_API_URL`/`DOCKER_VITE_SITE_URL` in `.env`), not runtime environment; see [Design notes](#design-notes-and-gotchas).

## Scripts

| Script              | Purpose                      |
| ------------------- | ---------------------------- |
| `npm run dev`       | Start dev server             |
| `npm run build`     | Production build             |
| `npm run preview`   | Preview the production build |
| `npm run lint`      | oxlint + Prettier check      |
| `npm run format`    | Format with Prettier         |
| `npm run test:unit` | Vitest (unit + component)    |
| `npm run test:e2e`  | Playwright E2E               |
| `npm test`          | `test:unit` then `test:e2e`  |

## Using this as a template

1. Click "Use this template" on GitHub
2. Update `package.json` name and this README
3. `cp .env.example .env`, set `VITE_API_URL` to your backend (and add this app's origin to that backend's `CORS_ORIGINS`)
4. `npm install && npm run dev`
5. Delete `/notes` once you've copied its pattern for your own first feature
6. Add/remove locales in `src/i18n/locales/` + the `locales` array in `src/i18n/config.ts`

## Design notes and gotchas

- **Locale route duplication needs an explicit sync effect**: rendering the route tree twice (`/login` and `/pt/login`) makes both URLs resolve to a page, but nothing changes `i18next`'s active language just because the URL changed. A `useEffect` in `App.tsx` watching `location.pathname` and calling `i18n.changeLanguage()` is required, or `/pt/login` renders in English. This is the same class of bug as `front-template-sveltekit`'s missing `"url"` Paraglide strategy: locale-prefixed routing always needs _something_ to actively resolve the prefix into the i18n runtime's state. It's never automatic.
- **Two components independently refreshing the session raced each other**: the first cut had both `App.tsx` _and_ `ProtectedRoute` calling `refresh()` on mount. Since refresh tokens are rotated (the old one is deleted server-side the moment a new one is issued), the second concurrent call used an already-dead token and got rejected, wiping out the session that the first call had just successfully restored. Fixed by making `App.tsx` the single place that triggers a boot-time refresh; `ProtectedRoute` only _waits_ on that shared state and never calls `refresh()` itself.
- **A dialog's title must not equal a field's label**: the notes edit dialog originally reused the "Title" translation key for both the dialog heading (`<Dialog title="Title">`) and the note-title input's `<Label>`. Radix's `Dialog.Content` wires `aria-labelledby` to that heading, so the dialog's own accessible name became "Title" too, and `getByLabel('Title')` (and any screen reader) then found two matching elements. Give the container a distinct name (`notes_edit` = "Edit note") from any field label inside it.
- **`VITE_*` vars are compile-time, not runtime**: unlike `front-template-sveltekit`'s `$env/dynamic/private`, a Vite SPA inlines `import.meta.env.VITE_*` into the JS bundle at `vite build` time. The Dockerfile's `build` stage takes them as `ARG`s; changing them after the image is built does nothing. You have to rebuild.
