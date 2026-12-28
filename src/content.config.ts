import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { LEVELS, TYPES } from './lib/types';

const recipes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/recipes' }),
  schema: z.object({
    title: z.string(),
    type: z.enum(TYPES),
    description: z.string().nullish(), // what it tastes like and where it is from
    photo: z.string().nullish(), // a file in src/photos, written as /photos/name.jpg
    added: z.coerce.date(),
    prep: z.number().nullish(), // these three are minutes
    cook: z.number().nullish(),
    inactive: z.number().nullish(), // chilling, resting, marinating, rising
    difficulty: z.enum(LEVELS).nullish(),
  }),
});

export const collections = { recipes };
