# Redesign: craftz.dog × sarahli.ca — design

Date: 2026-11-30
Status: approved; revised by the owner during build — see "Owner revisions" at the end
Builds on: `2026-11-17-astro-rewrite-design.md` (Astro structure, content
collections and gear pages stay as they are)

## Intent

The owner finds the current (restored old) look boring and wants a mix of
two sites: **craftz.dog** (Takuya Matsuyama) and **sarahli.ca** (Sarah Li).
The home page and Works page matter most; everything else follows the same
style.

## Decided by the owner

- Mix both sites. Home page and Works are the priority.
- Both color modes with a toggle: **light = Sarah's paper and ink**,
  **dark = Takuya's charcoal**.

## Goals

- Home follows craftz.dog's structure. Works follows sarahli.ca's
  list-plus-preview layout.
- One coherent style across all pages (gear, blog, posts, 404).
- Works well from 360px phones to desktop. No flash of the wrong theme.
- Fast and static. JS is used only for the theme toggle, the mobile menu and
  the Works preview switcher.

## Anti-goals

- Copying either person's own artwork, fonts or branding: Takuya's 3D dog,
  Sarah's pixel animals and her custom heading font are theirs. Every visual
  element here is original or freely licensed.
- Changing the owner's content beyond the labels the new layout needs.

## Approach

Restyle the existing Astro site in place. It keeps the content collections,
data files and routes, plus:

- theme tokens in Tailwind 4
- two Google fonts through Astro's font API
- React islands for the toggle, the menu and the Works switcher
- a dithered hero image generated once by a small script with `sharp` and
  committed as an asset

Alternatives considered:

- **Animated canvas dithering at runtime** (closer to Sarah's moving
  animals): more JS and more risk for little gain. It can be added later on
  top of the same asset.
- **GitHub preview images inside the Works frames:** 4 of the 7 repos 404,
  and the image service rate-limits. Generated pixel title cards are
  reliable and match the style.

## Design

### Tokens

| | Light (Sarah) | Dark (Takuya) |
|---|---|---|
| background | `#fdfcf9` paper | `#202023` charcoal |
| text | ink `#3b4bd8` | `rgba(255,255,255,.92)` |
| muted | ink at 70% | white at 60% |
| accent (links, underlines, hero art) | ink | periwinkle `#a7b4ff` |
| surface (greeting box, frames) | ink at 5% | white at 8% |
| lines | ink at 25% | white at 16% |

In light mode everything is one ink color, like Sarah's site. Dark mode is
white text on charcoal with periwinkle accents, like Takuya's site.

### Type

- **Pixelify Sans** (Google Fonts, OFL) for display text: the name, page
  titles and project titles in the Works frames.
- **DM Sans** (Google Fonts, OFL) for everything else.

### Theme

The first visit follows the system setting. The toggle (a square sun/moon
button, craftz-style) overrides it and the choice is saved in
`localStorage`. An inline head script applies the theme before paint.

### Navbar

Logo and name (pixel font) on the left. Lowercase links (`home`, `works`,
`gear`, `blog`), with the active one underlined, Sarah-style. The toggle sits
on the right. Below `md`, the links move into a dropdown behind a menu
button.

### Home (craftz.dog structure)

1. **Hero art:** an original dotted (ordered-dither) rendering of the
   owner's Alicante marina photo (`story.png`, castle + boat + him), drawn
   in the accent color, so it recolors with the theme (CSS mask). The dots
   fade in once on load.
2. **Greeting box:** a translucent rounded box: "¡Hi folks! I'm a full-stack
   mobile engineer based in Alicante, Spain."
3. **Name block:** "Egør Määjer" in the pixel font, the role line "Full-Stack
   Mobile Engineer ( iOS / Android / Backend )", and a round avatar (the logo
   for now; replace it with a photo later).
4. **Work:** craftz-style heading with a thick underline, the existing intro
   text, and a "my works ›" button to `/works`.
5. **Bio:** timeline with bold years.
6. **Skills:** list with level dots.
7. **I ♥:** interests.
8. **On the web:** YouTube, Instagram and GitHub buttons with monochrome
   icons in the accent color.

### Works (sarahli.ca structure)

- Title "Things I've built." in the pixel font, plus the subtitle "Projects
  I've built or am building."
- **From `md` up:** the project list on the left, each item with a ✦
  marker, the name and a type label (Library, CLI tool, Backend, Web app,
  Console app). The selected item is marked. On the right sits a browser
  frame: three dots, a label (`github.com/monokkai/<repo>` or
  `private repo`), and ↗ when there's a link. Inside the frame is a
  generated title card: the project name in the pixel font on a dotted
  field, plus the tags. Below the frame: name, status badge, description,
  tags, and a GitHub link. Clicking a list item swaps the preview (React
  island).
- **Phones, or no JS:** every project as a stacked card (frame + text).
- "Old works" sit in the list under an "older" label.
- **Repos that 404** (`e2e-tickets`, `nestjs-microservices`,
  `fitness-site`, `file-manager`) are marked `private` and show "Private
  repo" instead of a dead link (builder's call). The owner can flip each
  one back.
- Optional `image` field per work, for real screenshots later.

### Other pages

The same tokens, fonts and heading styles apply to the pages below. Their
structure stays.

- Gear: card grid with the product image on a surface tile.
- Blog: cards with hero image.
- Posts: readable prose in DM Sans.
- 404 page.

### Motion

Only two moments of motion:

- the hero dots fade in on load
- the Works preview cross-fades when the selected project changes

Both turn off under `prefers-reduced-motion`.

## Process

Build the home page first, then show screenshots in both themes and get an
OK before doing Works and the remaining pages. (Two earlier restyles were
rejected, so this checkpoint is deliberate.)

## Verification

- `npm test` (tests rewritten for the new look) and `npm run check` pass.
- Browser check at 360 / 768 / 1280px in light and dark: no horizontal
  scroll, the theme toggle persists across pages and reloads, the Works
  switcher works, and the mobile menu works.

## Left to the builder

- Exact spacing, the hero crop and dither scale, and how the components are
  split into files.

## Owner revisions (2026-11-30, during build)

- Home trimmed to sarahli.ca style: centered greeting heading (owner's own
  wording), "I'm a Full-Stack Mobile developer.", a small pixel sketch, and
  compact Skills. The greeting box, avatar, Work, Bio, I ♥ and On the web
  sections were removed.
- Navbar: centered lowercase links only (no name, no logo, no JS).
- **Dark theme and toggle removed.** The site is light only.
- Ink color is now **deep navy `#1e3a5f`** (replacing `#3b4bd8`), on paper
  `#fdfcf9`.
