---
name: skill-data-validator-zod
description: Validate all data with Zod schemas and Astro Content Collections. Use when defining content schemas, validating API responses, enforcing required SEO fields at build time, generating TypeScript interfaces from Zod, or setting up Content Collections for Markdown/MDX content. Triggers on requests like "validate this data", "create a content collection", "add Zod schema", "enforce required fields", "type-safe content", "stop the build if SEO fields are missing".
---

# Skill Data Validator Zod (Integridad de Datos)

Strict validation with Zod and Astro Content Collections. If data is wrong, the build fails — not the user experience.

## Core Principles

1. **Type Safety**: Zod schemas ARE the TypeScript types. No manual interfaces, no drift.
2. **Build-Time Validation**: Missing SEO field? Build fails immediately with a clear error.
3. **Runtime Guards**: API data and Markdown frontmatter validated before rendering.

## 1. Astro Content Collections

### Collection Config

```typescript
// src/content/config.ts
import { defineCollection, z } from "astro:content";

// Blog posts collection
const blog = defineCollection({
  type: "content", // Markdown/MDX
  schema: z.object({
    // Required SEO fields — build FAILS if missing
    title: z
      .string()
      .min(10)
      .max(60)
      .describe("Page title for SEO (50-60 chars)"),
    description: z
      .string()
      .min(50)
      .max(160)
      .describe("Meta description (150-160 chars)"),

    // Required content fields
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default("Team"),

    // Image with validation
    heroImage: z
      .string()
      .url()
      .or(z.string().startsWith("/"))
      .describe("Hero image URL or path"),
    heroImageAlt: z.string().min(5).describe("Alt text for hero image"),

    // Taxonomy
    tags: z
      .array(z.string())
      .min(1)
      .max(5)
      .describe("1-5 tags for categorization"),
    category: z.enum(["tutorial", "news", "case-study", "guide"]),

    // SEO control
    draft: z.boolean().default(false),
    noindex: z.boolean().default(false),
    canonicalURL: z.string().url().optional(),

    // Open Graph override
    ogImage: z
      .string()
      .optional()
      .describe("Override OG image (defaults to heroImage)"),
    ogTitle: z.string().max(60).optional().describe("Override OG title"),
  }),
});

// Services collection (data files)
const services = defineCollection({
  type: "data", // JSON/YAML
  schema: z.object({
    name: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    description: z.string().min(50).max(300),
    icon: z.string(),
    features: z.array(z.string()).min(1),
    price: z
      .object({
        amount: z.number().positive(),
        currency: z.enum(["USD", "PEN", "EUR"]),
        period: z.enum(["one-time", "monthly", "yearly"]).optional(),
      })
      .optional(),
    order: z.number().int().positive(),
  }),
});

// Testimonials collection
const testimonials = defineCollection({
  type: "data",
  schema: z.object({
    author: z.string(),
    role: z.string(),
    company: z.string().optional(),
    quote: z.string().min(20).max(500),
    rating: z.number().min(1).max(5),
    avatar: z.string().optional(),
    featured: z.boolean().default(false),
    order: z.number().int().optional(),
  }),
});

// Team members
const team = defineCollection({
  type: "data",
  schema: z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string().max(300),
    photo: z.string(),
    social: z
      .object({
        linkedin: z.string().url().optional(),
        twitter: z.string().url().optional(),
        github: z.string().url().optional(),
      })
      .optional(),
    order: z.number().int(),
  }),
});

export const collections = { blog, services, testimonials, team };
```

### Content Files Structure

```
src/content/
  ├── config.ts              <- Schema definitions
  ├── blog/
  │   ├── first-post.md      <- Validated by blog schema
  │   └── second-post.mdx
  ├── services/
  │   ├── web-development.json
  │   └── seo-optimization.json
  ├── testimonials/
  │   ├── client-1.json
  │   └── client-2.json
  └── team/
      ├── member-1.json
      └── member-2.json
```

### Querying Collections (Type-Safe)

```astro
---
// src/pages/blog/[...slug].astro
import { getCollection, getEntry } from 'astro:content';

// All published posts — TypeScript knows the shape
const posts = await getCollection('blog', ({ data }) => !data.draft);

// Single entry — fully typed
const entry = await getEntry('blog', 'first-post');
// entry.data.title  -> string (guaranteed)
// entry.data.tags   -> string[] (guaranteed 1-5 items)
---
```

## 2. Zod → TypeScript Type Generation

### Inferring Types from Schemas

```typescript
// src/types/content.ts
import { z } from "zod";

// Define schema once
export const serviceSchema = z.object({
  name: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string().min(50).max(300),
  icon: z.string(),
  features: z.array(z.string()).min(1),
  price: z
    .object({
      amount: z.number().positive(),
      currency: z.enum(["USD", "PEN", "EUR"]),
    })
    .optional(),
});

// Infer the TypeScript type — NO manual interface needed
export type Service = z.infer<typeof serviceSchema>;
// Result:
// type Service = {
//   name: string;
//   slug: string;
//   description: string;
//   icon: string;
//   features: string[];
//   price?: { amount: number; currency: "USD" | "PEN" | "EUR" } | undefined;
// }

// Use in components with full type safety
export type ServiceCardProps = Pick<Service, "name" | "description" | "icon">;
```

### Shared Schema Patterns

```typescript
// src/schemas/common.ts — Reusable schema fragments

import { z } from "zod";

// SEO fields (reuse across collections)
export const seoFields = {
  title: z.string().min(10).max(60),
  description: z.string().min(50).max(160),
  ogImage: z.string().optional(),
  noindex: z.boolean().default(false),
  canonicalURL: z.string().url().optional(),
};

// Image field with validation
export const imageField = z.object({
  src: z.string(),
  alt: z.string().min(5),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

// Social links (reuse for team, organization)
export const socialLinks = z
  .object({
    facebook: z.string().url().optional(),
    instagram: z.string().url().optional(),
    twitter: z.string().url().optional(),
    linkedin: z.string().url().optional(),
    youtube: z.string().url().optional(),
  })
  .optional();

// Usage in collection schemas:
// schema: z.object({ ...seoFields, image: imageField, social: socialLinks })
```

## 3. Runtime API Validation

### Validating External API Responses

```typescript
// src/utils/api.ts
import { z } from "zod";

const apiResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      body: z.string(),
      imageUrl: z.string().url(),
    }),
  ),
  meta: z.object({
    total: z.number(),
    page: z.number(),
  }),
});

export type ApiResponse = z.infer<typeof apiResponseSchema>;

export async function fetchAndValidate(url: string): Promise<ApiResponse> {
  const response = await fetch(url);
  const json = await response.json();

  // Throws ZodError if data doesn't match schema
  const validated = apiResponseSchema.parse(json);
  return validated;
}

// Safe version (doesn't throw)
export async function fetchAndValidateSafe(url: string) {
  const response = await fetch(url);
  const json = await response.json();

  const result = apiResponseSchema.safeParse(json);
  if (!result.success) {
    console.error("API validation failed:", result.error.flatten());
    return null;
  }
  return result.data;
}
```

### Build-Time Validation in Astro Pages

```astro
---
// src/pages/index.astro
import { getCollection } from 'astro:content';

// This will FAIL the build if any service is missing required fields
const services = await getCollection('services');

// Additional runtime checks
for (const service of services) {
  if (!service.data.description || service.data.description.length < 50) {
    throw new Error(
      `Service "${service.data.name}" has invalid description. ` +
      `Must be 50-300 chars, got ${service.data.description?.length || 0}.`
    );
  }
}
---
```

## 4. Error Messages

### Custom Error Messages

```typescript
const schema = z.object({
  title: z
    .string({
      required_error: "SEO title is required — build cannot proceed without it",
      invalid_type_error: "Title must be a string",
    })
    .min(10, "Title too short: minimum 10 characters for SEO")
    .max(
      60,
      "Title too long: maximum 60 characters (Google truncates beyond this)",
    ),

  description: z
    .string({
      required_error:
        "Meta description is required — this directly affects click-through rate",
    })
    .min(50, "Description too short: minimum 50 characters")
    .max(160, "Description too long: Google truncates beyond 160 characters"),
});
```

### Error Formatting

```typescript
import { z } from "zod";

function formatZodErrors(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.join(".");
      return `  ✗ ${path}: ${issue.message}`;
    })
    .join("\n");
}

// Usage:
const result = schema.safeParse(data);
if (!result.success) {
  console.error(`\n❌ Validation failed:\n${formatZodErrors(result.error)}\n`);
  throw new Error("Build stopped: invalid content data");
}
```

## Resources

- **[schema-patterns.md](references/schema-patterns.md)**: Advanced Zod patterns (discriminated unions, transforms, refinements, recursive schemas).
- **[content-collections.md](references/content-collections.md)**: Astro Content Collections recipes — querying, filtering, pagination, and dynamic routes.
