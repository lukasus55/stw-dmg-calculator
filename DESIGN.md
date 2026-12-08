# Frontend Design & Styling Guidelines

> **Status:** Visual styling rules (color palette, light/dark theme, typography, border radius, card/table styling) are marked as `[PLACEHOLDER]` and will be finalized together in the frontend design phase.

## 1. Visual Direction & Layout
- `[PLACEHOLDER: Overall visual direction — e.g. dark/light mode, information density, approach to cards vs. data tables, and responsive layout for the calculator & weapon wiki — TBD]`

## 2. Color System (Theme Tokens Only)
- **Never hardcode raw colors or default Tailwind palette utilities** (e.g., `blue-500`, `emerald-600`) directly in components once theme tokens are defined. Always reference CSS variables / Tailwind theme tokens in `globals.css`.
- `[PLACEHOLDER: Core palette (background, surface, text, muted, primary, accent) and STW-specific semantic tokens (rarities: Common–Mythic; elements: Physical, Energy, Fire, Water, Nature) — TBD]`

## 3. Typography & Fonts
- Define font families through CSS variables (e.g., `--font-header`, `--font-sans`, and `--font-mono` for tabular numbers/DPS stats) so typefaces can be swapped without touching component code.
- `[PLACEHOLDER: Specific font families, type scale, and numeric formatting rules — TBD]`

## 4. Media & Assets
- Never invent unverified external image URLs. Reference local assets under `/public` (e.g., `/images/weapons/...`) or verified project asset paths.
- When an asset is not yet available, render a clean, intentional fallback placeholder and track missing files.

## 5. Universal UI & Anti-Slop Principles
Avoid generic AI-generated UI patterns:
- **No Emojis in UI:** Never use Unicode emojis (`🚀`, `🔥`, `💡`, etc.) as UI icons. Use `lucide-react` for general interface actions and dedicated inline SVGs or game icons for STW elements and stats.
- **No Decorative Clutter:** Do not sprinkle meaningless decorative symbols (`•`, `~`, `→` on every button, `[ ... ]`) unless they serve a clear functional purpose.
- **No Unnecessary Overline Labels:** Avoid generic uppercase eyebrow tags above section headings unless they provide real categorical navigation.
- `[PLACEHOLDER: Rules for elevation, borders, shadows, gradients, and surfaces — TBD]`

## 6. Interaction, Accessibility & Consistency
- **Contrast & Readability First:** Prioritize legibility—especially for dense numeric outputs, perk selectors, and elemental multiplier tables.
- **Interactive States:**
  - Every clickable/interactive element (`button`, `a`, custom controls) **must** have `cursor-pointer` and a clear hover/focus-visible transition.
  - Static, non-interactive elements **must never** have hover states.
- **Border Radius:** `[PLACEHOLDER: Allowed border radius scale for containers, inputs, and buttons — TBD]`
- **Section Rhythm:** `[PLACEHOLDER: Background contrast and spacing rules between adjacent panels/sections — TBD]`

## 7. UX & Information Architecture
- **Clear Visual Hierarchy:** Use scale, whitespace, and strategic accent contrast to guide the user naturally from weapon/perk configuration to resulting DMG/DPS breakdowns.
- **Low Cognitive Load:** Group related controls cleanly (Gestalt proximity) and surface complex interactions (like 1st hit vs. 2nd+ hit conditional perk combos) without overwhelming the primary view.
- **Action-Oriented Labels:** Avoid vague labels ("More", "Click here"). Controls and CTAs must clearly state what they do.
