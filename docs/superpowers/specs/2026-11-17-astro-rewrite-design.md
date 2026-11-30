# Astro rewrite — design

Date: 2026-11-17
Status: approved; styling revised by the owner during build (see "Look: owner's original styles")

## Intent

Rebuild maajer.io (Egør's portfolio) in Astro, starting from Astro's official
**blog** template (`npm create astro@latest -- --template blog`), the same base
uses.craftz.dog is built on. The gear section copies that site's _structure_:
every item is a Markdown post with its own page, and the gear page is a list
of cards linking to them. At the same time the site gets a better visual design
and works properly on phones, tablets and desktop.

Why: the owner likes how uses.craftz.dog works, wants content as Markdown
instead of hard-coded React, and wants the site to look and feel better.

## Goals

- Keep all current content: Home (intro, socials, skills, bio timeline,
  interests), Works (6 projects + 1 old), Gear (4 owned + 2 wishlist), Blog
  (2 posts). Nothing gets lost.
- Gear: list page → one detail page per item (image, one-line type, write-up,
  buy link). Owned items and wishlist items are separate sections.
- Blog posts live as Markdown/MDX in a content collection. Keep the template's
  RSS feed and sitemap.
- A more polished design. Dark by default, plus a light theme with a working
  toggle (the current toggle button doesn't do anything).
- Fully responsive from 375px up to 1440px: no horizontal scroll and tap
  targets of at least 44px.
- Fast: static HTML and optimized images. Today `ig.png` (5001×5001) and
  `alicante.webp` (3840×2160) ship at full size.

## Non-goals

- No CMS and no Inkdrop live-import pipeline (his `tools/import.mjs`).
- No new pages beyond the ones listed under Routes (no tags, search, or comments).
- No new writing beyond short gear write-ups drafted from the existing
  one-line descriptions.

## Anti-goals (a failure even if it works)

- Looking like a copy of craftz.dog. Borrow the structure, not his look or
  branding.
- Breaking existing URLs: `/`, `/works`, `/gear`, `/blog`, `/blog/my-story`,
  `/blog/spain` must all keep working.
- A heavy JS bundle. React loads only where something is interactive
  (islands), never for whole pages.

## Constraints

- Astro 7.4.x (latest is 7.4.12). The template needs Node ≥ 22.23.4; the
  local machine runs Node 25.2.
- npm (the repo already has `package-lock.json`).
- Rewrite **in place** in this repo, on a new branch `astro-rewrite` (builder's
  call), so `main` and whatever deploys from it stay untouched until the owner
  merges. The Next.js files are removed and the old version stays in git
  history.
- The working tree has uncommitted edits (Bio, Skills, page.tsx, tools.ts,
  README). Content is ported from the working copy, not from HEAD.
- Hosted on **Vercel** (owner confirmed). Vercel Analytics and Speed Insights
  stay. `wrangler.jsonc` is an unfinished Cloudflare setup and gets deleted.

## Approaches

|       | Approach                                                                   | Trade-off                                                                                 |
| ----- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| A     | Pure Astro + Tailwind, with the menu and theme toggle in plain JS          | Smallest and fastest, closest to the template                                             |
| **B** | **Astro + Tailwind + React islands for the interactive parts (his setup)** | **Chosen by the owner.** A little more JS, but room for richer interactive features later |
| —     | Fork craftzdog-uses                                                        | Dropped: it's his design and content, and most of the work would be removing them         |
| —     | Stay on Next.js                                                            | Dropped: contradicts the request                                                          |

## Decided by the owner

- Astro, scaffolded from the blog template.
- Gear items get individual pages, like uses.craftz.dog.
- Approach B: React for the interactive pieces.
- Better design, and responsive on all screen sizes.

## Design (builder's calls unless marked above)

### Stack

- Scaffold the blog template into a temp dir and move it into the repo (the
  repo isn't empty, so it can't be scaffolded in place).
- Add `@astrojs/react`, plus Tailwind 4 via `@tailwindcss/vite`. Keep
  `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `sharp`.
- `motion` (already a dependency) powers the animations in React islands.
- Static output, no SSR adapter. `astro.config` sets `site: https://maajer.io`.
- Vercel: `@vercel/analytics` and `@vercel/speed-insights` render through their
  Astro components (`@vercel/analytics/astro`, `@vercel/speed-insights/astro`)
  in the base layout. A `vercel.json` with `"framework": "astro"` makes Vercel
  build it as Astro even if the dashboard still says Next.js.
- `"check": "astro check"` script for type checking (adds `@astrojs/check` and
  `typescript`). Next's ESLint config goes away; no replacement linter.

### Routes

| Route                            | Source                                              |
| -------------------------------- | --------------------------------------------------- |
| `/`                              | Home                                                |
| `/works`                         | `src/data/works.ts`                                 |
| `/gear`                          | `gear` collection, list                             |
| `/gear/[slug]`                   | `gear` collection, detail                           |
| `/blog`                          | `blog` collection, list                             |
| `/blog/[slug]`                   | `blog` collection, post (slugs `my-story`, `spain`) |
| `/rss.xml`, `/sitemap-index.xml` | template                                            |
| `/404`                           | custom page in the site style                       |

### Content model

**`blog` collection** (keeps the template schema: `title`, `description`,
`pubDate`, `updatedDate?`, `heroImage?`):

- `my-story.mdx`. MDX so "I'm N years old" stays computed from 2008, as it is
  today. Hero: `story.png`. pubDate `2026-07-16` (builder's call; today the
  post only shows "2008 - 2026", so the range stays as a line under the title).
- `spain.md`. Hero: `alicante.webp`. pubDate `2026-09-01` (the post says
  "September 2026").
- Post text is copied as written. Only clear typos get fixed ("I' currenly
  studing spainsh" → "I'm currently studying Spanish"), and the owner gets a
  list of every fix.

**`gear` collection**, in `src/content/gear/*.md`:

```ts
{
  title: string; // "DJI Mic"
  subtitle: string; // one-line type, e.g. "Wireless microphone"
  thumbnail: image(); // from src/assets/gear/
  href: string; // buy / product link (existing URLs)
  status: "using" | "wishlist";
  order: number; // sort within its section
}
```

There are six entries: `k-and-f-concept-67`, `dji-mic`, `iphone-17-pro-max`,
`macbook-pro-16-m1-pro` (status `using`), plus `sony-zv-e10-ii` and
`sigma-18-50mm-f2-8` (status `wishlist`). Each body is a short draft (2–4
sentences) built only from facts already on the site: specs and what the item
is used for. No made-up personal experiences. The owner rewrites them later.

**Plain data files** (no detail pages, so no collection):

- `src/data/works.ts`: current works plus "Old works", same fields as today
  (`name`, `description`, `href`, `status?`, `tags`).
- `src/data/profile.ts`: skills with levels, bio timeline, interests, socials.
- `src/consts.ts`: site title "Egør Määjer", description "Software Engineer &
  Content Creator."

### Look: owner's original styles (final, 2026-11-17)

After two restyles were rejected, the owner asked to "delete all styles
you've made, and return my old styles". The site keeps the Astro structure,
content model, gear detail pages and approved content fixes, but every visual
detail now comes from the old Next.js site: `app/globals.css` tokens (Arial,
`#0a0a0a` dark background via `prefers-color-scheme`, `darkGray` `#1a1a1a`,
`lightGray` `#888888`), the old Navbar (React island with motion), Footer,
BasePage/SectionBody column, Skills/Bio/Interests, colored PNG social
icons, WorkItem, ToolItem, BlogCard and BlogPage. There is no theme toggle,
no custom font and no home-page strips. Sections below describing the
redesign are superseded where they conflict with this one.

### Layout and look

- **Container:** one centered column, about 44rem wide, with a 16px side
  gutter on phones and 24px from `sm` up.
- **Header:** sticky with a blurred translucent background. It holds the logo
  (`logo.png` is white on transparent, so it's color-inverted in light mode),
  the nav (Home, Works, Gear, Blog) with the active page marked, and the theme
  toggle. Below `md` the nav folds into a hamburger that opens an animated
  panel. **React island** (`client:load`).
- **Theme toggle:** **React island.** Every first visit shows dark (builder's
  call: it matches today's site, and following the system setting would show
  most visitors light). A click switches theme and the choice is saved in
  `localStorage`. An inline script in `<head>` applies the saved theme before
  paint (no flash), re-applies it after view-transition swaps, and leaves the
  HTML dark when JS is off.
- **Home:** greeting, tagline and intro paragraph. Social pills: YouTube,
  Instagram, GitHub. Discord is hidden while its link is the placeholder
  `https://discord.gg/`. Then Skills (with level dots), the Bio timeline and
  Interests: two columns from `md` up, one column on phones. New on Home: a
  "Latest posts" strip (2 newest) and a "Gear" strip (3 `using` items) linking
  to the new pages.
- **Gear list:** "Using now" and "Wishlist" sections. Each item is a card where
  the whole card links to the detail page. It shows the thumbnail on a soft
  tinted square (the product PNGs have transparent backgrounds), the name, and
  the subtitle. One column on phones, two from `sm` up.
- **Gear detail:** back link, title, subtitle, divider, large image, write-up
  styled as prose, and a "View product ↗" button that opens in a new tab.
  Wishlist items get a "Wishlist" badge.
- **Blog list:** cards with hero image, title, description and date. One
  column on phones, two from `sm` up.
- **Blog post:** back link, date, title, description, hero image, prose.
- **Works:** one row per project with name, status badge, description, tags as
  small chips and a GitHub link. The whole row is tappable. "Old works" sits
  below.
- **Footer:** © year, Egør Määjer, plus GitHub / LinkedIn / YouTube links.
  YouTube points to `@maajer0`, the same as Home. The current footer still
  links to `@lydd2`, an older channel.
- **Motion:** Astro view transitions (`<ClientRouter />`) between pages, and a
  subtle CSS fade-up on page content. Both turn off under
  `prefers-reduced-motion`.
- **Images:** move from `public/` to `src/assets/` and render with
  `astro:assets` `<Image>`, so they're resized and served as WebP. The favicon
  moves from `app/components/favicon.ico` to `public/favicon.ico`.
- **Type and color (revised by the owner, 2026-11-17):** plain neutral
  background like uses.craftz.dog (zinc `#18181b` dark, white light), fully
  monochrome with no color accent, black-and-white icons everywhere (social
  icons are `simple-icons` SVGs), and a Gotham-style font. Gotham is a paid
  font, so Montserrat (self-hosted via Astro's font API) stands in.
- **Header (revised by the owner):** modeled on uses.craftz.dog's navbar:
  logo + name and the page links on the left, then a segmented light/dark
  switch and (below `md`) a bordered menu button on the right, on a blurred
  sticky bar.

### Responsive rules

- Breakpoints: base (< 640) single column; `sm` (640) two-column grids; `md`
  (768) desktop nav and two-column Home.
- No horizontal scroll at any width. Tap targets ≥ 44px. Long words in text
  (URLs, tags) wrap.

### Cleanup

- Remove `app/`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`,
  `next-env.d.ts`, all Next/Chakra/Vercel-Next dependencies, and
  `.next/` from `.gitignore` (add `dist/`, `.astro/`).
- Update `AGENTS.md`: its "This is NOT the Next.js you know" note no longer
  applies. Replace it with a short Astro note.
- Rewrite `README.md` for Astro (dev/build/preview commands). Its current
  uncommitted edit adds three `# solarized-sonokai` lines, which look
  accidental. Drop them and tell the owner.
- Delete `wrangler.jsonc`.

## Verification

- `npm run build` and `npm run check` pass.
- In `astro preview`, every old URL plus every gear detail page returns 200.
- Check in a browser at 375 / 768 / 1280px, in both dark and light: no
  horizontal scroll, the mobile menu opens and closes, the theme survives
  page navigation and reloads, and images load.

## Left to the builder

- Exact font pairing, accent color, spacing scale and card styling, within the
  direction above.
- How components are split into files.

## Calls made while writing (owner to check)

- Work on branch `astro-rewrite`; nothing is committed or pushed unless the
  owner asks.
- First visit is always dark; the toggle switches to light and is remembered.
- Discord pill hidden until there's a real invite link.
- Footer YouTube link changed from `@lydd2` to `@maajer0`.
- New "Latest posts" and "Gear" strips on Home.
- Gear write-ups are drafts built from existing descriptions.
- Clear typos fixed in post and bio text, with a list given to the owner.
- `my-story` pubDate 2026-07-16 and `spain` pubDate 2026-09-01.
- The three `# solarized-sonokai` lines in README dropped.
