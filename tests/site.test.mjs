import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

export const read = path => readFileSync(`dist/${path}`, "utf8");
const imgTags = html => html.match(/<img\b[^>]*>/g) || [];
const allCss = () =>
  readdirSync("dist/_astro")
    .filter(f => f.endsWith(".css"))
    .map(f => read(`_astro/${f}`))
    .join("");

test("build emits home, rss and sitemap", () => {
  assert.ok(existsSync("dist/index.html"));
  assert.ok(existsSync("dist/rss.xml"));
  assert.ok(existsSync("dist/sitemap-index.xml"));
});

test("no Next.js leftovers", () => {
  for (const f of [
    "app",
    "next.config.ts",
    "wrangler.jsonc",
    "postcss.config.mjs",
    "eslint.config.mjs",
  ])
    assert.ok(!existsSync(f), f);
});

// --- Task 1: tokens, fonts, theme, nav -------------------------------------

test("themes: paper + navy ink by default, inverted craftz.dog charcoal + white text, remembered", () => {
  const css = allCss();
  const html = read("index.html");
  for (const v of ["#fdfcf9", "#1e3a5f"])
    assert.match(css, new RegExp(v, "i"), v);
  assert.doesNotMatch(css, /#3b4bd8|#0b7a75|#a7b4ff/i);
  assert.match(
    css,
    /\.theme-invert\s*\{[^}]*--color-bg:\s*#202023[^}]*--color-fg:\s*(#ffffffeb|rgba?\(255,\s*255,\s*255,\s*\.92\))/i,
    "craftz.dog charcoal tokens"
  );
  // the theme class must not collide with Tailwind's `invert` filter utility (it photo-inverts the page)
  assert.doesNotMatch(css, /:root\.invert\b/);
  const inline = (
    html.match(/<script(?![^>]*src=)[^>]*>[\s\S]*?<\/script>/g) || []
  ).join("\n");
  assert.match(inline, /localStorage/);
  assert.match(inline, /classList\.add\(['"]theme-invert['"]\)/);
  assert.match(html + css, /VT323/);
  assert.doesNotMatch(html + css, /Pixelify/);
  assert.match(html + css, /DM Sans/);
});

test("navbar: centered lowercase links, blog link replaced by a small invert-theme icon", () => {
  const html = read("index.html");
  const header = (html.match(/<header[\s\S]*?<\/header>/) || [""])[0];
  for (const [href, label] of [
    ["/", "home"],
    ["/works", "works"],
    ["/gear", "gear"],
  ])
    assert.match(
      header,
      new RegExp(`<a[^>]*href="${href}"[^>]*>\\s*${label}\\s*<`),
      href
    );
  assert.doesNotMatch(header, /href="\/blog"/);
  assert.match(header, /<button[^>]*data-theme-toggle[^>]*aria-label="[^"]+"/);
  assert.match(header, /justify-center/);
  assert.doesNotMatch(header, /Egør Määjer|<astro-island/);
});

test("theme switch animates with a pixel wave and respects reduced motion", () => {
  const js =
    readdirSync("dist/_astro")
      .filter(f => f.endsWith(".js"))
      .map(f => read(`_astro/${f}`))
      .join("\n") + read("index.html");
  assert.ok(/prefers-reduced-motion/.test(js), "respects reduced motion");
  assert.ok(/data-theme-toggle/.test(js), "wired to the toggle");
  assert.ok(/getContext\(["'`]2d["'`]\)/.test(js), "canvas pixel wave");
});

test("reduced motion rule shipped", () => {
  assert.match(allCss(), /prefers-reduced-motion/);
});

test("social links: owner's YouTube channel, no old channel, no Discord", () => {
  const html = read("index.html");
  assert.match(html, /youtube\.com\/@[\w.-]+/); // handle is the owner's (currently @itismaaj)
  assert.doesNotMatch(html, /@lydd2|discord\.gg/);
});

// --- content that must survive ----------------------------------------------

const gear = [
  "k-and-f-concept-67",
  "dji-mic",
  "iphone-17-pro-max",
  "macbook-pro-16-m1-pro",
  "sony-zv-e10-ii",
  "sigma-18-50mm-f2-8",
];

test("gear list links every item to its page", () => {
  const html = read("gear/index.html");
  for (const g of gear) assert.ok(html.includes(`href="/gear/${g}"`), g);
});

test("each gear page has title, image and external Buy link", () => {
  for (const g of gear) {
    const html = read(`gear/${g}/index.html`);
    assert.match(html, /<h1/, g);
    assert.ok(
      imgTags(html).some(t => /src="\/_astro\//.test(t)),
      `${g} image`
    );
    assert.match(
      html,
      /<a[^>]*href="https?:\/\/[^"]+"[^>]*target="_blank"[^>]*>[\s\S]{0,60}Buy/,
      g
    );
  }
});

test("old blog URLs and content", () => {
  const story = read("blog/my-story/index.html");
  assert.ok(
    story.includes("My Story") &&
      story.includes(`${new Date().getFullYear() - 2008}`)
  );
  const spain = read("blog/spain/index.html");
  assert.ok(
    spain.includes("Moving to Spain") && spain.includes("September 2026")
  );
});

test("blog list and rss", () => {
  const list = read("blog/index.html");
  assert.ok(
    list.includes('href="/blog/my-story"') &&
      list.includes('href="/blog/spain"')
  );
  const rss = read("rss.xml");
  assert.ok(rss.includes("Moving to Spain") && rss.includes("My Story"));
});

test("404 page links home", () => {
  assert.ok(read("404.html").includes('href="/"'));
});

// --- home (Sarah-style: hi + short title + skills, nothing more) -------------

test("home: centered hi + short title + GitHub contribution graph + compact skills — nothing more", () => {
  const html = read("index.html");
  const main = (html.match(/<main[\s\S]*<\/main>/) || [""])[0];
  assert.match(main, /<h1[^>]*>\s*¡?hi[^<]+<\/h1>/i); // greeting wording is the owner's
  assert.match(main, /full-?stack mobile developer/i); // tagline wording is the owner's
  assert.match(main, />Skills</);
  for (const sk of [
    "TypeScript",
    "Python",
    "Swift",
    "Kotlin",
    "AWS",
    "Go",
    "Rust",
  ])
    assert.ok(main.includes(sk), sk);
  assert.match(
    main,
    /<ul[^>]*max-w-(sm|md)[^>]*text-(xs|sm)/,
    "compact skills list"
  );
  for (const gone of [
    ">Work<",
    ">Bio<",
    ">I ♥<",
    ">On the web<",
    "based in Alicante",
  ])
    assert.ok(!main.includes(gone), `should be gone: ${gone}`);
});

test("home shows the GitHub contribution graph instead of the pixel sketch", () => {
  const main = (read("index.html").match(/<main[\s\S]*<\/main>/) || [""])[0];
  assert.doesNotMatch(main, /hero-dither/);
  const svg = (main.match(
    /<svg[^>]*aria-label="[^"]*contributions[^"]*"[\s\S]*?<\/svg>/
  ) || [""])[0];
  assert.ok(svg, "contribution graph svg");
  const cells = svg.match(/<rect\b/g) || [];
  assert.ok(cells.length >= 300, `day squares: ${cells.length}`);
  assert.match(
    svg,
    /<title>\d+ contributions? on [A-Z][a-z]{2} \d{1,2}, \d{4}<\/title>|<title>No contributions on /
  );
  assert.match(main, /[\d,]+<\/span>\s*contributions in the last year/);
  assert.match(main, /href="https:\/\/github\.com\/monokkai"/);
});

test("contribution parser reads GitHub's calendar markup", async () => {
  const { parseContributions } = await import(
    "../src/lib/github-contributions.js"
  );
  const html = `
    <td data-date="2025-12-07" id="contribution-day-component-0-1" data-level="3" class="ContributionCalendar-day"></td>
    <td data-date="2025-11-30" id="contribution-day-component-0-0" data-level="2" class="ContributionCalendar-day"></td>
    <td data-date="2025-12-14" id="contribution-day-component-0-2" data-level="0" class="ContributionCalendar-day"></td>
    <tool-tip for="contribution-day-component-0-0" popover="manual">9 contributions on November 30th.</tool-tip>
    <tool-tip for="contribution-day-component-0-1" popover="manual">1,020 contributions on December 7th.</tool-tip>
    <tool-tip for="contribution-day-component-0-2" popover="manual">No contributions on December 14th.</tool-tip>`;
  const { days, total } = parseContributions(html);
  assert.deepEqual(
    days.map(d => d.date),
    ["2025-11-30", "2025-12-07", "2025-12-14"],
    "sorted by date"
  );
  assert.deepEqual(
    days.map(d => d.count),
    [9, 1020, 0]
  );
  assert.deepEqual(
    days.map(d => d.level),
    [2, 3, 0]
  );
  assert.equal(total, 1029);
  assert.deepEqual(parseContributions("<html>nothing here</html>"), {
    days: [],
    total: 0,
  });
});

// --- Works (sarahli.ca layout, craftz.dog badges) ------------------------------

const allWorks = [
  "Go &amp; C++ Metrics Pipeline",
  "NestJS Microservices",
  "Fitness Site",
  "C# Console File Manager",
];
const hiddenWorks = [
  "Mockmate",
  "DevSecOps CLI Tool",
  "E2E Tickets Selling App",
];
const oldLinks = [
  "monokkai/Nest.js-Microservices-Arcitecture",
  "monokkai/fitness-site-front",
  "monokkai/go-cpp-metrics-pipeline",
];
const deadRepos = [
  "e2e-tickets",
  "nestjs-microservices",
  "fitness-site",
  "file-manager",
  "final-nestjs-project",
];

test("works: title, every project listed server-side, interactive island", () => {
  const html = read("works/index.html");
  assert.match(html, /<h1[^>]*font-display[^>]*>[^<]+<\/h1>/); // title wording is the owner's
  for (const n of allWorks) assert.ok(html.includes(n), n);
  for (const n of hiddenWorks)
    assert.ok(!html.includes(n), `hidden for now: ${n}`);
  assert.match(html, /<astro-island/);
  assert.ok(!html.includes("✦"), "old star marker replaced");
  assert.match(
    html,
    /<span[^>]*font-display[^>]*>\s*&gt;\s*<\/span>/,
    "terminal prompt marker"
  );
});

test("works: uses the owner's old project links and no dead ones", () => {
  const html = read("works/index.html");
  for (const l of oldLinks) assert.ok(html.includes(`github.com/${l}`), l);
  for (const r of deadRepos)
    assert.doesNotMatch(html, new RegExp(`monokkai/${r}(&quot;|")`), r);
});

test("works: project screenshots from the old site are shown", () => {
  const html = read("works/index.html");
  for (const img of ["micros", "fitness-site", "cs-console"])
    assert.match(
      html,
      new RegExp(`/_astro/${img}\\.[^"&]*\\.(webp|png|jpg)`),
      img
    );
});

test("works: selected project shows a browser frame and craftz-style badges", () => {
  const html = read("works/index.html");
  assert.match(html, /github\.com\/monokkai\/go-cpp-metrics-pipeline/);
  for (const b of [">type<", ">stack<"]) assert.ok(html.includes(b), b);
});

// --- other pages share the look ------------------------------------------------

test("gear, blog, post and 404 titles use the display font; no leftover old classes", () => {
  for (const page of [
    "gear/index.html",
    "gear/dji-mic/index.html",
    "blog/index.html",
    "blog/spain/index.html",
    "404.html",
  ]) {
    const html = read(page);
    assert.match(html, /<h1[^>]*class="[^"]*font-display/, page);
    assert.doesNotMatch(html, /lightGray|darkGray|w-\[90%\]/, page);
  }
});

test("post body is styled prose", () => {
  assert.match(read("blog/spain/index.html"), /class="[^"]*\bprose\b/);
  assert.match(allCss(), /\.prose/);
});

test("works: Fitness Site lists its microservices with real repo links", () => {
  const html = read("works/index.html");
  for (const s of [
    "API gateway",
    "auth",
    "users",
    "training",
    "rewards",
    "notification",
    "cookie",
    "guards",
    "NGINX",
  ])
    assert.ok(html.includes(s), s);
  for (const repo of [
    "Api-Gateway",
    "Auth",
    "Users",
    "Training",
    "Rewards",
    "Notification",
    "Cookie",
    "Guards",
    "Nginx",
  ])
    assert.ok(
      html.includes(`github.com/monokkai/Fitness-Site-${repo}-Service`),
      repo
    );
});

test("gear: minimal rows like the old site — small icon, name, description, Buy", () => {
  const html = read("gear/index.html");
  const icons = imgTags(html).filter(t => /class="[^"]*\bsize-full\b/.test(t));
  assert.ok(icons.length >= 6, `small icons: ${icons.length}`);
  const buys = html.match(/<a[^>]*target="_blank"[^>]*>\s*Buy\s*<\/a>/g) || [];
  assert.ok(buys.length >= 6, `Buy buttons: ${buys.length}`);
  assert.doesNotMatch(html, /aspect-\[4\/3\]/, "no big image tiles");
});

test("gear item page: small image, no big frame", () => {
  const html = read("gear/dji-mic/index.html");
  assert.ok(
    imgTags(html).some(t => /class="[^"]*\bsize-(24|28|32)\b/.test(t)),
    "small product image"
  );
  assert.doesNotMatch(html, /aspect-\[16\/10\]/);
});

test("works: agenda app (Monokky) first with its collage, Mobile Git Core second", () => {
  const html = read("works/index.html");
  const listOrder = [
    ...html.matchAll(
      /leading-snug whitespace-nowrap md:whitespace-normal">([^<]+)</g
    ),
  ].map(m => m[1]);
  assert.equal(listOrder[1], "Mobile Git Core"); // first project's name is the owner's (currently "Monokky")
  assert.ok(
    !html.includes("agenda-app-apple"),
    "private repo: no link, no address"
  );
  assert.match(html, />no public repo</, "frame label for a private repo");
  assert.match(html, /available on request/i);
  assert.match(
    html,
    /<img[^>]*src="\/_astro\/agenda-app\.[^"]+"/,
    "collage shown in the frame"
  );
  assert.ok(html.includes("github.com/monokkai/mobile-git-core"));
  for (const s of ["SwiftUI", "Kotlin", "libgit2", "UniFFI"])
    assert.ok(html.includes(s), s);
});

// --- final review fixes ------------------------------------------------------------

test("review: gear names wrap instead of being cut off", () => {
  assert.doesNotMatch(read("gear/index.html"), /\btruncate\b/);
});

test("review: gear write-ups are not all muted; only blog posts soften the sign-off", () => {
  const css = allCss();
  assert.doesNotMatch(css, /\.prose\s*>\s*:last-child/);
  assert.match(css, /\.prose-signoff\s*>\s*:last-child/);
  assert.match(read("blog/spain/index.html"), /prose-signoff/);
  assert.doesNotMatch(read("gear/dji-mic/index.html"), /prose-signoff/);
});

test("review: footer copyright keeps AA contrast (no extra opacity)", () => {
  const footer = (read("index.html").match(/<footer[\s\S]*?<\/footer>/) || [
    "",
  ])[0];
  assert.doesNotMatch(footer, /opacity-\d+/);
});

test("review: empty skill squares are visible", () => {
  const main = (read("index.html").match(/<main[\s\S]*<\/main>/) || [""])[0];
  assert.match(main, /bg-fg\/30/);
  assert.doesNotMatch(main, /size-1\.5 bg-line/);
});

test("review: service links have a visible underline", () => {
  const js = readdirSync("dist/_astro")
    .filter(f => /^WorksExplorer.*\.js$/.test(f))
    .map(f => read(`_astro/${f}`))
    .join("");
  assert.match(js, /decoration-fg\/50/);
  assert.doesNotMatch(js, /underline decoration-line/);
});

test("review: only the latin normal font files are preloaded", () => {
  const preloads =
    read("index.html").match(/<link rel="preload"[^>]*as="font"/g) || [];
  assert.ok(preloads.length <= 2, `font preloads: ${preloads.length}`);
});

test("review: share image is a resized jpg, not the 4.5MB original", () => {
  const og =
    (read("index.html").match(/<meta property="og:image" content="([^"]+)"/) ||
      [])[1] || "";
  assert.match(og, /\/_astro\/[^"]+\.jpe?g$/, og);
  const file = og.replace(/^https?:\/\/[^/]+\//, "dist/");
  assert.ok(existsSync(file) && readFileSync(file).length < 400_000, `${file}`);
});

// --- blog design ---------------------------------------------------------------

test("blog list: one small even grid of all posts, no featured/older split", () => {
  const html = read("blog/index.html");
  assert.doesNotMatch(html, /Older posts/i);
  assert.match(html, /<ul[^>]*grid[^>]*sm:grid-cols-2[^>]*lg:grid-cols-3/);
  const cards = html.match(/<li>\s*<a[^>]*href="\/blog\/[^"]+"/g) || [];
  assert.equal(cards.length, 2, "every post is a grid card");
  assert.match(html, /\d+ min read/);
  assert.ok(
    html.indexOf("Moving to Spain") < html.indexOf("My Story"),
    "newest first"
  );
});

test("dev toolbar is turned off for this project", () => {
  assert.match(
    readFileSync("astro.config.mjs", "utf8"),
    /devToolbar:\s*\{\s*enabled:\s*false\s*\}/
  );
});

test("post page: framed hero, reading time, link to the next post", () => {
  const spain = read("blog/spain/index.html");
  assert.match(spain, /\d+ min read/);
  assert.match(spain, /blog\/spain<\/span>/);
  assert.match(spain, /<a[^>]*href="\/blog\/my-story"[^>]*>[\s\S]*?My Story/);
});

test("vercel.json pins the Astro build so a stale dashboard override can't run `next build`", () => {
  const cfg = JSON.parse(readFileSync("vercel.json", "utf8"));
  assert.equal(cfg.framework, "astro");
  assert.equal(cfg.buildCommand, "npm run build");
  assert.equal(cfg.outputDirectory, "dist");
  assert.equal(cfg.installCommand, "npm install");
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal(pkg.scripts.build, "astro build");
});

test("favicon: navy rounded square with pixel letters, as svg + ico + apple touch icon", () => {
  const svg = readFileSync("public/favicon.svg", "utf8");
  assert.match(svg, /fill="#1e3a5f"/i);
  assert.match(svg, /rx="/);
  const ico = readFileSync("public/favicon.ico");
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1, "ICO type");
  assert.ok(ico.readUInt16LE(4) >= 2, "16px and 32px images");
  assert.ok(existsSync("public/apple-touch-icon.png"));
  const head = read("index.html");
  assert.match(
    head,
    /<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml"/
  );
  assert.match(head, /<link rel="icon" href="\/favicon\.ico" sizes="32x32"/);
  assert.match(
    head,
    /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png"/
  );
});

test("Monokky preview: phones on a dark background", async () => {
  const { default: sharp } = await import("sharp");
  const { data, info } = await sharp("src/assets/works/agenda-app.jpg")
    .raw()
    .toBuffer({ resolveWithObject: true });
  assert.equal(info.width / info.height, 1.6, "16:10 to fit the Works frame");
  const lum = (x, y) => {
    const i = (y * info.width + x) * info.channels;
    return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  };
  for (const [x, y] of [
    [5, 5],
    [info.width - 6, 5],
    [5, info.height - 6],
    [info.width - 6, info.height - 6],
  ])
    assert.ok(
      lum(x, y) < 40,
      `corner (${x},${y}) is dark: ${lum(x, y).toFixed(0)}`
    );
});

test("works: project list items show a pointer cursor on hover", () => {
  const html = read("works/index.html");
  const items = html.match(/<button[^>]*aria-pressed[^>]*>/g) || [];
  assert.ok(items.length >= 5, `project buttons: ${items.length}`);
  for (const b of items) assert.match(b, /\bcursor-pointer\b/, b);
});

// --- version 3: home diorama ------------------------------------------------

test("home: 3D diorama island on top, with plain links to every object and a still fallback", () => {
  const html = read("index.html");
  const main = (html.match(/<main[\s\S]*<\/main>/) || [""])[0];
  assert.match(main, /<astro-island[^>]*component-url="[^"]*Diorama[^"]*"/);
  assert.ok(main.indexOf("data-diorama") < main.indexOf("<h1"), "diorama comes before the greeting");
  assert.match(main, /id="about"/, "clicking me scrolls to the greeting");
  for (const href of ['href="/works"', 'href="/blog"', 'href="/gear"', 'href="https://github.com/monokkai"'])
    assert.ok(main.includes(href), href);
  assert.ok(existsSync("dist/images/diorama-still.jpg"));
});

test("diorama model: small glb that names every clickable object and has the sit pose", () => {
  const glb = readFileSync("dist/models/diorama.glb");
  assert.equal(glb.subarray(0, 4).toString(), "glTF");
  assert.ok(glb.length < 1_000_000, `model stays under 1 MB (${glb.length})`);
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString());
  const names = new Set(json.nodes.map(n => n.name));
  for (const n of ["me", "laptop", "phone", "books", "lamp", "board"]) assert.ok(names.has(n), n);
  assert.ok(json.animations.some(a => a.name === "sit"), "sit animation");
});
