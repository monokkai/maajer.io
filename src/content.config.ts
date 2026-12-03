import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  // Load Markdown and MDX files in the `src/content/blog/` directory.
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      heroImage: z.optional(image()),
      // Free-form line shown next to the date, e.g. a year range.
      dateNote: z.string().optional(),
    }),
});

const gear = defineCollection({
  loader: glob({ base: "./src/content/gear", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      thumbnail: image(),
      href: z.url(),
      status: z.enum(["using", "wishlist"]),
      order: z.number(),
    }),
});

export const collections = { blog, gear };
