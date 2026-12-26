import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TYPES } from './lib/types';

const recipes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/recipes' }),
  schema: z.object({
    title: z.string(),
    type: z.enum(TYPES),
    photo: z.string().nullish(), // a file in src/photos, written as /photos/name.jpg
    added: z.coerce.date(),
    prep: z.number().nullish(), // these three are minutes
    cook: z.number().nullish(),
    inactive: z.number().nullish(), // chilling, resting, marinating, rising
    difficulty: z.number().int().min(1).max(5).nullish(),
  }),
});

export const collections = { recipes };
