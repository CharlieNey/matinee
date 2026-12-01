# Matinee Design Language

Began in July 2026 as a UI clone of the Theatr iOS app, built from screenshots to learn how the app was designed (reference screenshots kept locally in `reference/theatr-screens/`, captured 2026-07-15). Within two days the resale marketplace was removed and the product rebuilt around official rush, lottery and cheap-seat programs; the design language has since diverged too, see §12.
This file is the source of truth for every screen we build. When in doubt, match the screenshots;
when the screenshots are silent, follow the rules here.

**Essence in one line:** a warm, poster-forward interface that feels like a playbill, not a stock app —
cream paper, espresso ink, one loud vermilion, and show art doing all the decorating.

---

## 1. Color

### Core palette

Hex values are **pixel-sampled from the screenshots** (PIL, solid fill regions), not estimates.

> **Theme note (2026-07-16):** these espresso values are the *reference* palette
> from the iOS screenshots. The live app now wears **House Velvet in both layout
> modes** (§12) — the tokens below are semantic roles, and their current values
> are the velvet column of §12's table. The study palette is retired.

| Token | Hex | Usage |
|---|---|---|
| `cream` | `#F4F3F2` | App background (light surfaces). Never pure white page bg |
| `paper` | `#FFFFFF` | Cards, sheets, tab bar, filter pills — anything that "sits on" cream |
| `ink` | `#200604` | Primary text, active icons, toggle-on track. A near-black espresso red — never `#000` |
| `ink-soft` | `#8A8380` | Secondary text: criteria lines, timestamps, "Broadway · Musical" |
| `ink-faint` | `#B9B4B1` | Placeholders, disabled, empty-state text |
| `espresso` | `#220C06` | Dark surface base (profile header); pairs with `espresso-glow` gradient |
| `espresso-glow` | `#43230C` | Top of the profile-header gradient (see rule below) |
| `espresso-raised` | `#4E3D38` | Pills/buttons sitting on the dark identity surface |
| `vermilion` | `#D7492B` | THE accent. Primary CTA fill, Sell button. Measured identical on both |
| `blush` | `#F7EAE7` | Tinted info banner bg ("Your Notify Matches") |
| `card-inset` | `#E9E6E6` | Inset cards on white (show rows inside timeline cards) |
| `gold` | `#F4AA1B` | Praise/recommend accents ("Recommend it" 👍), ratings — icons & fills only |
| `gold-ink` | `#8F6600` | Gold for **text** on light grounds (gold itself is ~2:1 there; gold-ink holds ≥4.5:1) |
| `sage` / `sage-ink` | `#DEE8DA` / `#3F5C46` | Positive/quiet-confirmation tint: "Public" visibility pill (log screen), "Below face" price chips. Never a CTA |
| `line` | `#E7E4E3` | Hairline dividers on light; use `#FFFFFF14` on espresso |

### Rules

- **One accent.** Vermilion appears at most twice per screen (usually one primary CTA plus one urgent state). Everything else earns attention through type weight and poster art.
- **Warm grays only.** Every neutral carries a brown/red cast. No cool grays, no blue-grays.
- **Dark surfaces are brown, not black.** The profile header is *top-lit*: a vertical gradient from `espresso-glow #43230C` at the very top down to `espresso #220C06` where the light sheet begins — like stage lighting falling off. White text at 100%, secondary at 60% white.
- **Poster art is the color system.** UI chrome stays quiet so show art (any palette) never clashes.
- **Poster art is never cropped** (2026-12-01). Most art is a 1200x630 share image whose title spans the width, so a crop cuts the title. Every frame shows the whole image (`object-contain`) and paints any bare edge in that edge's own colour (`src/lib/posterArt.json`, from `scripts/poster-art.mjs`). Frames come in three shapes: **wide** (1.91:1; Discover rows and shelves, Trip, Log, the map sheet, the diary ticket), **square** (small fixed slots, share images) and **own** (the show page). A show without art gets its title in Fraunces on a flat colour from its palette.

---

## 2. Typography

iOS app uses SF Pro. Matinee uses **Schibsted Grotesk** with `-0.01em` tracking on headings. House Velvet adds two serif tiers in **both modes** (see §12): `display` (the big page titles) uses **Bodoni Moda**; `title`, show titles and section heads use **Fraunces** (`font-heading`), whose optical size keeps it solid at 20–26px where Bodoni's hairlines vanish (Charlie, 2026-11-28). Both have tracking reset to 0 and lining figures. Everything from `heading` down stays grotesque.

| Style | Size / weight / line-height | Where seen |
|---|---|---|
| `display` | 34px / 800 / 1.1 | Page-level toggles ("Buy" on Orders), profile name |
| `title` | 22px / 700 / 1.2 | Card titles ("The Lost Boys"), section heads ("Notify Alerts") |
| `heading` | 20px / 700 / 1.25 | Screen titles ("Your Notify"), date markers ("Dec 30") |
| `body` | 17px / 400 / 1.4 | Criteria lines, descriptions |
| `body-strong` | 17px / 600 / 1.4 | Prices ("$49"), stat numbers, tab labels |
| `caption` | 14px / 400 / 1.35 | Timestamps ("1h ago"), "each", helper text |
| `label` | 12px / 500 / 1.2 | Tab-bar labels, badges |

Rules:
- Numbers get emphasis, words around them don't: **$49** each · **16** matches · **1** Following.
- Inactive siblings of an active element drop to `ink-soft` at the *same* size/weight-1 (see Buy/Sell, Activity/Listing/Collection) — selection is shown by color + underline, not size change.
- Sentence case everywhere. No ALL-CAPS labels anywhere in the app — with
  **one exception** (added 2026-07-17): the `.eyebrow` section introducer
  (§13), the printed program's tracked small-caps section head. Eyebrows are
  for content-section heads on browse/editorial surfaces only; buttons,
  tabs, badges, and page titles stay sentence case. This deliberately
  amends the rule inherited from the reference iOS app — the caps ban was
  stock-app DNA, and the program-page convention is the identity we
  actually want.

---

## 3. Spacing, radius, elevation

**Base unit: 4px.** Common rhythm: 16px screen gutters, 12px between cards, 20–24px card padding, 32px between sections.

| Radius token | Value | Usage |
|---|---|---|
| `r-thumb` | 12px | Poster thumbnails |
| `r-card` | 20px | Cards, banners, list containers |
| `r-pill` | 999px | Buttons, filter chips, toggles, Edit Profile |
| `r-sheet` | 24px top corners | Light sheet sliding over espresso header |

Elevation: essentially **flat**. Cards separate from cream by being white, not by shadow. Max allowed: `0 1px 3px rgb(43 29 22 / 0.06)` on floating navigation and dialogs. Never stack shadows.

---

## 4. Iconography

- Outline style, ~1.8px stroke, rounded caps — **Lucide** matches well on web.
- 24px default, 20px inside pills, 28px in tab bar.
- Icons always accompany their label in pills/CTAs (calendar + "Date & Time", plus + "Add Notify Alert"); icons stand alone only in the top utility row (mail, gear, share) and card action corners (trash, pencil, bookmark).
- Ticket motif is the brand's recurring glyph: empty states, the wordmark, Orders tab.

---

## 5. Core components

### Primary CTA ("Add Notify Alert")
Full-width pill. `vermilion` fill, white 17px/600 text, leading icon, 56px tall, 16px side margins. One per screen, pinned near the thumb zone. Press state: darken 8%, scale 0.98.

### Filter chip ("Date & Time ▾")
White pill on cream, 48px tall, 16px side padding, `ink` 17px/600, leading icon + trailing chevron. No border; separation from bg is the white fill alone. Horizontal row, 8–10px gaps, scrolls if overflowing.

### Card (Notify alert, listing)
White, `r-card`, 16–20px padding. Anatomy: poster thumb left (72px, `r-thumb`) → text block (title 22/700, meta 17/400 `ink-soft`, max 2 lines, ellipsis) → control right (toggle, top-aligned). Card-level actions (trash, pencil) sit bottom-right *below* a full-width hairline `line`, 24px icons in `ink-soft`, 24px apart.

### Inset row (show inside a timeline/list)
`card-inset` fill, `r-card` 16px, poster thumb 56px, title 17/600, meta 14 `ink-soft` ("Broadway · Musical" — always `Venue-tier · Genre` with a middot), bookmark icon right in `ink-soft`.

### Toggle
iOS-style, 52×32px. On: `espresso` track, white thumb. Off: `#D9D4CF` track. Never vermilion — the accent is reserved for actions, not state.

### Catalog card (Discover browse grid)
A programme listing answering with curated data (`ShowCard`, Phase 14; rows since 2026-12-01): one show per row, hairline `line` under each, one column (web: two ≥1024px). The whole art on the left in a wide frame (148px; web 220px, hover zooms 1.03 inside its static frame), then the title (Fraunces 20/700, web 22, up to two lines) and the **answer row** — program kind 14 `ink-soft` + **$40** 19/700 (fallbacks: "face value **$119**", bold "Free") with a quiet right-aligned caption ("On TKTS today" / "+2"). Numbers stay grotesque — a serif-numerals experiment was tried and rejected (2026-07-17): Playfair digits read decorative where the answer row needs to read instant. The answer row is schedule-agnostic: whether a window is open lives on /rush and the show page, never here.

> Retired with the marketplace (Phase 14, 2026-07-17): the listing card, the perforated ticket stub ("Below face" chip, sold scrims), the seller status pipeline, and the Orders accordion. Their specs live in this file's git history.

### Tab bar
White floating bar, hairline top edge. Four equal slots: Discover, **Log**, Rush, Profile. Log is an action that opens the diary show picker; the other three are destinations. All four are flush, with the same icon and label anatomy. Active destination: `ink`; inactive destinations and Log at rest: `ink-faint`. District and Trip remain Discover quick links instead of permanent tabs, in both layouts; About links Trip too. No badges.

### Banner (tinted info)
`blush` fill, `r-card`, 20px padding: title 22/700 `ink`, sub 17/400 `ink-soft`. Informational only — whole banner may be tappable but contains no buttons.

### Tabs (in-page: Activity · Record · Collection)
17/600, active `ink` with 2px `ink` underline sitting on the container's hairline; inactive `ink-soft`. 32px gaps, left-aligned.

### Timeline (activity feed)
Left rail: 10px dot + 1.5px vertical line in `line` color. Entries: date 20/700 → action line ("Marked as attended" 17 `ink-soft`, optional gold suffix chip "👍 Recommend it" 15/600 `gold`) → inset row(s). Year marker 17 `ink-faint` when it changes. Milestones close the rail: "First day on Matinee! 🎉".

### Empty state
Centered, upper-third: outline glyph 64px `ink-faint` → "Nothing here yet…" 20/400 `ink-faint` → underlined `ink` link to the escape action ("See today's windows"). No illustration sets, no mascots.

### Log screen (diary entry — from live app, July 2026)
Back arrow left, **Publish** (or **Save** while editing) as bare vermilion text top-right. Stacked white cards with hairline-divided rows: what-you-saw (88px wide poster + title + venue; editable performance date; optional seat/section). "Share your thoughts" contains the 3-option sentiment row, free text, outlined `# Tag` chips, photo upload, and Public/Private visibility. A separate Private note card stays local. Existing entries reopen through `/log/[slug]?entry=<id>`; storage failures render an explicit recovery warning.

### Diary ticket (timeline entry — reshaped 2026-07-17)
Diary-logged attendance renders as a **ticket**, not a card-in-a-card: white `r-card` with everything typeset flat on the paper. **Body**: poster, title, `Tier · Genre · Venue`, public thoughts, optional photo, and tags. **Tear line** (§13): the `.ticket-tear` strip is CSS-masked so its edge notches and punch holes reveal the page beneath. **Stub**: seat (or “Seat not recorded”), private note, then quiet Share / Edit / Delete actions. Delete is reversible through the toast Undo action. Sentiment remains on the “Marked as attended” line. Timeline order follows performance date rather than publish time. State is schema-versioned and validated; photo payloads live in IndexedDB. Settings supports versioned JSON export plus validated merge/replace restore.

### Interested control (standardized 2026-07-17)
One component (`InterestedButton`), one vocabulary: the state is **"Interested"** everywhere — button label, section heads, collection row, Trip toggle, the feed's "Marked interested". The word "saved" is reserved for money ("saved $18 vs face"). Anatomy: Bookmark glyph, filled when active. Two placements: **pill** (show page — idle `espresso` fill/white text inviting the action, active quiet `inset`/`ink`, the follow button's grammar; never vermilion) and **icon** (card action corner, `ink-soft`, fill = state). Counts read "N shows" (Interested) / "N logged" (Attended).

### Share action (standardized 2026-07-17)
One component (`ShareButton`): Forward glyph + a verb-first "Share …" label, always. **primary** = the full-width vermilion CTA (Wrapped, win card); **quiet** = caption text action on keepsakes (diary stub); **icon** = top utility row, label becomes the aria-label.

### Collection tab (live data, 2026-07-17)
The Collection tab is state-backed: **Your ranking** is user-curated (binary matchups place new shows, then drag handles fine-tune the order), **Interested** is the bookmark set, and **Attended** combines editable diary entries with pre-app history. Ranking persists as slugs. Wrapped lives in the profile header.

---

## 6. Patterns & principles

1. **Poster-first.** Every show reference carries its art. Text-only show mentions are a bug.
2. **Outcomes as overlay.** State stamps itself on art (the Collection's bookmark/star covers, the win card's price-vs-face) — the app brags in place, not in copy.
3. **Warm authority, light celebration.** Copy is plain and warm ("Nothing here yet…", "First day on Matinee! 🎉"). Exactly one emoji allowed per screen, only for milestones.
4. **Dark = identity, light = commerce.** Espresso surfaces frame *you* (profile); cream/white frames *inventory*. Keep that split when inventing screens.
5. **Controls are pills, content is cards.** If it's tappable chrome it's a pill; if it's a thing it's a rounded card.
6. **One thumb, one action.** A screen gets at most one full-width vermilion CTA, always reachable one-handed.
7. **State lives in color, not layout.** Active/inactive never reflows — only ink shifts (see tabs, filter chips).

---

## 7. Motion

Nothing in the screenshots suggests exuberant motion; keep it iOS-quiet:
- Standard transitions 200–250ms, `ease-out`; sheet slide-ups 300ms.
- Toggle thumb 150ms; press states scale 0.98.
- Count-ups, where used, run once on first render (400ms), never loop.
- Respect `prefers-reduced-motion`: swap movement for opacity fades.
- **The win burst** — the one sanctioned loud moment: a lottery win fires a
  one-shot confetti popper over the win sheet (~2s, two poppers from the
  bottom corners, paper strips in vermilion/gold/cream). Runs once per open,
  never loops, skipped entirely under `prefers-reduced-motion`. Celebration
  is reserved for a won lottery; nothing else earns confetti.

### Navigation (view transitions)

Route changes use the View Transitions API (React `<ViewTransition>`,
`experimental.viewTransition`):
- **Poster morph** — the poster is the shared element. Catalog card / shelf
  tile → show-page hero morphs in 350ms on the iOS ease curve with a 2px
  mid-flight blur (`.poster-morph`, globals.css). Names: `poster-{slug}` —
  **unique per page**; when a show can render twice (Discover's browse grid
  + shelves), the first surface listing it claims the name and the rest stay
  unnamed.
- **Page crossfade** — everything else crossfades in place (old 150ms out,
  new 200ms in, `.page-cross`); group geometry snaps so differing scroll
  offsets never read as a slide.
- **Anchored chrome** — WebNav (`site-nav`) and TabBar (`tab-bar`) never
  animate during navigation.

### Physicality (motion lib)

- Sheets present per layout mode (§10). Mobile: spring up from the bottom
  (visual duration 300ms, slight bounce), dismiss by dragging the grab handle
  down past ~90px or with a flick. Web: the same `Sheet` becomes a centered
  dialog at the 560px "intimate" width — scale/fade in (~250ms), dismissed by
  the close button, backdrop, or Escape.
- Toggle thumbs are springs (150ms), not tweens.
- Poster art zooms 1.03 inside its static frame on hover (web mode only,
  200ms) — the card itself never lifts; flat elevation still rules.

---

## 8. Accessibility

- `ink` on `cream` = ~13:1 ✓. `ink-soft` on `cream` = ~4.6:1 — body-size only, never under 14px. Exception: the `.eyebrow` (§13) runs 13px in `ink-soft` — 600-weight tracked caps have the apparent size of 15px+ text, and 4.6:1 still clears WCAG AA's 4.5:1 for normal text.
- Never set text over poster art without the 35% espresso scrim.
- Touch targets ≥ 44px; pills already comply (48–56px).
- White on vermilion `#D7492B` = ~3.9:1 — fine for 17px/600 button text + icon, don't use vermilion for small body text.
- Toggle state must not rely on color alone (thumb position carries it) ✓.

---

## 9. Tailwind mapping (this repo)

```ts
// tailwind: extend
colors: {
  cream: '#F5EFE3',
  ink: { DEFAULT: '#241418', soft: '#746267', faint: '#78676B' },
  espresso: { DEFAULT: '#3A0D19', glow: '#5A1A2A', raised: '#6B2A3A' },
  vermilion: { DEFAULT: '#A61E33', pressed: '#8C1729' },
  blush: '#F6E7E3',
  inset: '#ECE4D4',
  gold: '#C9A227',
  line: '#E6DECF',
},
borderRadius: { thumb: '12px', card: '20px', sheet: '24px' },
boxShadow: { float: '0 1px 3px rgb(43 29 22 / 0.06)' },
fontSize: {
  display: ['34px', { lineHeight: '1.1', fontWeight: '800', letterSpacing: '-0.01em' }],
  title:   ['22px', { lineHeight: '1.2', fontWeight: '700' }],
  heading: ['20px', { lineHeight: '1.25', fontWeight: '700' }],
  body:    ['17px', { lineHeight: '1.4' }],
  caption: ['14px', { lineHeight: '1.35' }],
  label:   ['12px', { lineHeight: '1.2', fontWeight: '500' }],
},
```

---

## 10. Layouts

The app has **two layouts, chosen by the screen width alone**: the phone layout below 768px, the web layout from 768px up. The `web:` and `mobile:` Tailwind variants in `globals.css` are media queries, so the choice is pure CSS: nothing runs before paint, nothing flashes, and resizing across 768px swaps the layout live. Behaviour that must branch in JavaScript (the `Sheet`) reads the same query through `useLayoutMode()` (`src/lib/useLayoutMode.ts`). There is no Phone/Web switch (removed 2026-12-01) and no stored choice. 768px is the narrowest width where the web layout's top bar and the show page's art-beside-title hero both fit, so tablets in portrait get the web layout.

**Phone layout** (below 768px):
- Fills the screen width; design mobile-first at 390px.
- Four-slot tab bar along the bottom with a flush Log action (§5); `BackHeader` on detail screens; the show's art above its title on show pages.

**Web layout** (768px and up):
- Sticky top bar on `cream/95` + blur: ticket mark + wordmark, Discover / Rush & Lottery / Profile links (active = `ink` + 2px underline; inactive `ink-soft`), About icon, and a vermilion "Log a show" action.
- **Inventory pages are wide** (max 1160px): Discover / Rush / show pages. Grids widen instead of stretching: the catalog list goes to two columns (≥1024px), rush feed sections 2 columns, shelves show more posters. Show pages swap `BackHeader` for a hero: the art at its own shape (440px wide; 300px high at most on a phone, where it sits above the title), then the display title and house.
- **Identity & utility pages stay narrow** (560px centered): Profile / Watches / log. Dark = identity keeps its phone proportions on purpose — the espresso header reads as a card, not a banner.
- The rule of thumb when adding screens: *commerce breathes, identity stays intimate.*

---

## 11. Shaders — the stage-light layer

Direction (chosen 2026-07-16): **stage light everywhere, marquee scoped to
Rush**. Shaders are materials, not spectacle — they render light and paper,
never compete with poster art, and every one degrades gracefully (CSS
gradient / plain cream) when WebGL is missing. Library:
`@paper-design/shaders-react` (pinned — 0.0.x versioning).

| Surface | Treatment | Component |
|---|---|---|
| Show hero (web) | Show's key art behind fluted glass; palette mesh for typographic tiles; cream wash keeps ink readable | `HeroBackdrop` |
| Profile espresso header | **Follow spot**: elliptical tungsten pool settled over avatar + name, corners in shadow, slow opacity breathing (the CSS gradient is the fallback) | `FollowSpot` |
| Rush closes-soon chips | **Marquee pulse**: warm gold chip + pulsing halo — glow as live urgency signal, not decoration (CSS, not WebGL: many small chips would exhaust GL contexts) | `.marquee-pulse` |
| Cream page background | Static inline-SVG noise at 3.5% opacity under content — cards stay clean paper on grainy stock without a global WebGL bundle/context | `body::before` in `globals.css` |

Rules:
- Poster `bg` values may be CSS gradients — always extract hex stops before
  feeding shader color props (see `hexStops` in `HeroBackdrop`).
- Stage light is *directional*, not ambient: it has a source and a subject
  (the follow spot frames the user; the hero backdrop diffuses the show's
  own art). Ambient color-drift reads as generic gradient mush — avoid.
- Ambient loops (spot breathing, marquee pulse) are the sanctioned exception
  to §7's no-loop rule; they must be slow (≥ 2s cycles) and stop entirely
  under `prefers-reduced-motion`. Static shaders use `speed 0`, which kills
  the render loop — no recurring cost after first paint.
- Shader canvases are `aria-hidden`, `pointer-events-none` where floating,
  and always sit behind a readable wash when text renders above them.
- One glow per screen: the marquee pulse belongs to Rush's live windows;
  commerce surfaces stay quiet.

---

## 12. House Velvet — the theme

Chosen 2026-07-16 (replacing the espresso feel Charlie wasn't sold on), and
extended to **both layout modes** later the same day: the app wears **the
inside of a Broadway house** — ivory program pages for commerce, crimson
velvet for identity, gold leaf where espresso had gold. The reference
espresso palette survives only as documentation (§1) and screenshots.

**Mechanism:** design tokens are *semantic roles*, valued once in
`globals.css` `@theme`. Utilities like `bg-espresso` read as "dark identity
surface" — velvet-colored everywhere. Never hardcode a theme hex in a
component; JS-side colors (shaders, share cards) use the same velvet hexes.

| Role token | Espresso (retired reference) | Current (velvet, both modes) |
|---|---|---|
| `cream` | `#F4F3F2` cream | `#F5EFE3` ivory |
| `ink` | `#200604` espresso ink | `#241418` wine ink |
| `espresso` / `-glow` / `-raised` | `#220C06` / `#43230C` / `#4E3D38` | `#3A0D19` / `#5A1A2A` / `#6B2A3A` velvet |
| `vermilion` / `-pressed` | `#D7492B` / `#BC3C21` | `#A61E33` / `#8C1729` crimson |
| `ink-soft` / `ink-faint` | `#8A8380` / `#B9B4B1` | `#746267` / `#78676B` (both WCAG AA on ivory) |
| `gold` / `gold-ink` | `#F4AA1B` / `#8F6600` | `#C9A227` gilt / `#7D6415` |
| `line` / `inset` / `blush` | cool-cream tints | ivory-warm tints (`#E6DECF` / `#ECE4D4` / `#F6E7E3`) |

**Type:** two serif tiers in both modes. Bodoni Moda (`--font-display`,
Didot fallback) on `.text-display`, the big page titles, and on the
wordmark. Fraunces (`--font-heading`) on `.text-title`, show titles, section
heads, the profile name and Discover's open count (`font-heading`): chosen
2026-11-28 because Bodoni's hairlines vanish at row sizes. Tracking 0,
lining figures. Everything else stays Schibsted Grotesk.

**Kitsch guard:** red + gold turns discount-ticket fast. Ivory dominates;
crimson obeys the one-accent rule; gilt is reserved for praise, light, and
live urgency (never fills, never body text).

---

## 13. The printed program — typographic conventions

Added 2026-07-17. Where §11 renders the *house* (light, velvet, paper
stock), §13 renders the *program in your hand*: conventions lifted from
real playbills, chosen because they are old print craft rather than app
decoration. All primitives live in `globals.css`.

| Convention | Spec | Where |
|---|---|---|
| **Eyebrow** (`.eyebrow`) | 13px / 600 / +0.08em, uppercase, `ink-soft` | Content-section heads on browse/editorial surfaces: Discover shelves, Rush feed sections, show-page sections ("Ways to save", "The house"), Record wins, Follows lists. Never buttons, tabs, badges, or page titles (§2 exception). |
| **Dot leader** (`.dot-leader`) | 2px dotted `ink-faint` fill between label and value in an `items-baseline` flex row | Fact rows only — the show page's "The house" block (theater / operated by / box office / seats / address). Never navigation, never lists of tappable rows. |
| **Double rule** (`.rule-double`) | Two 1px `line` hairlines, 2px apart, standalone element | Major editorial section breaks (show-page sections, About page), replacing the single `border-t`. Inset within the text measure, not full-bleed. |
| **Gilt rail** | 1px solid `gold` top edge on the light sheet where it meets the velvet header | Profile, mobile mode only — the box-seat rail. **The one gilt line in the app**; it does not extend the §12 gilt roles (praise/light/urgency) anywhere else. |
| **Ticket silhouette** (`.ticket-tear` in-app; `ticketBase()` twin in `shareCards.ts`) | 14px paper strip, CSS-masked: 12px semicircular edge notches + 3px punch holes every 9px — real cutouts, the background shows through. Share PNGs draw the same geometry ×~2.8 into the canvas | Exactly two states, nowhere else: **torn** (notches + perforation) = attended — the diary ticket (§5) and its share PNG; **untorn** (side notches only, no perforation) = a ticket in hand, not yet used — the lottery win share card. **The app's single skeuomorphic flourish**; no perforations, staples, folds, or third states anywhere else. |

Rules:
- These are *print* conventions: they belong on paper surfaces (cream/white).
  None of them appear on velvet except the gilt rail that borders it.
- The eyebrow demotes what used to be `heading`-size section heads on browse
  surfaces; screen titles and card titles keep their type scale.
- One perforation per card, one gilt line per app. Restraint is the point —
  a convention repeated everywhere stops reading as print and starts
  reading as theme-park.
