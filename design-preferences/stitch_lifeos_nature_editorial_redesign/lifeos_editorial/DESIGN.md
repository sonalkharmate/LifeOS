---
name: LifeOS Editorial
colors:
  surface: '#fff8f0'
  surface-dim: '#e1d9cb'
  surface-bright: '#fff8f0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf3e5'
  surface-container: '#f5eddf'
  surface-container-high: '#efe7d9'
  surface-container-highest: '#e9e2d4'
  on-surface: '#1e1b13'
  on-surface-variant: '#414843'
  inverse-surface: '#343027'
  inverse-on-surface: '#f8f0e2'
  outline: '#717973'
  outline-variant: '#c1c8c2'
  surface-tint: '#406653'
  primary: '#0b3323'
  on-primary: '#ffffff'
  primary-container: '#244a38'
  on-primary-container: '#90b9a2'
  inverse-primary: '#a6d0b8'
  secondary: '#775657'
  on-secondary: '#ffffff'
  secondary-container: '#fed2d3'
  on-secondary-container: '#79585a'
  tertiary: '#600400'
  on-tertiary: '#ffffff'
  tertiary-container: '#851507'
  on-tertiary-container: '#ff917e'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c2ecd3'
  primary-fixed-dim: '#a6d0b8'
  on-primary-fixed: '#002113'
  on-primary-fixed-variant: '#284e3c'
  secondary-fixed: '#ffdada'
  secondary-fixed-dim: '#e6bcbd'
  on-secondary-fixed: '#2c1516'
  on-secondary-fixed-variant: '#5d3f40'
  tertiary-fixed: '#ffdad4'
  tertiary-fixed-dim: '#ffb4a7'
  on-tertiary-fixed: '#400200'
  on-tertiary-fixed-variant: '#8b190b'
  background: '#fff8f0'
  on-background: '#1e1b13'
  surface-variant: '#e9e2d4'
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Newsreader
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Newsreader
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Newsreader
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Newsreader
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  meta-italic:
    fontFamily: Newsreader
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: '0'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-sm: 1rem
  gutter-lg: 2rem
  margin: 2.5rem
  margin-mobile: 1.25rem
  margin-tablet: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system translates the intimacy of tactile Japanese stationery and high-end print editorial journals into a disciplined, focused personal operating system. The interface creates an atmosphere of intellectual clarity, deliberate action, and sensory calm. It rejects hyper-stimulating gamification in favor of quiet luxury, generous typographic rhythm, and architectural restraint.

### Target Audience & Tone
- **Audience:** Discerning executives, independent researchers, writers, designers, and self-directed operators who value ritual, intentionality, and high-craft productivity tools.
- **Tone:** Authoritative yet restorative; intellectual, disciplined, grounded, and tactile.

### Design Movement
- **Editorial Minimalism meets Tactile Workspace:** Rooted in classic publication layouts (Kinfolk, Cereal) fused with precise software ergonomics (Linear, Notion). Structural components rely on expansive whitespace, razor-thin structural borders, crisp serif-to-sans typographic pacing, and warm, paper-inspired foundational tones.

## Colors

The palette adheres to a strict proportional formula to maintain tranquility, visual hierarchy, and an unmistakable print-object presence.

### Distribution Hierarchy
- **60% Foundational Surfaces (Oat Milk `#F3EBDD`):** Applied to the global canvas, full-bleed backgrounds, structural viewports, and expansive framing. Sub-layers elevate to Crisp Cream (`#FAF6F0`) or Pure White (`#FFFFFF`) for elevated card surfaces, divided with delicate warm borders (`#E6DCCF`).
- **30% Structure & Typography (Forest Green `#244A38`):** Serves as the ink of the interface. Powers all primary display headings, editorial titles, active navigation rails, dominant text, and primary tactile action triggers.
- **5% Soft Accent (Blush `#E9BFC0`):** Reserved for low-intensity contextual markers, category pills, subtle hover washouts, calendar event washes, and tertiary graphic moments.
- **5% Focal Accent (Tomato Red `#E65B45`):** Strictly restricted to urgent deadlines, overdue states, critical priority indicators, and punctiform notification dots. Never apply across wide-area containers or structural panels.

### Surface Tones & Tokens
- Canvas Surface: `#F3EBDD` (Oat Milk)
- Elevated Surface: `#FAF6F0` (Crisp Cream)
- Inset / Input Surface: `#FFFFFF` (Pure White)
- Primary Border: `#E6DCCF` (Warm Bone)
- Subtle Divider: `rgba(36, 74, 56, 0.08)`
- Primary Ink: `#244A38` (Deep Forest)
- Muted Ink: `rgba(36, 74, 56, 0.65)`
- Subdued Ink: `rgba(36, 74, 56, 0.42)`

## Typography

The typographic engine pairs **Newsreader** (an optical, literary serif calibrated for digital editorial reading) with **Plus Jakarta Sans** (a crisp, humanist sans-serif offering structural readability and mechanical efficiency).

### Typographic Principles
- **Headlines & Editorial Voice (Newsreader):** Use for broad orientation, daily journal prompts, page titles, and qualitative milestones. For italicized introspective questions or secondary notes, leverage `meta-italic`.
- **System Metrics & Interactive UI (Plus Jakarta Sans):** All tables, kanban boards, metadata, buttons, labels, and entry fields use the neutral, ergonomic geometry of Plus Jakarta Sans to maintain high scanability.
- **Numbers and Counters:** Tabular lining figures are enforced across all financial, timer, and task counter views.

## Layout & Spacing

The spatial engine balances strict typographic alignment with open air, referencing traditional Swiss grid book design.

### Grid & Canvas Structure
- **Desktop (12 Columns):** Fluid container with a max-width clamp of `1440px`. Column gutter is `24px` (`gutter-lg`), margin is `40px` (`margin`). Left-hand navigation resides in a fixed `260px` sidebar with independent vertical scroll.
- **Tablet (8 Columns):** Fluid responsive layout with `16px` gutters (`gutter-sm`) and `32px` margins (`margin-tablet`). The navigation collapses to an unobtrusive floating docked bar or an off-canvas drawer.
- **Mobile (4 Columns):** Single column stack with `12px` gutters and `20px` margins (`margin-mobile`). Cards assume full width; internal card padding compresses from `space-lg` to `space-md`.

### Rhythm Rules
- Content blocks follow deliberate vertical margins: group-related items with `space-sm` (8px), card internals with `space-lg` (24px), and cross-section thematic transitions with `space-xl` (40px).
- Generous empty margins must surround editorial reflection modules to preserve visual silence.

## Elevation & Depth

This system avoids aggressive, deep synthetic dropshadows. Visual depth is established through tactile layering: crisp paper resting on warm oat stock, reinforced by micro-thin borders and warm ambient diffusion.

### The Paper Layer Model
- **Level 0 (Canvas):** Oat Milk (`#F3EBDD`), completely flat without borders or shadow.
- **Level 1 (Resting Cards & Surfaces):** Crisp Cream (`#FAF6F0`) or White (`#FFFFFF`). Outlined with a 1px solid border in `#E6DCCF`. Soft ambient drop shadow: `0 2px 8px -2px rgba(36, 74, 56, 0.04), 0 1px 3px 0 rgba(36, 74, 56, 0.02)`.
- **Level 2 (Hovered & Active Items):** Slight lift. 1px border shifts to `rgba(36, 74, 56, 0.16)`. Shadow shifts to: `0 8px 24px -4px rgba(36, 74, 56, 0.06), 0 3px 8px -2px rgba(36, 74, 56, 0.03)`.
- **Level 3 (Modals, Overlays, Floating Command Palette):** Pure White surface, 1px border in `#E6DCCF`, with deep ambient grounding: `0 20px 48px -8px rgba(36, 74, 56, 0.10), 0 8px 16px -4px rgba(36, 74, 56, 0.04)`. Background backdrop blur: `backdrop-filter: blur(8px); background-color: rgba(243, 235, 221, 0.75)`.

## Shapes

The geometry expresses softness without feeling childlike or overly bubbly. 

- **Primary Cards & Large Containers:** Standardized between `16px` (`rounded-lg`) and `20px` (`rounded-xl`), creating the impression of thick, beveled museum board cards.
- **Buttons, Inputs & Interactive Selectors:** Standard `8px` (`roundedness: 2`), anchoring interactive items with stability.
- **Status Badges, Filter Chips & Notification Dots:** Pill-shaped (`9999px`) to create distinction against rectilinear layouts.

## Components

### Buttons & Interactive Triggers
- **Primary CTA:** Solid Forest Green (`#244A38`) fill, Crisp Cream (`#FAF6F0`) typography, 8px border-radius, minimum height `44px`. Hover state applies slight lightness shift and a tactile drop of 1px via transform.
- **Secondary Action:** Crisp Cream (`#FAF6F0`) or White fill, 1px `#E6DCCF` border, Forest Green text. On hover: border tints to `rgba(36, 74, 56, 0.25)`.
- **Ghost / Minimalist:** Transparent fill, Forest Green text, underline reveals only upon active focus or hover.

### Chips & Badges
- **Context / Category Tag:** Blush background (`#E9BFC0` at 35% opacity), text in `#244A38`, fully rounded pill geometry, 6px horizontal padding, `label-sm` font.
- **Urgent / Priority Badge:** Pure White background, 1px solid Tomato Red (`#E65B45`) border, `#E65B45` text, or an active 6px solid circular Tomato Red pip.

### Input Fields & Controls
- **Text Inputs:** Pure White background, 1px `#E6DCCF` border, 8px radius. Text in `#244A38`, placeholder in `rgba(36, 74, 56, 0.40)`. Focus state: 1px border `#244A38` with `0 0 0 3px rgba(36, 74, 56, 0.08)` outline.
- **Checkboxes:** Custom rounded square (4px radius). Unchecked: White surface with 1.5px `#E6DCCF` border. Checked: Solid Forest Green (`#244A38`) fill with Cream checkmark glyph.

### Cards & Structured Views
- **Journal / Task Card:** Elevated Crisp Cream (`#FAF6F0`) surface, 16px radius, 1px `#E6DCCF` border, `space-lg` (24px) internal padding. 
- **Urgent Task Card Modification:** Incorporates a 3px left vertical accent stripe in Tomato Red (`#E65B45`); the card body remains neutral cream.

### Specialized Editorial Modules
- **Daily Reflection Box:** Full-width Oat Milk container with an inner Crisp Cream border, featuring an enlarged initial serif quotation mark and `headline-sm` prompt in italic Newsreader.
- **Timeline / Daily Schedule Rail:** Ultra-fine 1px vertical guide in `rgba(36, 74, 56, 0.12)`, punctuated by 8px circular nodes marking schedule anchors.