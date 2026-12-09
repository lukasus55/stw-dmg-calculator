# Frontend Design & Styling Guidelines

## 1. Visual Direction & Layout
- **Documentary Light Mode:** Clean, editorial, high-craft workbench interface optimized for reading and manipulating Fortnite: Save the World weapon math without visual noise.
- **Uncluttered Surfaces:** Prefer flat, structured surfaces, crisp `1px` hairline dividers (`border-border`), and intentional whitespace over heavy drop shadows or stacked card borders.
- **Calculator-First Workbench:** Keep primary controls and live damage telemetry visible simultaneously on desktop (sticky telemetry column + clean configuration rail), using progressive disclosure for secondary math details.

## 2. Color System (Theme Tokens Only)
- **Never hardcode raw colors or default Tailwind palette utilities** (e.g., `blue-500`, `emerald-600`) directly in components. Always reference CSS variables / Tailwind `@theme` tokens in `src/app/globals.css`.
- **Muted Neutral Core Palette:**
  - `--color-background: #f7f7f5` (Soft paper off-white, never harsh `#ffffff`)
  - `--color-surface: #ffffff` (Crisp elevated panels, inputs, and interactive controls)
  - `--color-surface-muted: #efefec` (Subtle recessed tracks, headers, and secondary controls)
  - `--color-foreground: #171715` (Primary dark ink text)
  - `--color-muted: #5c5c57` (Secondary labels, helper text, metadata)
  - `--color-border: #e0e0da` (Hairline structural borders)
  - `--color-primary: #1c1c1a` (Primary interactive buttons and active states)
  - `--color-primary-foreground: #f7f7f5`
- **STW Semantic Tokens (Functional Only):**
  - Used strictly to identify weapon/perk rarities (`--color-rarity-*`) and elements (`--color-element-*`) in badges, perk pip bars, and elemental indicators—never as decorative page backgrounds.

## 3. Typography & Fonts
- Font families are mapped through CSS variables in `src/app/globals.css` and `src/app/layout.tsx` so typefaces can be swapped in one place:
  - `--font-sans` / `--font-header`: `Noto Sans Mayan Numerals` (loaded via `next/font/google`)
  - Use the standard body font with `tabular-nums` for all damage numbers, DPS outputs, percentages, and stat tables. **Never use `font-mono`** on static numbers or inputs; reserve `font-mono` strictly for live animated counters where horizontal digit jitter would occur.
- **No Em Dashes (`—`):** Never use em dashes (`—`) anywhere in UI copy, tooltips, or documentation, even where grammatically valid. Always use a standard hyphen (`-`) or colon (`:`).

## 4. Media, Artwork & Iconography
- **Icon-First Comprehension:** Minimize text walls. Use recognizable weapon illustrations, evolution material icons (Brightcore/Sunbeam), element icons, and perk stat icons so players scan configurations visually.
- **Verified Asset Pipeline:** Support official PNG assets in `/public/images/weapons/` and `/public/images/materials/` with bespoke, multi-layer vector SVG illustrations as zero-latency fallbacks. Never invent unverified external image URLs.

## 5. Tactile Controls & Modern Web Standards
- **Strict Ban on Default Browser Controls:** Never render unstyled or default browser `<button>`, `<select>`, `<input>`, or native dialogs/alerts directly in pages or feature components. Every interactive control must use our custom-styled primitives in `src/components/ui/` (`Button`, `RichPopoverSelect`, `Input`, `ToggleGroup`, `RangeSlider`, `Tooltip`) matching the site's dark, sharp-corner aesthetic.
- **Zero Default Browser Chrome Look:** Never expose plain, unstyled browser `<select>` walls or generic form grids for primary calculator or filter controls.
  - **Rich Pickers & Popovers:** Use either native `appearance: base-select` (`<selectedcontent>`) with graceful fallback or accessible `<dialog closedby="any">` / `[popover="auto"]` drawers/popovers tethered via CSS Anchor Positioning (`position-area`, `position-try-fallbacks`) with `@supports` fallbacks.
  - **Range Sliders:** Style native `<input type="range">` tracks and thumbs cleanly across WebKit/Firefox (`--slider-progress`) rather than rebuilding sliders with `<div>`s.
  - **Tooltips & Toggletips (WCAG 1.4.13):** Use explicit `i` / `?` toggletips (`popover="hint"` with `popovertargetaction="show"` and `auto` fallback) for formula explanations so touch and keyboard users have equal access.
- **Natural Physical Feedback:** Every interactive control must provide distinct hover, active press (`scale-[0.98]`), and keyboard `:focus-visible` (`outline` with ≥ 3:1 contrast) states, plus `cursor-pointer`. Static elements must never have hover states.
- **Progressive Disclosure:** Surface primary telemetry upfront; tuck deep single-shot breakdowns, DoT tick math, and full matrices behind on-demand `<details>` / collapsible sections.

## 6. Universal Anti-Slop Rules
- **No Emojis in UI:** Never use Unicode emojis (`🚀`, `🔥`, `💡`, etc.). Use `lucide-react` for UI actions and bespoke inline SVGs / game icons for STW elements, perks, and weapons.
- **No Decorative Clutter:** Do not sprinkle meaningless symbols (`•`, `~`, `→` on every button, `[ ... ]`) unless functionally required.
- **No Glassmorphism or Neon Glow:** Keep surfaces solid, crisp, and high-contrast.
- **Border Radius:** Technical, subtle rounding (`rounded-sm` / `2px–4px` max for containers, inputs, and buttons; `rounded-full` only for range slider thumbs or status dots).

## 7. UX & Information Architecture
- **Clear Visual Hierarchy:** Guide the user naturally from Visual Weapon Header → Tactile Evolution & Perk Workbench → Sticky Live Damage Telemetry.
- **Preset-Driven Efficiency:** Provide one-click presets for multi-digit inputs (F.O.R.T. stats, Headshot Rate, Supercharger tiers) alongside fine-grained control.
- **Action-Oriented Labels:** Controls and CTAs must clearly state what they do; keep explanatory copy concise and technical.
