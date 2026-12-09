<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# STW DMG Calculator — Project Context & Agent Rules

## 1. Project Overview
**STW DMG Calculator** is a web application with two core functions for **Fortnite: Save the World (STW)**:
1. **Weapon Damage & DPS Calculator:** A clear, transparent calculator covering weapon rarity, level/star evolution (Ore vs. Crystal, Superchargers), element & elemental effectiveness matrix against husks, all 6 perk slots (including Crit Rating diminishing returns, conditional perk combos, and DoTs like Affliction), and F.O.R.T. stats (`Offense`, plus `Tech`/`HAD` for 6th-perk effects). Hero Loadout support and side-by-side comparison are planned for later phases.
2. **Weapon Mini-Database / Wiki:** A searchable catalog of STW weapon schematics (Ranged & Melee) with base stats, valid perk pools, crafting costs, and descriptions.

## 2. Tech Stack & Language
- **Framework:** Next.js 16 (App Router, `src/` directory, TypeScript)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **Icons:** `lucide-react` (for UI controls) and custom inline SVGs or game icons (for elements and weapon assets)
- **Package Manager:** `npm`
- **Language:** All code, comments, identifiers, UI copy, and documentation (`AGENTS.md`, `DESIGN.md`) must be written in **English**.

## 3. Repository & Workflow Rules
- **DO NOT TOUCH GIT:** The `.git` repository is managed exclusively by the user. Never run `git init`, `git add`, `git commit`, `git checkout`, `git reset`, or any command that modifies git state.
- **Skip Unit Tests on Pure UI Changes:** When making frontend/UI-only edits that do not touch calculation or domain logic (`src/lib/stw/`), do **not** waste time or tokens running `npm test`. Run `npx tsc --noEmit` and `npm run lint` as needed.
- **Next.js 16 Docs:** Always check `node_modules/next/dist/docs/` when in doubt about Next.js 16 APIs or conventions.
- **UI Guidelines:** Before building any views or components, read [`DESIGN.md`](./DESIGN.md).

## 4. Code Architecture & Modularity
- **Separation of Concerns:** Keep all STW math, formulas, and data models in pure, unit-testable TypeScript modules under `src/lib/stw/`, completely decoupled from React UI components.
- **Shared UI Components (`src/components/ui/`):**
  - Do not use raw `<button>`, `<input>`, custom clickable `<div>`s, or native `alert()` directly inside pages or feature sections.
  - Always check `src/components/ui/` first; if a reusable primitive (e.g., `Button`, `Input`, `Select`, `Badge`) does not exist yet, create it there with proper variants, sizes, forwarded HTML attributes, and theme tokens.
- **Component Size Limits:**
  - **Target:** Keep React component files under **150 lines**. Extract subcomponents, custom hooks, helpers, and constants into dedicated files.
  - **Acceptable:** 150–300 lines is acceptable when cohesive, though splitting should be considered.
  - **Hard Limit:** Never exceed **300 lines** in a component file; refactor immediately if approaching this limit.

## 5. Data Accuracy, SEO & Content Rules
- **Verified STW Math & Data:** Never invent weapon base stats, perk values, or damage formulas. All calculations must rely on verified Save the World mechanics or be explicitly marked as estimated/pending verification.
- **Concise, Factual Copy:** Avoid marketing fluff and filler. Keep weapon descriptions, tooltips, and mechanic explanations direct and technical.
- **SEO & Accessibility:**
  - Every page/route must define accurate `metadata` or `generateMetadata()` (`title`, `description`, `openGraph`).
  - Every `next/image` or `<img>` must have a descriptive `alt` attribute (e.g., `alt="Grave Digger assault rifle schematic icon"`). Never use empty or generic `alt` text.
  - Maintain semantic HTML with a single `<h1>` per page and logical heading hierarchy (`h1` -> `h2` -> `h3`).
