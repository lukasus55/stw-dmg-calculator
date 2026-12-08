# Frontend Design & Styling Guidelines

## 1. Visual Direction & Layout
- **Documentary Light Mode:** Clean, editorial, documentation-first interface optimized for reading dense Fortnite: Save the World weapon stats, perk interactions, and damage breakdowns without visual noise.
- **Uncluttered Surfaces:** Prefer flat, structured sections, crisp `1px` hairline dividers (`border-border`), and clean data tables over heavy drop shadows or decorative card grids.

## 2. Color System (Theme Tokens Only)
- **Never hardcode raw colors or default Tailwind palette utilities** (e.g., `blue-500`, `emerald-600`) directly in components. Always reference CSS variables / Tailwind `@theme` tokens defined in `src/app/globals.css`.
- **Muted Neutral Core Palette:**
  - `--color-background: #f7f7f5` (Soft paper off-white, never harsh `#ffffff`)
  - `--color-surface: #ffffff` (Crisp elevated panels, inputs, and table rows)
  - `--color-surface-muted: #efefec` (Subtle alternating sections, headers, and secondary controls)
  - `--color-foreground: #171715` (Primary dark ink text)
  - `--color-muted: #5c5c57` (Secondary labels, helper text, metadata)
  - `--color-border: #e0e0da` (Hairline structural borders)
  - `--color-primary: #1c1c1a` (Primary interactive buttons and active states)
  - `--color-primary-foreground: #f7f7f5`
- **STW Semantic Tokens (Functional Only):**
  - Used strictly to identify weapon rarities (`--color-rarity-*`) and elements (`--color-element-*`) in badges, selectors, and elemental matrix indicators—never as decorative page backgrounds.

## 3. Typography & Fonts
- Font families are mapped through CSS variables in `src/app/globals.css` and `src/app/layout.tsx` so typefaces can be swapped in one place:
  - `--font-sans` / `--font-header`: `Nanum Gothic` (loaded via `next/font/google`)
  - `--font-mono`: `JetBrains Mono` (used with `tabular-nums` for all damage numbers, DPS outputs, percentages, and stat tables)

## 4. Media & Assets
- Never invent unverified external image URLs. Reference local assets under `/public/images/weapons/` when available.
- When a weapon icon is not yet available, render a clean, intentional inline SVG category fallback (`Assault`, `Bow`, `Sword`, etc.).

## 5. Universal UI & Anti-Slop Principles
- **No Emojis in UI:** Never use Unicode emojis (`🚀`, `🔥`, `💡`, etc.) as UI icons. Use `lucide-react` for interface actions and dedicated inline SVGs for STW elements and weapon categories.
- **No Decorative Clutter:** Do not sprinkle meaningless decorative symbols (`•`, `~`, `→` on every button, `[ ... ]`) unless they serve a clear functional purpose.
- **No Unnecessary Overline Labels:** Avoid generic uppercase eyebrow tags above section headings unless they provide real categorical navigation.
- **No Glassmorphism or Neon Glow:** Keep surfaces solid, flat, and high-contrast.

## 6. Interaction, Accessibility & Consistency
- **Contrast & Readability First:** Prioritize legibility—especially for numeric outputs, perk selectors, and elemental multiplier tables.
- **Interactive States:**
  - Every clickable/interactive element (`button`, `a`, custom controls) **must** have `cursor-pointer` and a clear hover/focus-visible transition.
  - Static, non-interactive elements **must never** have hover states.
- **Border Radius:** Technical, subtle rounding (`rounded-sm` / `2px–4px` max for containers, inputs, and buttons; `rounded-full` only for status dots if needed).
- **Section Rhythm:** Alternate subtly between `bg-background` and `bg-surface` / `bg-surface-muted` with `1px` `border-border` dividers rather than stacking identical boxed cards.

## 7. UX & Information Architecture
- **Clear Visual Hierarchy:** Guide the user naturally from weapon/perk configuration to resulting DMG/DPS breakdowns, Hit #1 vs. Hit #2+ conditional combos, and Affliction DoT.
- **Low Cognitive Load:** Group related controls cleanly (Weapon Setup, Perks 1–6, Player F.O.R.T. & Target) and surface complex STW mechanics transparently.
- **Action-Oriented Labels:** Avoid vague labels ("More", "Click here"). Controls and CTAs must clearly state what they do (e.g., "Open in Calculator", "View Schematic").
