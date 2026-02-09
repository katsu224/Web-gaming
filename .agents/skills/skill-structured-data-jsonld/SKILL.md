---
name: skill-structured-data-jsonld
description: Inject JSON-LD structured data for Google Rich Snippets. Use when adding schema markup, linking entities across schemas, auto-detecting which schema to apply (FAQPage, Review, LocalBusiness), or validating structured data against Google's Rich Results Test. Triggers on requests like "add structured data", "add JSON-LD", "set up rich snippets", "connect the organization to the product", "validate schema markup", "what schema does this page need".
---

# Skill Structured Data JSON-LD (Web Semantica)

Inject context-aware JSON-LD for Rich Snippets. Schemas are linked, validated, and automatically selected based on page content.

## Core Principles

1. **Entity Linking**: Entities reference each other — Organization IS the author of the Product, the provider of the Service.
2. **Schema Validation**: Every generated schema MUST pass Google's Rich Results Test before marking complete.
3. **Contextual Detection**: Automatically determine which schema type to apply based on the landing page content.

## Contextual Schema Detection

### Auto-Detection Rules

Analyze the page content and apply the correct schema:

| Content Signal                    | Schema Type                    | Rich Result               |
| --------------------------------- | ------------------------------ | ------------------------- |
| FAQ section with Q&A format       | `FAQPage`                      | Expandable FAQ in SERP    |
| Customer reviews/ratings          | `Review` / `AggregateRating`   | Star ratings in SERP      |
| Physical business address + hours | `LocalBusiness`                | Map pack, knowledge panel |
| Hotel with rooms and amenities    | `Hotel` + `LodgingReservation` | Hotel pack with pricing   |
| Product with price                | `Product` + `Offer`            | Product card with price   |
| Service offerings                 | `Service`                      | Service details           |
| Blog/article content              | `Article`                      | Article card with date    |
| Step-by-step instructions         | `HowTo`                        | Step-by-step in SERP      |
| Event with date/location          | `Event`                        | Event card                |
| Breadcrumb navigation             | `BreadcrumbList`               | Breadcrumb trail in SERP  |

### Detection Algorithm

```
For each page:
  1. Scan for <section> elements and their content
  2. Match patterns:
     - Has FAQ accordion/list?          -> Add FAQPage
     - Has star ratings/testimonials?   -> Add AggregateRating
     - Has address + phone + hours?     -> Add LocalBusiness
     - Has price + product name?        -> Add Product + Offer
     - Has service descriptions?        -> Add Service
     - Has breadcrumb nav?              -> Add BreadcrumbList
  3. ALWAYS add Organization (homepage) or WebPage (inner pages)
  4. Link entities: Organization -> author/provider/publisher
  5. Multiple schemas per page is normal and encouraged
```

## Entity Linking

### The Entity Graph

All schemas on a site form a connected graph. Entities MUST reference each other:

```
Organization (root entity)
  ├── is publisher of -> Article
  ├── is provider of -> Service
  ├── is brand of -> Product
  ├── is author of -> FAQPage
  ├── owns -> LocalBusiness
  └── organizes -> Event
```

### Shared Organization Entity

Define once, reference everywhere:

```astro
---
// src/data/schema.ts — Single source of truth for entity data
export const organizationEntity = {
  "@type": "Organization",
  "@id": "https://example.com/#organization",
  "name": "Brand Name",
  "url": "https://example.com",
  "logo": {
    "@type": "ImageObject",
    "@id": "https://example.com/#logo",
    "url": "https://example.com/logo.png",
    "width": 300,
    "height": 60,
  },
  "sameAs": [
    "https://facebook.com/brand",
    "https://instagram.com/brand",
    "https://twitter.com/brand",
  ],
};

export const websiteEntity = {
  "@type": "WebSite",
  "@id": "https://example.com/#website",
  "name": "Brand Name",
  "url": "https://example.com",
  "publisher": { "@id": "https://example.com/#organization" },
};
---
```

### Linking Pattern: Product by Organization

```javascript
// The Product references the Organization as its brand
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Premium Service Package",
  "description": "Our flagship offering",
  "brand": {
    "@id": "https://example.com/#organization"  // LINKED, not duplicated
  },
  "offers": {
    "@type": "Offer",
    "price": "299.99",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock",
    "seller": {
      "@id": "https://example.com/#organization"  // LINKED again
    }
  }
}
```

### Linking Pattern: Service by Organization

```javascript
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Web Development",
  "provider": {
    "@id": "https://example.com/#organization"  // LINKED
  },
  "areaServed": {
    "@type": "Country",
    "name": "Peru"
  }
}
```

### Linking Pattern: Article by Organization

```javascript
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Blog Post Title",
  "author": {
    "@id": "https://example.com/#organization"  // LINKED as author
  },
  "publisher": {
    "@id": "https://example.com/#organization"  // LINKED as publisher
  },
  "isPartOf": {
    "@id": "https://example.com/#website"       // LINKED to website
  }
}
```

### @graph Pattern (Multiple Schemas Per Page)

When a page needs multiple schemas, use `@graph` to combine them:

```astro
---
import { organizationEntity, websiteEntity } from '@data/schema';

const pageSchemas = {
  "@context": "https://schema.org",
  "@graph": [
    organizationEntity,
    websiteEntity,
    {
      "@type": "WebPage",
      "@id": "https://example.com/#webpage",
      "url": "https://example.com",
      "name": "Homepage",
      "isPartOf": { "@id": "https://example.com/#website" },
      "about": { "@id": "https://example.com/#organization" },
    },
    {
      "@type": "FAQPage",
      "mainEntity": faqs.map(faq => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer,
        },
      })),
    },
  ],
};
---

<script type="application/ld+json" set:html={JSON.stringify(pageSchemas)} />
```

## Schema Validation

### Validation Workflow

```
After generating any JSON-LD:

1. SYNTAX CHECK: Is it valid JSON?
   - Parse with JSON.parse() — no trailing commas, correct quotes

2. SCHEMA CHECK: Does it follow schema.org spec?
   - Required fields present?
   - Types match schema.org definitions?
   - URLs are absolute (not relative)?

3. GOOGLE CHECK: Does it qualify for rich results?
   - Test at: https://search.google.com/test/rich-results
   - Must show: "Page is eligible for rich results"
   - Zero errors, warnings acceptable but review them

4. LINK CHECK: Are @id references resolvable?
   - Every { "@id": "..." } must match a defined entity
   - No dangling references
```

### Required Fields Per Schema

| Schema            | Required Fields                                         | Google Rich Result |
| ----------------- | ------------------------------------------------------- | ------------------ |
| `FAQPage`         | `mainEntity[].name`, `mainEntity[].acceptedAnswer.text` | FAQ dropdown       |
| `Product`         | `name`, `offers.price`, `offers.priceCurrency`          | Product card       |
| `LocalBusiness`   | `name`, `address`                                       | Map pack           |
| `Article`         | `headline`, `image`, `datePublished`, `author`          | Article card       |
| `AggregateRating` | `ratingValue`, `reviewCount`                            | Star rating        |
| `BreadcrumbList`  | `itemListElement[].name`, `position`                    | Breadcrumb trail   |
| `Event`           | `name`, `startDate`, `location`                         | Event card         |
| `HowTo`           | `name`, `step[].text`                                   | Step-by-step       |

### Common Validation Errors

| Error                            | Cause                           | Fix                                        |
| -------------------------------- | ------------------------------- | ------------------------------------------ |
| "Missing field `name`"           | Required property absent        | Add the field                              |
| "Invalid URL format"             | Relative URL used               | Use absolute `https://` URLs               |
| "Unknown type"                   | Typo in `@type`                 | Check schema.org for exact type name       |
| "`@id` reference not found"      | Dangling link                   | Define the referenced entity or remove ref |
| "Value is not valid for `price`" | Price as number without quotes  | Use string: `"price": "99.99"`             |
| "Image should be crawlable"      | Image behind auth or robots.txt | Use public URL                             |

## Astro Implementation

### Reusable Schema Component

```astro
---
// src/components/SchemaMarkup.astro
interface Props {
  schemas: Record<string, any>[];
}

const { schemas } = Astro.props;

const graph = {
  "@context": "https://schema.org",
  "@graph": schemas,
};
---

<script type="application/ld+json" set:html={JSON.stringify(graph)} />
```

### Auto-Injecting from Layout

```astro
---
// In MainLayout.astro
import SchemaMarkup from '@components/SchemaMarkup.astro';
import { organizationEntity, websiteEntity } from '@data/schema';

interface Props {
  title: string;
  description: string;
  schemas?: Record<string, any>[];
}

const { title, description, schemas = [] } = Astro.props;

// Always include base entities + page-specific schemas
const allSchemas = [
  organizationEntity,
  websiteEntity,
  {
    "@type": "WebPage",
    "name": title,
    "description": description,
    "url": Astro.url.toString(),
    "isPartOf": { "@id": `${Astro.site}#website` },
  },
  ...schemas,
];
---

<head>
  <!-- ... meta tags ... -->
  <SchemaMarkup schemas={allSchemas} />
</head>
```

## Resources

- **[entity-graph.md](references/entity-graph.md)**: Complete entity relationship map, @id naming conventions, and multi-page linking strategies.
- **[rich-results-catalog.md](references/rich-results-catalog.md)**: Every Google-supported rich result type with minimum viable schema and live examples.
