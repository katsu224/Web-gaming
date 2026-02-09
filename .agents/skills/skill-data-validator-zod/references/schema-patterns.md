# Advanced Zod Schema Patterns

## Discriminated Unions

Choose schema shape based on a discriminator field:

```typescript
import { z } from "zod";

// Different section types with different required fields
const sectionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("hero"),
    title: z.string(),
    subtitle: z.string(),
    ctaText: z.string(),
    ctaHref: z.string(),
    backgroundImage: z.string(),
  }),
  z.object({
    type: z.literal("services"),
    title: z.string(),
    items: z
      .array(
        z.object({
          name: z.string(),
          description: z.string(),
          icon: z.string(),
        }),
      )
      .min(1),
  }),
  z.object({
    type: z.literal("testimonials"),
    title: z.string(),
    items: z
      .array(
        z.object({
          quote: z.string(),
          author: z.string(),
          rating: z.number().min(1).max(5),
        }),
      )
      .min(1),
  }),
  z.object({
    type: z.literal("contact"),
    title: z.string(),
    email: z.string().email(),
    phone: z.string().optional(),
    formAction: z.string().url(),
  }),
]);

type Section = z.infer<typeof sectionSchema>;
// TypeScript narrows the type based on `type` field:
// if (section.type === 'hero') -> section.ctaText is available
```

## Transforms

Transform data during validation:

```typescript
// Sanitize and normalize during parse
const slugSchema = z.string().transform((val) =>
  val
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, ""),
);

slugSchema.parse("My Blog Post!"); // => 'my-blog-post'

// Parse date strings to Date objects
const dateSchema = z
  .string()
  .transform((val) => new Date(val))
  .refine((date) => !isNaN(date.getTime()), "Invalid date format");

// Parse numeric strings from environment variables
const portSchema = z
  .string()
  .transform(Number)
  .refine((n) => n > 0 && n < 65536, "Port must be 1-65535");
```

## Refinements

Custom validation logic:

```typescript
// Cross-field validation
const dateRangeSchema = z
  .object({
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });

// SEO title validation: no duplicate words, front-loaded keywords
const seoTitleSchema = z
  .string()
  .min(10)
  .max(60)
  .refine(
    (title) => !title.includes("|") || title.split("|").length === 2,
    "Title should have at most one pipe separator",
  )
  .refine(
    (title) => title[0] === title[0].toUpperCase(),
    "Title should start with a capital letter",
  );

// URL with protocol enforcement
const urlSchema = z
  .string()
  .url()
  .refine((url) => url.startsWith("https://"), "URL must use HTTPS protocol");
```

## Preprocessing

Clean data before validation:

```typescript
const cleanStringSchema = z.preprocess(
  (val) => (typeof val === "string" ? val.trim() : val),
  z.string().min(1, "Cannot be empty after trimming"),
);

// Handle null/undefined from APIs
const nullableStringSchema = z.preprocess(
  (val) => (val === null || val === undefined ? "" : val),
  z.string(),
);

// Parse comma-separated tags
const tagsSchema = z.preprocess(
  (val) =>
    typeof val === "string" ? val.split(",").map((t) => t.trim()) : val,
  z.array(z.string()).min(1),
);
```

## Recursive Schemas

For nested structures (nav menus, comment threads):

```typescript
interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

const navItemSchema: z.ZodType<NavItem> = z.object({
  label: z.string(),
  href: z.string(),
  children: z.lazy(() => z.array(navItemSchema)).optional(),
});

const navigationSchema = z.array(navItemSchema);
```

## Environment Variables

```typescript
// src/env.ts — Validate env at build time
const envSchema = z.object({
  PUBLIC_SITE_URL: z.string().url(),
  PUBLIC_GA_ID: z
    .string()
    .regex(/^G-[A-Z0-9]+$/)
    .optional(),
  API_KEY: z.string().min(20),
  API_URL: z.string().url(),
});

export const env = envSchema.parse({
  PUBLIC_SITE_URL: import.meta.env.PUBLIC_SITE_URL,
  PUBLIC_GA_ID: import.meta.env.PUBLIC_GA_ID,
  API_KEY: import.meta.env.API_KEY,
  API_URL: import.meta.env.API_URL,
});

// If any env var is missing or invalid -> build crashes with clear error
```

## Partial & Pick & Omit

```typescript
const fullSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["admin", "user"]),
});

// For update forms (all fields optional)
const updateSchema = fullSchema.partial();

// For public display (exclude sensitive fields)
const publicSchema = fullSchema.omit({ password: true });

// For creation (require specific fields)
const createSchema = fullSchema.pick({
  name: true,
  email: true,
  password: true,
});

// Types are automatically inferred:
type FullUser = z.infer<typeof fullSchema>;
type UpdateUser = z.infer<typeof updateSchema>;
type PublicUser = z.infer<typeof publicSchema>;
```
