# Astro Content Collections Recipes

## Querying Collections

### Get All Entries (Sorted)

```astro
---
import { getCollection } from 'astro:content';

// Get all published posts, sorted by date (newest first)
const posts = (await getCollection('blog', ({ data }) => !data.draft))
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

// Get services sorted by order
const services = (await getCollection('services'))
  .sort((a, b) => a.data.order - b.data.order);

// Get featured testimonials
const featured = (await getCollection('testimonials'))
  .filter(t => t.data.featured)
  .sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
---
```

### Get Single Entry

```astro
---
import { getEntry } from 'astro:content';

// By slug
const post = await getEntry('blog', 'first-post');
if (!post) return Astro.redirect('/404');

// Render Markdown content
const { Content } = await post.render();
---

<article>
  <h1>{post.data.title}</h1>
  <Content />
</article>
```

## Dynamic Routes

### Blog Post Pages

```astro
---
// src/pages/blog/[...slug].astro
import { getCollection } from 'astro:content';

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map(post => ({
    params: { slug: post.slug },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await post.render();
---
```

### Paginated Blog Index

```astro
---
// src/pages/blog/[...page].astro
import { getCollection } from 'astro:content';

export async function getStaticPaths({ paginate }) {
  const posts = (await getCollection('blog', ({ data }) => !data.draft))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  return paginate(posts, { pageSize: 6 });
}

const { page } = Astro.props;
// page.data -> current page posts
// page.currentPage -> 1, 2, 3...
// page.lastPage -> total pages
// page.url.prev / page.url.next -> pagination URLs
---
```

## Tag-Based Filtering

```astro
---
// src/pages/blog/tag/[tag].astro
import { getCollection } from 'astro:content';

export async function getStaticPaths() {
  const posts = await getCollection('blog');

  // Collect all unique tags
  const tags = [...new Set(posts.flatMap(post => post.data.tags))];

  return tags.map(tag => ({
    params: { tag },
    props: {
      posts: posts.filter(post => post.data.tags.includes(tag)),
      tag,
    },
  }));
}

const { posts, tag } = Astro.props;
---
```

## Combining Collections on a Landing Page

```astro
---
// src/pages/index.astro
import { getCollection } from 'astro:content';
import MainLayout from '@layouts/MainLayout.astro';
import HeroSection from '@components/sections/HeroSection.astro';
import ServicesSection from '@components/sections/ServicesSection.astro';
import TestimonialsSection from '@components/sections/TestimonialsSection.astro';

// Load all content — each is validated by its Zod schema
const services = (await getCollection('services'))
  .sort((a, b) => a.data.order - b.data.order);

const testimonials = (await getCollection('testimonials'))
  .filter(t => t.data.featured);

const latestPosts = (await getCollection('blog', ({ data }) => !data.draft))
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
  .slice(0, 3);
---

<MainLayout title="Home" description="Landing page description">
  <HeroSection title="Welcome" subtitle="..." />
  <ServicesSection services={services.map(s => s.data)} />
  <TestimonialsSection testimonials={testimonials.map(t => t.data)} />
</MainLayout>
```

## Collection with Images (Astro Assets)

```typescript
// src/content/config.ts
import { defineCollection, z } from "astro:content";
import { image } from "astro:content"; // Special image helper

const gallery = defineCollection({
  type: "data",
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      photo: image(), // Validates it's a real image file in src/
      alt: z.string().min(5),
      category: z.string(),
    }),
});
```

## JSON Data Files

```json
// src/content/services/web-development.json
{
  "name": "Web Development",
  "slug": "web-development",
  "description": "Professional web development services using modern technologies like Astro, React, and Tailwind CSS.",
  "icon": "code",
  "features": [
    "Responsive design",
    "SEO optimized",
    "Fast performance",
    "Accessibility compliant"
  ],
  "price": {
    "amount": 500,
    "currency": "USD",
    "period": "one-time"
  },
  "order": 1
}
```

If any field is missing or wrong type, `astro build` fails immediately:

```
[ERROR] Invalid content in "services/web-development.json":
  ✗ description: String must contain at least 50 characters
```
