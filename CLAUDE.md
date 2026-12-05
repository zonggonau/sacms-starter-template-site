# CLAUDE.md

Next.js 16 (App Router) starter that is the **base system for a SaCMS site**.
It connects to the default SaCMS schema out of the box and ships no sample
content. UI text is Indonesian; code comments are English.

The base is exactly four parts (decision memo: `docs/memos/sistem-dasar-sacms.md`):
1. Automatic connection via the env SaCMS injects on deploy.
2. Theme and identity from the `site-settings` Single Type.
3. `homepage` renderer (`page-sections` + `seo-settings`).
4. Member auth (register, login, logout) via SaCMS Members, landing on the `/dashboard` member panel.

A Single Type / page editor is **not** base (the old one was removed with the git history): site-settings,
homepage and Components are edited only in CMS Studio. `/dashboard` reads every collection and gives
managers (`canManage()`) create, edit and delete for collection entries only; other members only read.

Tag cache and webhook revalidation exist only as an opt-in module (`SACMS_CACHE=1`, `lib/sacms/cache.ts`,
`app/api/revalidate`); with it off, every read is `no-store`.

## Commands

- `npm run dev` — dev server on port 3000
- `npm run typecheck` / `npm test` / `npm run build` — run all three before calling work done; deploys require a passing build
- `npm test` is `node --test` on `test/**/*.test.ts` (Node 22.18+ runs TypeScript directly; no test dependencies). Tests import `src/` files by relative path with the `.ts` extension, so only test modules without `@/` imports or `server-only`. `test/` is excluded from `tsconfig`.

For rendering, run `next start` against SaCMS (or a small mock of `/api/public/<tenant>/…`) and check pages.

## Where things live

- `sacms/schema.json` — Default Starter Schema (118 Components, 42 allowed blocks, two Single Types, zero Content Types). Check `test/schema.test.ts` for dependency order and renderer coverage.
- `src/lib/config.ts` — Single Type slugs; `authEnabled()`.
- **Auth switch:** site-settings → `enable_auth` (boolean, off unless `true`). Off: no "Masuk" link; `/login`, `/register`, `/account`, `/dashboard/*` answer 404 and `login`/`register` actions refuse. Gate new auth features with `requireAuthFeature()` (`lib/auth/feature.ts`); `requireMember()` already calls it.
- `src/lib/env.ts` — all env reading. Accepts both starter names and the names SaCMS injects on deploy (`NEXT_PUBLIC_SACMS_API_URL`, `NEXT_PUBLIC_SACMS_TENANT`, `SACMS_API_KEY`).
- `src/lib/sacms/content.ts` — reads (`getSingle`), return `ok | empty | error`. Fetch options come from `readOptions()` in `src/lib/sacms/cache.ts`: `no-store` by default, tag `sacms` when `SACMS_CACHE=1`.
- `src/lib/auth/session.ts`, `src/lib/auth/shared.ts`, `src/proxy.ts` — member sessions (httpOnly cookies) and token refresh. `proxy.ts` guards `/dashboard/*` and `/account/*`; `safeNextPath()` falls back to `/dashboard`.
- `src/app/(dashboard)/`, `src/components/dashboard/` — member panel after login (layout modelled on the shadcnstudio admincn template: shadcn Sidebar, sticky header with breadcrumb + theme + profile menu, `max-w-[90rem]` content, footer). It shows **collections only** (no Single Types, no Components): `src/lib/sacms/collections.ts` finds every Content Type at runtime from the workspace's `openapi.json` (`/content/<slug>` paths; `<Type>Input` schema = writable fields) and counts entries, so a new collection appears in the sidebar with no code or env change. Pages: `/dashboard` (collection cards + totals, empty state when the workspace has none), `/dashboard/koleksi/<slug>` (entries newest first, filter `?status=`, paginated with `?p=`; unknown slug → 404), `/dashboard/koleksi/<slug>/baru`, `/dashboard/koleksi/<slug>/<id>` (edit + delete), `/dashboard/akun`. CRUD: `src/app/(dashboard)/actions.ts` (`createEntry`, `updateEntry`, `deleteEntry`) builds forms from the collection's OpenAPI input schema (`collectionFields()`, `components/dashboard/entry-form.tsx`); every action re-checks `requireMember` + `canManage()` (`lib/auth/admin.ts`: `SACMS_ADMIN_EMAILS`, `SACMS_ADMIN_ROLES` default `admin`; in development with both unset every member may manage, never in production) and writes with `getSacmsAdmin()` (`lib/sacms/admin.ts`, outside the locked `client.ts`) (`SACMS_ADMIN_TOKEN`, else the read token). Managers switch between PUBLISHED and DRAFT (the API takes one status per request; `status=ALL` from openapi.json is rejected with 400), others only see PUBLISHED. Update sends untouched input fields back unchanged. The token from `sync_dev_env` can create and update but has no `delete` permission (403 "API token lacks delete permission"). Relation fields appear as checkboxes: openapi.json does not name the target, so it is the collection named like the field (`kategori` → `categori`, `withChoices()`); relations without such a match stay hidden and are kept on update. No fake data. `/account` permanently redirects to `/dashboard/akun`. New dashboard routes need `npx next typegen` (or a dev/build run) before typecheck sees them in `typedRoutes`.
- `src/components/sacms/sections.tsx` — homepage renderer: `BLOCKS` maps each `__component` to a renderer: `BASE_BLOCKS` and `EXTRA_BLOCKS` together cover the default block list; `Shell` applies `section-settings` (enabled, anchor_id, surface, width, spacing).
- `src/components/sacms/blocks/` — one renderer per global SaCMS Component (`shared.tsx` helpers, `content.tsx`, `organization.tsx`, `collections.tsx`). Built only from shadcn + theme tokens.
- `src/lib/sacms/feed.ts` — `collection-feed` reader for list blocks (`manual | ok | empty | error`), plus search/filters/pagination (`filterManual` for hand-picked items). URL params are per block: `b<i>-q`, `b<i>-p`, `b<i>-f-<field>`.
- `src/lib/sacms/site.ts` — site-settings in the default SaCMS model: `siteIdentity()` (brand → brand-identity, with the old flat `brand-name`/`tagline`/`logo`/`favicon` as fallback), `resolveSiteUrl()` (env `SITE_URL`, else `site_url`), `siteLocale()` (optional `default_locale`, default `id`), `titleTemplate()` (`seo_title_template`), `siteSeo()` (site-wide `seo`), `siteLabels()` (`accessibility`), `settingsWarnings()` (values the starter ignored; shown in development only by `layout/settings-hints.tsx`). `resolveSiteUrl()` skips placeholder hosts (example.com, .test, localhost) from `site_url`. `brand_name` is the JSON-LD Organization name; `site_name` is the site's name. Read site-settings through these, never by raw field name.
- `src/lib/sacms/pages.ts` — `pages` Content Type, served at `/<slug>` by `(site)/[collection]/page.tsx` when the segment is not a detail type. SaCMS stores `page_sections` as `page-sections`; read it with `pageSections()`.
- `src/lib/sacms/search.ts`, `src/app/(site)/cari/page.tsx` — `/cari` searches `pages` and the detail types (`?search=`); labels from site-settings → search. Tell editors to set search → action_path to `/cari`.
- Theme hooks added for the default model: `.cms-reading` (RichText, reading_max_width), `.cms-grid` (gridCols, grid gaps); tokens `--success/--warning/--info` (+ `-foreground`) in globals.css and the palette.
- Header menu (`layout/site-header.tsx`, `layout/mobile-menu.tsx`, tree in `src/lib/menu-tree.ts`): brand row (logo, name up to two lines, tagline, search, action, theme) and, from `lg`, a separate menu row with a full-width mega menu; below `lg` an accordion in a Sheet. Three levels: `menu` → `children` (column headings) → `mega_menu` groups whose `heading` equals a level-2 label (case and spacing ignored); unmatched groups become their own dropdown.
- `src/components/sacms/layout/` — site-settings → `header`, `footer`, `search` (header search box), `accessibility`; `cookie-notice` (cookie-notice-copy; `preferences_label` adds a settings panel, reopened from the footer via the `COOKIE_PREFERENCES_EVENT` window event); optional fields outside the default model: `language_switcher`, `default_locale`. Empty fields fall back to site name + member link + theme toggle.
- `src/lib/sacms/forms.ts`, `src/app/_actions/forms.ts` — contact (form-section) and newsletter submissions as DRAFT entries. A contact `form_key` is accepted only if an editor published it on a form-section block; the newsletter target is `SACMS_NEWSLETTER_TYPE`. Writer token: `SACMS_FORM_TOKEN`.
- `src/components/sacms/blocks/detail.tsx` — `DETAIL_BLOCKS` for detail pages (article byline/notes, product/service detail, breadcrumb, sidebar, search box, language switcher).
- `src/app/[collection]/page.tsx`, `src/app/[collection]/[slug]/page.tsx`, `src/lib/sacms/entries.ts`, `src/components/sacms/entry-view.tsx` — list and detail pages for Content Types in `SACMS_DETAIL_TYPES` only (others 404). Detail Components are recognised by shape; plain fact fields (starts_at, venue, event_mode, online_url, price_label, availability, file, website, contact, point, action) render in `EntryFacts`.
- `src/lib/sacms/forms.ts` — `publishedFormKeys()` collects form_keys from the homepage, site-settings and every published page.
- `src/lib/cookie-names.ts` — cookie names shared by server and client. Never import a constant from a `"use client"` file into a server component (it becomes a client reference, not the value).
- `src/lib/theme/brand.ts` — site-settings brand colors → shadcn CSS variables; color mode and the visitor's `theme` cookie.
- `src/lib/theme/settings.ts` — site-settings → `theme` (SaCMS `theme-settings` Component: palettes, fonts, sizes, layout, button/card/input/media style, motion) → unlayered CSS. Empty fields emit nothing, so the template look stays. Hooks it targets: `.site-container`, `.page-sections`, `.cms-block`, `data-slot="button|card|card-title|card-description|input|media"`.

## UI

- Every shadcn/ui component is installed in `src/components/ui` (`npx shadcn@latest add --all`). Build views from them; do not hand-roll a button, card, form field, empty state, menu or accordion.
- `dark:` is a custom variant in `globals.css` that follows `data-theme` and the device, not a `.dark` class. Keep the two dark token blocks in `globals.css` identical.
- Re-running `shadcn add --overwrite` rewrites `globals.css` and the UI files: re-check the dark variant and the token blocks afterwards.

## Folder rules

- `lib/sacms/` = everything that talks to SaCMS; `lib/auth/` = member sessions; `lib/theme/` = theme → CSS; `lib/` root = small shared helpers only.
- `components/sacms/` renders SaCMS data (blocks, layout, forms); `components/site/` is site chrome not driven by the CMS; `components/ui/` is shadcn only.
- In `app/`, a folder that is not a route starts with `_` (`_actions`). Add a route group only when a set of routes needs its own layout.
- Layouts: `app/layout.tsx` is global (html, theme CSS, fonts, JSON-LD, skip link, cookie notice) and renders no `<main>`. `(site)/layout.tsx` adds header, `<main id="main">` and footer; `(auth)/layout.tsx` (login, register) has no header or footer. Every group layout must render `<main id="main">` for the skip link. A new public page goes in `(site)/`.
- In Next 16.4, `notFound()` from a page answers 404 + noindex with an empty HTML shell; the 404 UI renders on the client from the payload. Only unmatched URLs get a server-rendered `app/not-found.tsx`. This is framework behaviour (reproduced in a bare app), not a bug in the layouts.

## Rules

- **No sample or placeholder content anywhere in code.** Empty fields render empty; missing Single Types render the empty state.
- **Keep the base to the four parts.** New features go in as optional modules, not into the base.
- **Three read outcomes stay distinct.** Never render an error as empty. A 404 for a Single/Content Type means "not created in this workspace" → `empty`. A record with only system keys (`publishedAt`, `updatedAt`…) is empty.
- **Tokens stay server-side.** `lib/sacms/client.ts`, `lib/auth/session.ts`, `lib/sacms/content.ts` import `server-only`. Never prefix a token with `NEXT_PUBLIC_`.
- **richText is HTML: render only through `<RichText>`** (sanitize-html via `lib/sanitize.ts`; no jsdom, so it runs on any Node host). Markdown goes through `<Markdown>`. Short fields (textarea, and any text field shown as prose) go through `<CmsText>` (`components/sacms/cms-text.tsx`): the SaCMS editor can store a textarea as HTML (`<p>…&nbsp;…</p>`), and CmsText renders HTML, Markdown or plain text safely inside a `<p>`. Use `hasText()` for "is it filled" checks and `plainText()` (`lib/sanitize.ts`) for `<meta>`, alt/title attributes and search summaries; never `str()` for these. CMS links go through `safeHref` (no `javascript:`). Theme values reach CSS only after validation in `lib/theme/brand.ts` / `lib/theme/settings.ts` (strict hex, clamped numbers, fixed select lists, font names `[A-Za-z0-9 ]`).
- **When you add a section renderer, add its slug to `allowedComponents` in `sacms/schema.json`** (and its nested Components), so template and frontend stay in step.
- **Do not add a root `app/loading.tsx`.** Streaming forces HTTP 200, which breaks real 404s and redirects.
- Next 16 specifics: `proxy.ts` (not middleware), `error.tsx` receives `retry` (not `reset`). Bundled docs: `node_modules/next/dist/docs/`.
- `typedRoutes` is on: a runtime href (CMS link, query string, `?next=`) goes through `toRoute()` in `lib/route.ts`, and only after `safeHref` / `safeNextPath`. Internal routes stay literal so typos fail the typecheck.
- `reactCompiler` is on: do not add `useMemo` / `useCallback` by hand.
- Each homepage block is wrapped in `BlockBoundary` (`catchError`). Keep it when you change `Sections`.
- No Cache Components / `"use cache"`: `cacheComponents` is a build-time switch for the whole app and would make every read cached. Caching stays the env-gated Data Cache module (`lib/sacms/cache.ts`).

## Sample data

Never in code. Use the Starter-SaCMS MCP tools: `plan_sample_content` → `seed_sample_content` (PUBLISHED only in a demo workspace) → `verify_sample_batch`, and `clear_sample_batch` to remove it. The seeder skips any Single Type that already has a record, so seed into an empty demo workspace. SDK 2 and the public API have no locale: content is single-language.

## Distribution and deploying

Source of truth: GitHub `zonggonau/sacms-starter-template-site`, branch `main` (public, created 2026-11-28; the old repo `sacms-nextjs-starter` was deleted). Every template built by an AI agent or by hand starts from this branch. Commit and push only when the user asks. The SaCMS platform's official starter reads its source from the admin setting `SACMS_STARTER_VERCEL_PROJECT_ID`, which is currently unset; point it at a Vercel project linked to this repo so `create_website_template { starter: true }` uses it. The SaCMS catalog Website Template is `sacms-nextjs-starter-2` ("SaCMS Next.js Starter", schema template `sacms-nextjs-starter`), created from this folder's files on 2026-11-28 without `starter: true`, so its files are not locked: ship code changes with `update_website_template` (`changedFiles`, then `deployDemo`). `package-lock.json` is not in the bundle (over the 200 KB per-file limit); the demo installs from `package.json`. Demo: https://demo-e0f0101b1a13f914.sites.sacms.cloud. Do not deploy anywhere (Vercel, SaCMS hosting) unless the user asks for it explicitly. It runs on any Node host with Node >=20.19 (the CSS build needs require(esm) without a flag; CI checks 20.19 and 24); when deployed through SaCMS, the connection env is injected automatically.
