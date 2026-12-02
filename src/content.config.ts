import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Sveltia writes `null` (empty object/select widgets) or `''` (empty date/string
 * widgets) for fields left blank in the CMS. Zod's `.optional()` accepts neither,
 * which has broken production builds. Wrap any optional field so blank CMS
 * values coerce to `undefined` instead of failing validation.
 */
const blankAsUndefined = (schema) =>
  z.preprocess((v) => (v === '' || v == null ? undefined : v), schema);

const stepSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string().max(90),
  chapter: blankAsUndefined(z.string().optional()),
  orientation: z.enum(['landscape', 'portrait']).default('landscape'),
  pair: z.boolean().default(false),
  /** Full-width prose block rendered before this photo's group (use on first photo of a group). */
  groupIntro: blankAsUndefined(z.string().optional()),
});

const galleryItemSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: blankAsUndefined(z.string().max(120).optional()),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    /** Optional end of the build window; renders as "Aug 2025 – Nov 2025". */
    dateEnd: blankAsUndefined(z.coerce.date().optional()),
    /** Still on the bench: renders "Aug 2025 – Present" (wins over dateEnd). */
    ongoing: z.boolean().default(false),
    /**
     * Cover photo, in the same photo-root-relative form as hero/steps/gallery
     * ('slug/file.jpg'). Optional: pages fall back through hero -> first step ->
     * first gallery photo, so an entry with any photo still gets a real cover.
     * Legacy '/photos/...' and '/placeholders/...' values still parse — the
     * resolver rewrites the former and falls back for the latter.
     */
    coverImage: blankAsUndefined(z.string().optional()),
    coverImageAlt: blankAsUndefined(z.string().optional()),
    tags: z.array(z.string()).default([]),
    vehicle: z.string(),
    status: z.enum(['completed', 'in-progress', 'planned']).default('in-progress'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    contentType: blankAsUndefined(z.enum(['project', 'skill']).default('project').optional()),
    /** Phase 2: structured photo sequence */
    hero: blankAsUndefined(z.object({ src: z.string(), alt: z.string() }).optional()),
    specStrip: z.array(z.string()).max(4).default([]),
    steps: z.array(stepSchema).default([]),
    gallery: z.array(galleryItemSchema).default([]),
  }),
});

/**
 * `skills` — capability showcase pages grouped by technique.
 * Each skill entry shares the same photo-column layout as projects
 * but is presented as a portfolio piece rather than a dated narrative.
 */
const skills = defineCollection({
  loader: glob({ base: './src/content/skills', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: blankAsUndefined(z.coerce.date().optional()),
    /**
     * Cover photo, in the same photo-root-relative form as hero/steps/gallery
     * ('slug/file.jpg'). Optional: pages fall back through hero -> first step ->
     * first gallery photo, so an entry with any photo still gets a real cover.
     * Legacy '/photos/...' and '/placeholders/...' values still parse — the
     * resolver rewrites the former and falls back for the latter.
     */
    coverImage: blankAsUndefined(z.string().optional()),
    coverImageAlt: blankAsUndefined(z.string().optional()),
    tags: z.array(z.string()).default([]),
    vehicle: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    hero: blankAsUndefined(z.object({ src: z.string(), alt: z.string() }).optional()),
    specStrip: z.array(z.string()).max(4).default([]),
    steps: z.array(stepSchema).default([]),
    gallery: z.array(galleryItemSchema).default([]),
  }),
});

export const collections = { projects, skills };
