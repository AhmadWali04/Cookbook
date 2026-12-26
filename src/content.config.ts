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
  }),
});

export const collections = { recipes };
