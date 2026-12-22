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

test("colours: white + dark grey + blue links; the dark tokens stay in the css for later", () => {
  const css = allCss();
  assert.match(css, /--color-bg:\s*#fff(fff)?\b/i);
  for (const v of ["#1f2937", "#2563eb"])
    assert.match(css, new RegExp(v, "i"), v);
  assert.match(css, /\.theme-invert\s*\{[^}]*--color-bg:\s*#202023/i, "charcoal tokens");
  // the theme class must not collide with Tailwind's `invert` filter utility (it photo-inverts the page)
  assert.doesNotMatch(css, /:root\.invert\b/);
});

test("font: Inter only, with optical sizes", () => {
  const all = read("index.html") + allCss();
  assert.match(all, /font-family:\s*["']?Inter/);
  assert.doesNotMatch(all, /VT323|DM Sans/);
  assert.match(readFileSync("astro.config.mjs", "utf8"), /opsz/);
});

test("theme button is off, and nobody is left in dark without a way back", () => {
  for (const page of ["index.html", "works/index.html"]) {
    const html = read(page);
    assert.doesNotMatch(html, /data-theme-toggle/, page);
    assert.doesNotMatch(html, /theme-invert/, page);
  }
});

test("every inner page has a way back", () => {
  for (const [page, href] of [
    ["works/index.html", "/"],
    ["gear/index.html", "/"],
    ["blog/index.html", "/"],
    ["404.html", "/"],
    ["gear/dji-mic/index.html", "/gear"],
    ["blog/spain/index.html", "/blog"],
  ])
    assert.match(read(page), new RegExp(`<a href="${href}"[^>]*>[\\s\\S]{0,600}?Back to`), page);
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

// --- home ------------------------------------------------------------------------

const mainOf = page =>
  (read(page).match(/<main[\s\S]*<\/main>/) || [""])[0];

test("home: greeting, description, icon links and arrow rows, nothing more", () => {
  const main = mainOf("index.html");
  assert.match(main, /<h1[^>]*>\s*¡?hi[^<]+<\/h1>/i); // greeting wording is the owner's
  assert.match(main, /full-?stack mobile developer/i); // tagline wording is the owner's
  for (const host of ["github.com/monokkai", "instagram.com/diomaajer.es", "linkedin.com/in/egor-maier-688614374/", "youtube.com/@"])
    assert.ok(main.includes(host), host);
  for (const href of ["/works", "/gear", "/blog"])
    assert.match(main, new RegExp(`<a href="${href}" class="group block">[\\s\\S]*?<svg`), `${href} arrow row`);
  assert.doesNotMatch(main, /contributions|>Skills<|<astro-island|<canvas/);
});

test("home: every project icon is labelled and jumps to that project", () => {
  const main = mainOf("index.html");
  const works = mainOf("works/index.html");
  const icons = [...main.matchAll(/<a href="\/works#([^"]+)" aria-label="([^"]+)"/g)];
  assert.ok(icons.length >= 5, `project icons: ${icons.length}`);
  for (const [, slug, label] of icons) {
    assert.ok(label.length > 3, slug);
    assert.ok(works.includes(`id="${slug}"`), `#${slug} exists on the projects page`);
  }
});

test("home: the marker on the job title lifts the stack icons, for mouse, keyboard and touch", () => {
  const main = mainOf("index.html");
  assert.match(main, /<span class="marker" tabindex="0" aria-describedby="stack-icons">\s*Full-Stack Mobile Developer/);
  const icons = main.slice(main.indexOf('id="stack-icons"'), main.indexOf("default guy"));
  for (const sk of ["TypeScript", "Python", "Swift", "Go", "AWS", "Kotlin", "Rust"])
    assert.match(icons, new RegExp(`class="stack-tip">${sk}`), sk);
  for (const colour of ["#3178c6", "#3776ab", "#f05138", "#00add8", "#252f3e", "#7f52ff", "#000000"])
    assert.ok(icons.includes(colour), `original logo colour ${colour}`);
  const css = allCss();
  assert.match(css, /\.marker:(is|where)?\(?:?hover/);
  assert.match(css, /\.marker\s*\{[^}]*linear-gradient[^}]*cursor:\s*pointer/, "straight stroke, pointer cursor");
});

test("projects: each one has its own drawn icon, the same on home and on the projects page", () => {
  const drawing = html => (html.match(/<path d="([^"]+)" fill="none" stroke="currentColor" stroke-width="2"/) || [])[1];
  const works = mainOf("works/index.html").match(/<article[\s\S]*?<\/article>/g).map(drawing);
  assert.ok(works.every(Boolean), "every project has a drawing");
  assert.equal(new Set(works).size, works.length, "all different");
  const home = mainOf("index.html");
  for (const d of works.slice(0, 5)) assert.ok(home.includes(d));
});

test("footer: social links on every page, no 'say hi' line", () => {
  for (const page of ["index.html", "works/index.html", "gear/index.html", "blog/spain/index.html", "404.html"]) {
    const html = read(page);
    const footer = (html.match(/<footer[\s\S]*?<\/footer>/) || [""])[0];
    for (const host of ["github.com/monokkai", "youtube.com/@", "instagram.com/diomaajer.es", "linkedin.com/in/egor-maier-688614374/"])
      assert.ok(footer.includes(host), `${page}: ${host}`);
    assert.doesNotMatch(html, /Want to say hi/);
  }
});

test("newsletter: on home and blog; without an account it sends nothing and says so", () => {
  const user = readFileSync("src/consts.ts", "utf8").match(/BUTTONDOWN_USERNAME: string = "([^"]*)"/)[1];
  for (const page of ["index.html", "blog/index.html"]) {
    const html = read(page);
    const form = (html.match(/<form id="newsletter"[\s\S]*?<\/form>/) || [""])[0];
    assert.match(form, /method="post"/, "the address never lands in the URL");
    assert.match(form, /<input[^>]*type="email"[^>]*name="email"[^>]*required/, page);
    assert.match(form, /<button[^>]*type="submit"/, page);
    if (user) assert.ok(form.includes(`action="https://buttondown.com/api/emails/embed-subscribe/${user}"`));
    else {
      assert.doesNotMatch(form, /action=/);
      assert.match(html, /your email wasn't saved/);
    }
  }
});

test("the whole site is scaled to 0.9", () => {
  assert.match(allCss(), /html\s*\{[^}]*font-size:\s*90%/);
});

// --- projects ----------------------------------------------------------------------

const allWorks = [
  "Go &amp; C++ Metrics Pipeline",
  "NestJS Microservices",
  "HandFit",
  "Monokky",
  "Mobile Git Core",
  "C# Console File Manager",
];
const hiddenWorks = [
  "Mockmate",
  "DevSecOps CLI Tool",
  "E2E Tickets Selling App",
];
const repoLinks = [
  "monokkai/Nest.js-Microservices-Arcitecture",
  "monokkai/HandFit",
  "monokkai/mobile-git-core",
  "monokkai/go-cpp-metrics-pipeline",
];
const deadRepos = [
  "e2e-tickets",
  "nestjs-microservices",
  "fitness-site",
  "file-manager",
  "final-nestjs-project",
];

test("works: every visible project is listed with its full text and tech, hidden ones are not", () => {
  const html = read("works/index.html");
  for (const n of allWorks) assert.ok(html.includes(n), n);
  for (const n of hiddenWorks)
    assert.ok(!html.includes(n), `hidden for now: ${n}`);
  for (const text of [
    "with a Next.js frontend.",
    "with JSON backups you own.",
    "secrets that are never stored.",
    "Prometheus for observability.",
    "Next.js, TypeScript, C#, Go, NGINX, Docker",
  ])
    assert.ok(html.includes(text), text);
  assert.doesNotMatch(html, /<astro-island/);
});

test("works: rows are short, a click opens the rest without needing a script", () => {
  const articles = mainOf("works/index.html").match(/<article[\s\S]*?<\/article>/g) || [];
  assert.equal(articles.length, allWorks.length);
  for (const a of articles) {
    assert.match(a, /<details class="more[^"]*">\s*<summary/, a.slice(0, 80));
    assert.doesNotMatch(a, /<summary[\s\S]*?<a\b[\s\S]*?<\/summary>/, "no link inside the toggle");
  }
  assert.match(allCss(), /line-clamp:\s*2/);
});

test("works: screenshots are optimised and described", () => {
  const imgs = imgTags(mainOf("works/index.html"));
  assert.ok(imgs.length >= 4, `screenshots: ${imgs.length}`);
  for (const t of imgs) {
    assert.match(t, /src="\/_astro\/[^"]+\.webp"/, t);
    assert.match(t, /alt="Screenshot of [^"]+"/, t);
  }
});

test("works: skills with their levels are at the end of the page", () => {
  const main = mainOf("works/index.html");
  const skills = main.slice(main.indexOf(">Skills<"));
  for (const sk of ["TypeScript", "Python", "Swift", "Kotlin", "AWS", "Go", "Rust", "Experienced", "Basic"])
    assert.ok(skills.includes(sk), sk);
});

test("works: project names link to the owner's repos, no dead ones", () => {
  const html = read("works/index.html");
  for (const l of repoLinks) assert.ok(html.includes(`href="https://github.com/${l}"`), l);
  for (const r of deadRepos)
    assert.doesNotMatch(html, new RegExp(`monokkai/${r}(&quot;|")`), r);
});

// --- other pages share the look ------------------------------------------------

test("all pages share the look: one light lead title, no leftover old classes", () => {
  for (const page of [
    "works/index.html",
    "gear/index.html",
    "gear/dji-mic/index.html",
    "blog/index.html",
    "blog/spain/index.html",
    "404.html",
  ]) {
    const html = read(page);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, page);
    assert.match(html, /class="[^"]*\blead\b[^"]*"[^>]*>\s*<h1/, page);
    assert.doesNotMatch(html, /class="[^"]*(font-display|lightGray|darkGray|w-\[90%\])/, page);
  }
});

test("post body is styled prose", () => {
  assert.match(read("blog/spain/index.html"), /class="[^"]*\bprose\b/);
  assert.match(allCss(), /\.prose/);
});

test("each gear page has a write-up, key facts, the maker's own site and my Buy link", () => {
  const pages = {
    "k-and-f-concept-67": ["www.kfconcept.com", "https://www.amazon.com/Horizontal-Aluminum-T255A4-BH-28L-TM2515T1/dp/B07GKNYFSP"],
    "dji-mic": ["www.dji.com", "https://store.dji.com/si/product/dji-mic?vid=109401"],
    "iphone-17-pro-max": ["support.apple.com", "https://www.apple.com/es/iphone-17-pro/"],
    "macbook-pro-16-m1-pro": ["support.apple.com", "https://www.amazon.es/macbook-pro-16-m1/s?k=macbook+pro+16+m1"],
    "sony-zv-e10-ii": ["electronics.sony.com", "https://a.co/d/0do4MCgG"],
    "sigma-18-50mm-f2-8": ["www.sigma-global.com", "https://a.co/d/0iugzOcg"],
  };
  assert.deepEqual(Object.keys(pages).sort(), [...gear].sort());
  for (const [g, [maker, buy]] of Object.entries(pages)) {
    const main = mainOf(`gear/${g}/index.html`);
    const link = label => (main.match(new RegExp(`<a href="([^"]+)" target="_blank" rel="noopener noreferrer"[^>]*>\\s*${label}`)) || [])[1];
    assert.equal(new URL(link("Official site")).host, maker, g);
    assert.equal(link("Buy").replaceAll("&#38;", "&").replaceAll("&amp;", "&"), buy, `${g}: Buy link unchanged`);
    assert.equal((main.match(/<dt/g) || []).length, 4, `${g}: four facts`);
    assert.ok((main.match(/<p>/g) || []).length >= 2, `${g}: own sentence plus description`);
  }
});

test("gear: minimal rows: small picture, name, description, Buy", () => {
  const html = read("gear/index.html");
  const icons = imgTags(html).filter(t => /class="[^"]*\bsize-full\b/.test(t));
  assert.ok(icons.length >= 6, `small icons: ${icons.length}`);
  const buys = html.match(/<a[^>]*target="_blank"[^>]*aria-label="Buy [^"]+"[^>]*>\s*Buy\s*<\/a>/g) || [];
  assert.ok(buys.length >= 6, `Buy links: ${buys.length}`);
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

test("works: Monokky has no public repo and says so", () => {
  const html = read("works/index.html");
  assert.ok(!html.includes("agenda-app-apple"), "private repo: no link, no address");
  const monokky = (html.match(/<article id="agenda-app"[\s\S]*?<\/article>/) || [""])[0];
  assert.match(monokky, /available on request/i);
  assert.doesNotMatch(monokky, /<a\b/);
  assert.match(monokky, /<img[^>]*src="\/_astro\/agenda-app\.[^"]+"/);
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

test("blog list: a small photo, title, date and reading time per post, newest first", () => {
  const html = read("blog/index.html");
  const rows = html.match(/<li class="photo-row">[\s\S]*?<\/li>/g) || [];
  assert.equal(rows.length, 2, "every post is a row");
  for (const row of rows) {
    assert.match(row, /<img[^>]*src="\/_astro\//);
    assert.match(row, /<a[^>]*href="\/blog\/[^"]+"/);
    assert.match(row, /\d+ min read/);
  }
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

test("post page: hero photo, reading time, link to the next post", () => {
  const spain = read("blog/spain/index.html");
  assert.match(spain, /\d+ min read/);
  assert.ok(imgTags(spain).some(t => /aspect-\[16\/9\]/.test(t)), "hero photo");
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

test("favicon: my avatar as a full square (no rounded or see-through corners), as png + ico + apple touch icon", async () => {
  const { default: sharp } = await import("sharp");
  for (const [file, size] of [["favicon.png", 96], ["apple-touch-icon.png", 180]]) {
    const { width, height } = await sharp(`public/${file}`).metadata();
    assert.deepEqual([width, height], [size, size], file);
    assert.ok((await sharp(`public/${file}`).stats()).isOpaque, `${file}: corners filled`);
  }
  const ico = readFileSync("public/favicon.ico");
  assert.equal(ico.readUInt16LE(2), 1, "ICO type");
  assert.ok(ico.readUInt16LE(4) >= 2, "16px and 32px images");
  assert.ok(!existsSync("public/favicon.svg"), "old letter logo is gone");
  const head = read("index.html");
  assert.match(head, /<link rel="icon" href="\/favicon\.png" type="image\/png" sizes="96x96"/);
  assert.match(head, /<link rel="icon" href="\/favicon\.ico" sizes="32x32"/);
  assert.match(head, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
  assert.doesNotMatch(head, /favicon\.svg/);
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
