import { defineCollection, z } from 'astro:content';
import { SUPPORTED_LANGS } from '../i18n/languages';

const langEnum = z.enum(SUPPORTED_LANGS as [string, ...string[]]);

const ideasCollection = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      // شناسه یکسان یک ایده در همه زبان‌ها برای محاسبه جمع کل دانلودها
      ideaSlug: z.string().min(1),
      lang: langEnum,
      title: z.string().min(1),
      summary: z.string().min(1),
      category: z.string().min(1),
      categoryIcon: z.string().optional(),
      topic: z.string().optional(),
      filters: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      // کاور یا آیکون ایده از فرانت‌متر
      cover: image().optional(),
      icon: z.string().optional(),
      // مسیر کتابچه PDF اختصاصی همین زبان (مثلاً /pdfs/fa/neighborhood-reading.pdf)
      pdfUrl: z.string().min(1).optional(),
      featured: z.boolean().default(false),
      popular: z.boolean().default(false),
      publishDate: z.coerce.date(),
    }),
});

const categoriesCollection = defineCollection({
  type: 'content',
  schema: z.object({
    lang: langEnum,
    title: z.string().min(1),
    description: z.string().min(1),
    icon: z.string().optional(),
    order: z.number().int().default(999),
    filters: z.array(z.string()).default([]),
  }),
});

export const collections = {
  ideas: ideasCollection,
  categories: categoriesCollection,
};