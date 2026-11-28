import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Course notes live in src/content/courses; adding a .md file there adds a course to /courses.
const courses = defineCollection({
  loader: glob({ pattern: ["*.md", "!README.md"], base: "./src/content/courses" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      provider: z.string(),
      url: z.url(),
      cover: image(),
      stage: z.enum(["beginner", "research", "design", "advanced"]),
      order: z.number(),
      level: z.string(),
      price: z.number(), // THB, 0 = free
      priceNote: z.string().optional(),
      rating: z.number().optional(),
      reviews: z.number().optional(),
      when: z.string(),
      disclosure: z.boolean().default(false),
      checked: z.coerce.date(),
    }),
});

export const collections = { courses };
