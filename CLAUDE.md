# Referise — frontend (backend-connected)

## What this project is

Referise is a skills-first job portal: candidates build a profile and apply to jobs, recruiters post jobs and review applicants, companies manage their team, wallet and employment verification.

This repository is the **frontend that talks to the real backend and IAM** (central sign-in). Hari merges backend work here.

## Related projects

- **UI review copy** — `W:\Sarversh\iam_ui_review` (GitHub `sharonbabusharon/iam-ui-review`, branch `main`, live at https://iam-ui-review.vercel.app). Same screens on sample data, so Sarvesh can review the UI without a backend.
- **Backend (Go)** and **IAM** — separate services, not in this repository.

UI changes are made and approved in the review copy first, then ported here by hand. Never merge the two repositories or copy whole route files between them: this repository has API calls, server loaders and authorization that the review copy replaces with sample stores.

## Requirements

In `W:\Sarversh`: the job portal manual (main requirements), the system-level requirements for all portals, and the IAM PRD. Sarvesh's newer corrections come through chat and the review notes in `docs/`.

## Tech stack

- SvelteKit 2 with **Svelte 4** (not Svelte 5 runes)
- Plain JavaScript and CSS — no TypeScript, no CSS framework
- Node.js 22. `@sveltejs/adapter-node` by default (production runs behind Caddy/Cloudflare); `@sveltejs/adapter-vercel` when the `VERCEL` environment variable is set
- Settings come from `.env` (copy `.env.example`): `PUBLIC_IAM_BASE_URL`, `PUBLIC_IAM_APP_ID`, `PUBLIC_APP_BRAND`, `BACKEND_URL`, `PUBLIC_PRIVACY_EMAIL`

## Conventions

- `snake_case` for variables, functions, arguments, CSS classes and file names. Svelte components still need an uppercase first letter when imported (`import Job_card from './job_card.svelte'`).
- Formatting is Prettier (tabs, single quotes, 100 columns); `.prettierrc` is the same as the review copy. Stylesheets are already formatted. The Svelte and JavaScript files are not yet, so in-progress backend work merges cleanly: once nothing is waiting to be merged, run `npm run format` once and commit it on its own. After that, run `npm run format` before every commit; `npm run lint` checks it.
- Keep code simple. Prefer one clear component over clever abstractions.

## Where things live

```
src/
  hooks.server.js         CSRF origin check and security headers
  routes/                 pages (SvelteKit file routing)
    (portal)/             every page with the portal header and footer
    framework_api/        server proxies from the browser to the backend (add the session)
    auth/, login, signup  sign-in with IAM
  lib/
    server/               server-only code: backend_api.js, iam_api.js, session cookie, proxy
    portal/               components, API clients (*_api.js) and business rules for the portal
    auth/                 sign-in components
    ui_elements/          small shared UI pieces (buttons, alerts, text fields)
  styles/                 ALL global stylesheets (see below)
tests/                    node:test unit and integration tests
docs/                     review notes and decisions, newest dated files win
```

How data flows: a page calls a browser client in `src/lib/portal/*_api.js` → it calls a route under `src/routes/framework_api/` → that proxy adds the session and calls the backend through `src/lib/server/`. The backend owns the session; the browser only holds an opaque session cookie. `src/lib/session.js` asks the server on each check.

`*_rules.js` and `*_model.js` in `src/lib/portal/` are plain functions for business rules (privacy, pricing, job posting, profile ordering). They are unit-tested; put new logic there rather than inside components.

## Styles

Every global stylesheet is in `src/styles/` (imported with the `$styles` alias):

- `app.css` (+ `review_updates.css`) — loaded on every page by `src/routes/+layout.svelte`.
- `portal.css` — the entry for all portal pages. It imports the files in `src/styles/portal/` **in a fixed order; later files override earlier ones**, so keep the order.
- `landing.css` — home page only. `auth.css` — sign-in screens only.

What the files in `src/styles/portal/` mainly cover:

| File                                               | Covers                                                                       |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `portal.css`                                       | fonts, base elements, buttons, header, job cards                             |
| `portal_pages.css`                                 | page layouts: search, job details, profile, applications                     |
| `cobalt_pages.css`                                 | the cobalt theme applied to every page except home (`.cobalt_pages` wrapper) |
| `requirement_fields.css`                           | extra form fields and filter panel                                           |
| `workspace.css`                                    | dashboards, tables, forms, header dropdowns                                  |
| `refinements.css`                                  | later layout fixes for search, filters, posting analytics                    |
| `recruiter_first.css`, `profile_screening.css`     | recruiter-facing profile summary                                             |
| `applicants_workspace.css`, `mobile_workflows.css` | applicant review and phone layouts for workflows                             |
| `form_validation.css`                              | form error messages                                                          |
| `mobile_profile.css`, `desktop_profile.css`        | the current profile page (phone and desktop)                                 |

Rules for new styles:

- Style a single component inside that component's `<style>` block.
- Shared styles go into the existing file for that area. Do not add another "fixes" file on top.
- Avoid `!important`; it is how the older files ended up overriding each other.

## Checks before committing

```sh
npm run check:portal   # Svelte/JS type check, must be 0 errors
npm run test:portal    # unit tests
npm run test:auth      # sign-in tests
npm run build
```

Also open the changed pages at phone (390px) and desktop (1440px) width, signed in against a running backend.

## Things to keep in mind

- Privacy: a field hidden by the user must never reach a visitor's browser, not even blurred. Filter it on the server, not with CSS.
- DPDP Act data rights live in `src/lib/portal/privacy_rights.svelte`, the data download at `src/routes/(portal)/profile/my-data/+server.js`, and the 18+ confirmation on the consent page. `PUBLIC_PRIVACY_EMAIL` must be set on every deployment.
- Never put secrets or session IDs in `PUBLIC_*` variables or in URLs.
- The old `npm run check` (whole repo) reports many strict-typing warnings from older code; `check:portal` is the one that must pass.
