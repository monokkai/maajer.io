# maajer.io

Personal site of Egør Määjer: about, works, gear and blog. Built with [Astro](https://docs.astro.build), React islands and Tailwind CSS 4. Hosted on Vercel.

## Commands

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `npm install`     | Install dependencies                             |
| `npm run dev`     | Start the dev server at `http://localhost:4321`  |
| `npm run build`   | Build the static site into `dist/`               |
| `npm run preview` | Serve the built site locally                     |
| `npm run check`   | Type-check `.astro` and `.ts` files              |
| `npm test`        | Build, then run the checks in `tests/`           |

## Adding content

- **Blog post:** add a `.md` or `.mdx` file to `src/content/blog/` with `title`, `description`, `pubDate` and optional `heroImage` (an image in `src/assets/`).
- **Gear item:** add a `.md` file to `src/content/gear/` with `title`, `subtitle`, `thumbnail`, `href`, `status` (`using` or `wishlist`) and `order`. The body is the write-up shown on the item's page.
- **Works, skills, bio:** edit `src/data/works.ts` and `src/data/profile.ts`.
