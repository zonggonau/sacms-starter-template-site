# AGENTS.md

Instructions for AI coding agents (Codex, Cursor, Copilot, Claude, ChatGPT, Antigravity…)
working in this repo.

1. Read **[README.md → "Untuk AI agent dan IDE: baca ini dulu"](README.md#untuk-ai-agent-dan-ide-baca-ini-dulu)**
   first. It answers: what this project is, where code goes, the default
   design, and what never to build.
2. Read **[CLAUDE.md](CLAUDE.md)** for full technical specifications (file map,
   rendering rules, Next.js 16 specifics).
3. Follow the workspace skill in **[.agents/skills/sacms-builder/SKILL.md](.agents/skills/sacms-builder/SKILL.md)**
   for component and single type workflows.

---

## Core Rules for All AI Agents & IDEs

### 1. Mandatory Shadcn UI/UX with Default Light and Dark Mode
- **All UI generation must use shadcn/ui** (new-york style, neutral base).
- **Default Light and Dark Mode is mandatory:** Every view, component, and page must automatically support and look seamless in both Light and Dark mode.
- **Strictly use semantic design tokens:**
  - Background & text: `bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`, `bg-popover`, `text-popover-foreground`.
  - Accents & status: `bg-primary`, `text-primary-foreground`, `bg-secondary`, `text-secondary-foreground`, `bg-muted`, `text-muted-foreground`, `bg-accent`, `text-accent-foreground`, `bg-destructive`, `text-destructive-foreground`.
  - Borders & focus: `border-border`, `ring-ring`.
- **NEVER hardcode colors:**
  - ❌ Do NOT use: `bg-white`, `bg-black`, `bg-slate-900`, `text-gray-800`, `#ffffff`, `#000000`.
  - Brand colors and styling are configured in SaCMS Dashboard → Site Settings → Theme, which the starter converts to CSS variables.
- **Build UI ONLY from `src/components/ui/`** (61 installed components). Never hand-roll custom buttons, cards, modals, or inputs.

### 2. Full Customization via SaCMS Components & Single Types
- **Customization by Components:**
  - Page layouts and sections are modular blocks driven by SaCMS Components (118 Global Components catalog).
  - New blocks go into `src/components/sacms/blocks/` (or `extra.ts`), must be registered in `src/components/sacms/sections.tsx`, and their slug **MUST be added to `allowedComponents` in `sacms/schema.json`**.
- **Customization by Single Types:**
  - Singleton pages or global data (e.g. `homepage`, `site-settings`, `about-us`, `contact-page`) are defined under `singles` in `sacms/schema.json`.
  - Register new slugs in `src/lib/config.ts`, fetch via `getSingle()` in `src/lib/sacms/content.ts`, and render under `src/app/(site)/`.

### 3. Additional Inviolable Rules
- **Website frontend only:** Next.js 16 App Router + SaCMS backend. No database, no ORM, no custom content API. The `/dashboard` member panel does CRUD on collection entries only, through the SaCMS API; Single Types, Components and the schema are edited in SaCMS.
- **Content rendering:** `richText` MUST use `<RichText>` (sanitized HTML), `markdown` MUST use `<Markdown>`, and short text/textarea MUST use `<CmsText>`.
- **No sample content in code:** Empty fields render empty. Missing models render `<EmptyState>`. UI text in Indonesian; code comments in English.
- **Done definition:** `npm run typecheck`, `npm test` and `npm run build` MUST all pass before marking any task complete.
- **Deployment:** Do not deploy, push, or merge unless the user explicitly requests it.
