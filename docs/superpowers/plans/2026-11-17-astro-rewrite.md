# Astro Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Next.js portfolio with an Astro 7 site built from the blog template, with gear items as individual pages (uses.craftz.dog structure), a polished dark/light design, and full responsiveness.

**Architecture:** A static Astro site. Pages are `.astro`. Blog and gear are content collections. Works and profile are typed data files. React is used only for two islands, the mobile nav menu and the theme toggle. Tailwind 4 via the Vite plugin does all styling, with theme tokens as CSS variables.

**Tech Stack:** Astro 7.4.x, @astrojs/react, @astrojs/mdx, @astrojs/rss, @astrojs/sitemap, Tailwind 4 (`@tailwindcss/vite`), motion, @vercel/analytics, @vercel/speed-insights, node:test for build-output tests.

**Spec:** `docs/superpowers/specs/2026-11-17-astro-rewrite-design.md`

## Global Constraints

- Work on branch `astro-rewrite`. **No commits or pushes unless the owner asks.** Each task ends with a checkpoint (tests pass), not a commit.
- Astro `^7.4.12`; Node ≥ 22.23.4; npm.
- Before writing Astro code, read the relevant guide in `node_modules/astro/` docs or https://docs.astro.build for anything you're unsure of in Astro 7 (content layer `glob` loader, `render()`, `<ClientRouter />`, `astro:assets`). Don't rely on Astro 2–4 APIs.
- React only inside `NavMenu.tsx` and `ThemeToggle.tsx`. No other `client:*` directives.
- `site: "https://maajer.io"`; site title `Egør Määjer`; description `Software Engineer & Content Creator.`
- URLs that must keep working: `/`, `/works`, `/gear`, `/blog`, `/blog/my-story`, `/blog/spain`.
- YouTube link everywhere: `https://www.youtube.com/@maajer0`. No Discord link anywhere.
- First visit renders dark; `localStorage` key `theme` stores `"light"` or `"dark"`.
- Breakpoints: base < 640, `sm` 640, `md` 768. Container max width 44rem; side gutter 16px base, 24px from `sm`.
- Every external link: `target="_blank" rel="noopener noreferrer"`.
- Copy ported from the current site's working tree. Fix only clear typos and record each one in `docs/superpowers/plans/2026-11-17-typo-fixes.md` (original → fixed, file).

## Review Focus

1. **Narrow phones (360px):** long tag rows, long product names and URLs must wrap. `scrollWidth <= innerWidth` on every page. *(Task 7 browser check)*
2. **Navigating with view transitions:** after a client-side navigation the theme stays, there's no flash, the mobile menu closes and still opens, and the active nav item updates. *(Task 2 test + Task 7 browser check)*
3. **JS disabled:** a phone visitor can still reach every page. The footer carries a plain `<a>` nav, and the HTML renders dark. *(Task 2 test)*
4. **Light mode visibility:** the white `logo.png` and the transparent product PNGs stay visible on a light background. *(Task 2 test asserts the logo's invert class; Task 7 browser check)*
5. **`prefers-reduced-motion: reduce`:** no fade-up animation, no menu slide, and view transitions turned off. *(Task 2 test asserts the CSS media rule exists)*

---

## File Structure

```
astro.config.mjs            integrations + tailwind vite plugin + site
vercel.json                 { "framework": "astro" }
package.json                scripts: dev, build, preview, check, test
tsconfig.json               template's, plus "jsx": "react-jsx", "jsxImportSource": "react"
tests/site.test.mjs         node:test assertions over dist/ HTML
src/
  consts.ts                 SITE_TITLE, SITE_DESCRIPTION, NAV_LINKS
  content.config.ts         blog + gear collections
  content/blog/             my-story.mdx, spain.md
  content/gear/             6 × .md
  data/profile.ts           skills, timeline, interests, socials
  data/works.ts             works, oldWorks
  assets/                   logo.png, story.png, alicante.webp, icons/*, gear/*
  styles/global.css         tailwind, tokens, base, prose, motion rules
  layouts/BaseLayout.astro  html shell: BaseHead, theme script, ClientRouter, Header, main, Footer, analytics
  layouts/ArticleLayout.astro  back link + title block + image + prose slot (blog post & gear detail)
  components/BaseHead.astro    (template, kept)
  components/FormattedDate.astro (template, kept)
  components/Header.astro      logo + <NavMenu client:load> + <ThemeToggle client:load>
  components/NavMenu.tsx       React island
  components/ThemeToggle.tsx   React island
  components/Footer.astro
  components/SocialPill.astro
  components/SectionHeading.astro
  components/GearCard.astro
  components/PostCard.astro
  components/WorkRow.astro
  pages/index.astro  works.astro  404.astro  rss.xml.js
  pages/gear/index.astro  pages/gear/[...slug].astro
  pages/blog/index.astro  pages/blog/[...slug].astro
```

Removed: `app/`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `next-env.d.ts` (if present), `wrangler.jsonc`, template's `src/pages/about.astro`, `src/components/Header*.astro` from the template (replaced), template sample posts and placeholder images.

---

### Task 1: Scaffold Astro, remove Next.js, test harness

**Files:**
- Create: the template files listed above (via scaffold), `vercel.json`, `tests/site.test.mjs`
- Modify: `package.json`, `.gitignore`, `astro.config.mjs`, `tsconfig.json`
- Delete: the Next.js files listed under Removed; move `public/*.{png,webp}` → `src/assets/` (icons → `src/assets/icons/`, gear images → `src/assets/gear/`); `app/components/favicon.ico` → `public/favicon.ico`

**Interfaces:**
- Produces: `npm test` = `astro build && node --test tests/`. `tests/site.test.mjs` exports helper `read(path: string): string` (reads `dist/<path>`) used by every later task's tests.

- [ ] **Step 1:** `git switch -c astro-rewrite`. Scaffold with `npm create astro@latest <scratchpad>/astro-blog -- --template blog --no-install --no-git --skip-houston` and copy its contents into the repo root (don't overwrite `public/`, `docs/`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`).
- [ ] **Step 2:** Delete the Next.js files, then rewrite `package.json` deps: remove next, react-dom's Next peers, eslint*, @chakra-ui/icons, @tailwindcss/postcss. Run `npx astro add react mdx sitemap --yes`, then `npm i tailwindcss @tailwindcss/vite motion @vercel/analytics @vercel/speed-insights` and `npm i -D @astrojs/check typescript`. Scripts: `dev`, `build`, `preview`, `check: "astro check"`, `test: "astro build && node --test tests/"`.
- [ ] **Step 3:** `astro.config.mjs`: `site: "https://maajer.io"`, integrations `mdx()`, `sitemap()`, `react()`, `vite.plugins: [tailwindcss()]`. `.gitignore`: replace Next entries with `dist/`, `.astro/`; keep `node_modules`, `.env*`, `.DS_Store`. `vercel.json`: `{ "framework": "astro" }`.
- [ ] **Step 4: Write the failing test** in `tests/site.test.mjs`:

```js
test("build emits home, rss and sitemap", () => {
  assert.ok(existsSync("dist/index.html"));
  assert.ok(existsSync("dist/rss.xml"));
  assert.ok(existsSync("dist/sitemap-index.xml"));
});
test("no Next.js leftovers", () => {
  for (const f of ["app", "next.config.ts", "wrangler.jsonc", "postcss.config.mjs"])
    assert.ok(!existsSync(f), f);
});
```

- [ ] **Step 5:** Run `npm test`. Expected: PASS (the template builds). If the template's sample pages fail because images moved, fix the imports only. Pages get replaced later.
- [ ] **Step 6:** Run `npm run check`. Expected: 0 errors.

---

### Task 2: Base layout, design tokens, header islands, footer

**Files:**
- Create: `src/styles/global.css` (replace template's), `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/NavMenu.tsx`, `src/components/ThemeToggle.tsx`, `src/components/Footer.astro`, `src/components/SectionHeading.astro`, `src/consts.ts` (replace)
- Modify: `src/components/BaseHead.astro` (title/description defaults, favicon path)
- Test: `tests/site.test.mjs`

**Interfaces:**
- Produces:
  - `src/consts.ts`: `SITE_TITLE: string`, `SITE_DESCRIPTION: string`, `NAV_LINKS: { label: string; href: string }[]` = Home `/`, Works `/works`, Gear `/gear`, Blog `/blog`.
  - `BaseLayout.astro` props `{ title?: string; description?: string; image?: ImageMetadata }`; default slot = page content inside `<main class="container …">`.
  - `NavMenu.tsx`: `export default function NavMenu(props: { links: { label: string; href: string }[]; currentPath: string }): JSX.Element`. Desktop (≥ md) inline links; below md a 44×44 hamburger toggling an animated panel (`motion`). The panel closes on link click and on `astro:after-swap`.
  - `ThemeToggle.tsx`: `export default function ThemeToggle(): JSX.Element`. Toggles the `light` class on `<html>`, writes `localStorage.theme`, 44×44 button with an `aria-label` that says which theme it switches to.
  - `SectionHeading.astro` props `{ title: string; href?: string; linkLabel?: string }`.
  - Theme rule: `<html>` has no class = dark; class `light` = light. Inline `is:inline` head script reads `localStorage.theme`, adds `light` if `"light"`, and repeats on `astro:after-swap`.

- [ ] **Step 1: Write the failing tests:**

```js
test("layout: nav, theme script, footer", () => {
  const html = read("index.html");
  for (const href of ['href="/works"', 'href="/gear"', 'href="/blog"']) assert.match(html, new RegExp(href));
  assert.match(html, /localStorage/);                 // inline theme script
  assert.doesNotMatch(html, /<html[^>]*class="[^"]*light/); // dark when JS off
  assert.match(html, /<footer[\s\S]*href="\/gear"[\s\S]*<\/footer>/); // no-JS nav
  assert.match(html, /youtube\.com\/@maajer0/);
  assert.doesNotMatch(html, /@lydd2|discord\.gg/);
});
test("light-mode logo is inverted", () => {
  assert.match(read("index.html"), /<img[^>]*alt="Egør Määjer logo"[^>]*class="[^"]*(in-\[\.light\]|light:)[^"]*invert/);
});
test("reduced motion rule shipped", () => {
  const css = readdirSync("dist/_astro").filter(f => f.endsWith(".css")).map(f => read(`_astro/${f}`)).join("");
  assert.match(css, /prefers-reduced-motion/);
});
```

(Adjust the logo-class regex to whichever Tailwind variant you define for `.light`, but it must be a variant that applies `invert` only in light mode.)

- [ ] **Step 2:** Run `npm test`. Expected: FAIL on these three.
- [ ] **Step 3:** Implement. Load the **frontend-design** skill first. Pick at most two self-hosted font families and one accent color. Define tokens in `@theme` (`--color-bg`, `--color-fg`, `--color-muted`, `--color-surface`, `--color-border`, `--color-accent`) with dark values on `:root` and light values on `:root.light`, plus `@custom-variant light (&:where(.light, .light *));`. The `.prose` styles cover blog and gear bodies. Add the `fade-up` keyframe and a `prefers-reduced-motion: reduce` block that disables animations and `::view-transition-*`. The header is sticky with `backdrop-blur`. The footer shows © year, Egør Määjer, a nav (`NAV_LINKS`), and GitHub (`https://github.com/monokkai`), LinkedIn (`https://www.linkedin.com/in/igor-mayer-688614374/`) and YouTube. BaseLayout includes `<ClientRouter />`, `<Analytics />` from `@vercel/analytics/astro` and `<SpeedInsights />` from `@vercel/speed-insights/astro`.
- [ ] **Step 4:** Run `npm test` and `npm run check`. Expected: PASS, 0 errors.

---

### Task 3: Home page

**Files:**
- Create: `src/data/profile.ts`, `src/components/SocialPill.astro`, `src/pages/index.astro` (replace)
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `BaseLayout`, `SectionHeading`; `GearCard` and `PostCard` (Tasks 5–6). Build the Home strips in this task with placeholders commented `// strips added in Task 5/6`, then fill them in those tasks.
- Produces (`src/data/profile.ts`):
  - `skills: { name: string; level: "Experienced" | "Intermediate" | "Basic" }[]`, with values copied from `app/components/Skills.tsx`
  - `timeline: { year: string; text: string }[]`, from `app/components/Bio.tsx`
  - `interests: string[]`, from `app/components/Interests.tsx`
  - `socials: { label: string; href: string; icon: ImageMetadata }[]`: YouTube `@maajer0`, Instagram `https://www.instagram.com/dimaajer0`, GitHub `https://github.com/monokkai`
- `SocialPill.astro` props `{ label: string; href: string; icon: ImageMetadata }`.

- [ ] **Step 1: Write the failing test:**

```js
test("home content", () => {
  const html = read("index.html");
  for (const s of ["Egør", "Full-Stack Mobile Engineer", "TypeScript", "Rust", "2008", "Alicante", "Basketball", "Thai Boxing", "instagram.com/dimaajer0"])
    assert.ok(html.includes(s), s);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the Home page following the spec's Home section: hero (h1 greeting, tagline, intro paragraph copied from `app/page.tsx`), social pills, then Skills | (Bio + Interests) as one column below `md` and two from `md` up. Skill level dots: Experienced = fg, Intermediate = muted, Basic = muted at 40%.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.

---

### Task 4: Works page

**Files:**
- Create: `src/data/works.ts`, `src/components/WorkRow.astro`, `src/pages/works.astro`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Produces: `type Work = { name: string; description: string; href?: string; status?: string; tags: string[] }`; `works: Work[]` (from `app/works/works.ts`) and `oldWorks: Work[]` (from `app/works/page.tsx`). `WorkRow.astro` props `Work`.

- [ ] **Step 1: Write the failing test:**

```js
test("works page", () => {
  const html = read("works/index.html");
  for (const n of ["Mockmate", "DevSecOps CLI Tool", "Go &amp; C++ Metrics Pipeline", "E2E Tickets Selling App", "NestJS Microservices", "Fitness Site", "C# Console File Manager", "In Progress"])
    assert.ok(html.includes(n), n);
  assert.match(html, /href="https:\/\/github\.com\/monokkai\/mockmate"[^>]*target="_blank"/);
});
```

- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement. Each row is a single `<a>` card (whole row tappable, ≥ 44px tall) with name, status badge, description, tag chips (`flex-wrap`) and a "GitHub ↗" affordance. "Old works" goes under a `SectionHeading`.
- [ ] **Step 4:** Run it. Expected: PASS.

---

### Task 5: Gear collection, list and detail pages

**Files:**
- Modify: `src/content.config.ts`
- Create: `src/content/gear/{k-and-f-concept-67,dji-mic,iphone-17-pro-max,macbook-pro-16-m1-pro,sony-zv-e10-ii,sigma-18-50mm-f2-8}.md`, `src/layouts/ArticleLayout.astro`, `src/components/GearCard.astro`, `src/pages/gear/index.astro`, `src/pages/gear/[...slug].astro`
- Modify: `src/pages/index.astro` (Gear strip: 3 `using` items by `order`)
- Test: `tests/site.test.mjs`

**Interfaces:**
- Produces:
  - `gear` collection schema (glob loader, `./src/content/gear`, `**/*.md`): `{ title: z.string(), subtitle: z.string(), thumbnail: image(), href: z.url(), status: z.enum(["using","wishlist"]), order: z.number() }`
  - `ArticleLayout.astro` props `{ title: string; subtitle?: string; backHref: string; backLabel: string; image?: ImageMetadata; date?: Date; dateNote?: string; badge?: string }`; default slot = prose body; named slot `actions` (buttons under the body).
  - `GearCard.astro` props `{ entry: CollectionEntry<"gear"> }`. The whole card is one link to `/gear/<id>`.

- [ ] **Step 1: Write the failing tests:**

```js
const gear = ["k-and-f-concept-67","dji-mic","iphone-17-pro-max","macbook-pro-16-m1-pro","sony-zv-e10-ii","sigma-18-50mm-f2-8"];
test("gear list shows both sections and links every item", () => {
  const html = read("gear/index.html");
  assert.ok(html.includes("Using now") && html.includes("Wishlist"));
  for (const g of gear) assert.ok(html.includes(`href="/gear/${g}"`), g);
});
test("each gear page has title, image and external product link", () => {
  for (const g of gear) {
    const html = read(`gear/${g}/index.html`);
    assert.match(html, /<h1/);
    assert.match(html, /<img[^>]*src="\/_astro\//);
    assert.match(html, /<a[^>]*href="https?:\/\/[^"]+"[^>]*target="_blank"[^>]*>[^<]*View product/);
  }
  assert.ok(read("gear/sony-zv-e10-ii/index.html").includes("Wishlist"));
});
```

- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Write the 6 entries. Titles, links and images come from `app/gear/tools.ts`, with subtitles: Tripod, Wireless microphone, Phone / everyday carry, Laptop / main dev machine, Mirrorless camera, Camera lens. Bodies are 2–4 sentences using only the facts in each item's current description. Implement the collection, card (thumbnail on a `surface` tinted square with `object-contain`, name, subtitle), list page (two sections, one column below `sm`, two from `sm`), and detail page (`getStaticPaths` from `getCollection("gear")`, `render(entry)`, a `ArticleLayout` with `backHref="/gear"` and a "View product ↗" action, `badge="Wishlist"` for wishlist items). Fill the Home Gear strip.
- [ ] **Step 4:** Run `npm test` and `npm run check`. Expected: PASS, 0 errors.

---

### Task 6: Blog collection, list, posts, RSS

**Files:**
- Modify: `src/content.config.ts` (keep the template's `blog` schema)
- Create: `src/content/blog/my-story.mdx`, `src/content/blog/spain.md`, `src/components/PostCard.astro`, `src/pages/blog/index.astro` (replace), `src/pages/blog/[...slug].astro` (replace)
- Modify: `src/pages/rss.xml.js`, `src/pages/index.astro` (Latest posts strip: 2 newest)
- Delete: template sample posts, `src/layouts/BlogPost.astro`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `ArticleLayout` (Task 5).
- Produces: `PostCard.astro` props `{ entry: CollectionEntry<"blog"> }`.

- [ ] **Step 1: Write the failing tests:**

```js
test("old blog URLs and content", () => {
  const story = read("blog/my-story/index.html");
  assert.ok(story.includes("My Story") && story.includes("2008") && story.includes(`${new Date().getFullYear() - 2008}`));
  const spain = read("blog/spain/index.html");
  assert.ok(spain.includes("Moving to Spain") && spain.includes("Alicante"));
  assert.ok(!existsSync("dist/blog/first-post"));
});
test("blog list and rss", () => {
  const list = read("blog/index.html");
  assert.ok(list.includes('href="/blog/my-story"') && list.includes('href="/blog/spain"'));
  const rss = read("rss.xml");
  assert.ok(rss.includes("Moving to Spain") && rss.includes("My Story"));
});
```

- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Port both posts' paragraphs from `app/blog/*/page.tsx`, keeping the paragraph order and wording (typo fixes go in the typo log). `my-story.mdx` frontmatter `pubDate: 2026-07-16`, `heroImage: ../../assets/story.png`; the age is computed in MDX with `{new Date().getFullYear() - 2008}`; `dateNote: "2008 – 2026"` is shown under the title. `spain.md`: `pubDate: 2026-09-01`, `heroImage: ../../assets/alicante.webp`. List cards: hero, title, description, date; one column below `sm`, two from `sm`; newest first. Fill the Home Latest posts strip.
- [ ] **Step 4:** Run `npm test` and `npm run check`. Expected: PASS, 0 errors.

---

### Task 7: 404, docs, cleanup, browser verification

**Files:**
- Create: `src/pages/404.astro`, `docs/superpowers/plans/2026-11-17-typo-fixes.md` (if not already created)
- Modify: `README.md` (Astro commands; drop `# solarized-sonokai` lines), `AGENTS.md` (replace the Next.js note with: "Astro 7 site. Read node_modules/astro docs / docs.astro.build before using unfamiliar APIs.")
- Test: `tests/site.test.mjs` + browser

- [ ] **Step 1: Write the failing test:**

```js
test("404 page and no unused React islands", () => {
  assert.ok(read("404.html").includes('href="/"'));
  const islands = (read("index.html").match(/<astro-island/g) || []).length;
  assert.ok(islands <= 2, `islands: ${islands}`);
});
```

- [ ] **Step 2:** Run it. Expected: FAIL (no 404).
- [ ] **Step 3:** Implement the 404 page in the site style, then update the README and AGENTS.md.
- [ ] **Step 4:** Run `npm test` and `npm run check`. Expected: PASS, 0 errors.
- [ ] **Step 5: Browser check** with `npm run preview` in the built-in browser. At 360, 768 and 1280 wide, in dark and in light, on `/`, `/works`, `/gear`, `/gear/dji-mic`, `/blog`, `/blog/my-story`, `/404`:
  - `document.documentElement.scrollWidth <= window.innerWidth`
  - logo and product images visible
  - the mobile menu opens, closes, and closes after navigating
  - the theme survives client-side navigation and a reload
  - no console errors

  Fix anything that fails and re-run.
- [ ] **Step 6:** Hand over: summary, the typo-fix list, and the note that the owner merges `astro-rewrite` when happy (Vercel builds Astro via `vercel.json`).
