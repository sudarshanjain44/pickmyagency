import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    description: z.string(),
    vertical: z.string(),
    publishedAt: z.string(),
    readTime: z.string(),
    faqs: z.array(faqSchema).default([]),
  }),
});

export const collections = { guides };
