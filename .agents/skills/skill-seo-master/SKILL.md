---
name: skill-seo-master
description: Implement complete SEO architecture for Astro landing pages. Use when configuring meta-tags, Open Graph, Twitter Cards, canonical URLs, structured data (JSON-LD), sitemaps, robots.txt, or social preview images. Ensures unique titles/descriptions per page, correct canonical logic, and dynamic social graph previews. Triggers on requests like "add SEO to this page", "configure Open Graph", "set up meta-tags", "implement structured data", "generate sitemap", "fix duplicate content".
---

# Skill SEO Master (Estratega de Trafico)

Implement Astro SEO and metadata architecture. Every page ships with unique meta-tags, social previews, and canonical URLs.

## SEO Implementation Workflow

1. Create SEO head component with dynamic meta-tags
2. Configure unique titles and descriptions per page
3. Implement Open Graph and Twitter Cards
4. Set canonical URLs to prevent duplicate content
5. Add structured data (JSON-LD)
6. Generate sitemap and robots.txt
7. Validate with Lighthouse SEO audit

## 1. Dynamic Meta-Tags Architecture

### SEO Head Component

```astro
---
// src/components/SEOHead.astro
interface Props {
  title: string;
  description: string;
  image?: string;
  canonicalURL?: string | URL;
  type?: 'website' | 'article';
  noindex?: boolean;
  publishedDate?: string;
  modifiedDate?: string;
  author?: string;
}

const {
  title,
  description,
  image,
  canonicalURL = Astro.url,
  type = 'website',
  noindex = false,
  publishedDate,
  modifiedDate,
  author,
} = Astro.props;

const siteConfig = {
  siteName: 'Site Name',
  siteURL: Astro.site?.toString() || 'https://example.com',
  defaultImage: '/og-default.jpg',
  twitterHandle: '@handle',
  locale: 'es_ES',
};

const resolvedImage = image
  ? new URL(image, siteConfig.siteURL).toString()
  : new URL(siteConfig.defaultImage, siteConfig.siteURL).toString();

const resolvedCanonical = canonicalURL instanceof URL
  ? canonicalURL.toString()
  : new URL(canonicalURL, siteConfig.siteURL).toString();

// Title template: "Page Title | Site Name"
const fullTitle = title === siteConfig.siteName
  ? title
  : `${title} | ${siteConfig.siteName}`;
---

<!-- Primary Meta Tags -->
<title>{fullTitle}</title>
<meta name="title" content={fullTitle} />
<meta name="description" content={description} />
{noindex && <meta name="robots" content="noindex, nofollow" />}

<!-- Canonical -->
<link rel="canonical" href={resolvedCanonical} />

<!-- Open Graph -->
<meta property="og:type" content={type} />
<meta property="og:url" content={resolvedCanonical} />
<meta property="og:title" content={fullTitle} />
<meta property="og:description" content={description} />
<meta property="og:image" content={resolvedImage} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:site_name" content={siteConfig.siteName} />
<meta property="og:locale" content={siteConfig.locale} />

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content={siteConfig.twitterHandle} />
<meta name="twitter:title" content={fullTitle} />
<meta name="twitter:description" content={description} />
<meta name="twitter:image" content={resolvedImage} />

<!-- Article specific (blog posts) -->
{type === 'article' && publishedDate && (
  <meta property="article:published_time" content={publishedDate} />
)}
{type === 'article' && modifiedDate && (
  <meta property="article:modified_time" content={modifiedDate} />
)}
{type === 'article' && author && (
  <meta property="article:author" content={author} />
)}
```

### Usage in Layout

```astro
---
// src/layouts/MainLayout.astro
import SEOHead from '@components/SEOHead.astro';

interface Props {
  title: string;
  description: string;
  image?: string;
}

const { title, description, image } = Astro.props;
---

<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <SEOHead title={title} description={description} image={image} />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
</head>
<body>
  <slot />
</body>
</html>
```

### Title & Description Rules

| Rule                       | Correct                                   | Wrong                                 |
| -------------------------- | ----------------------------------------- | ------------------------------------- |
| Unique per page            | "Our Services \| Brand"                   | "Brand" on every page                 |
| Title length               | 50-60 characters                          | > 70 characters (truncated)           |
| Description length         | 150-160 characters                        | > 170 (truncated) or < 50 (too short) |
| No duplication             | Each page different description           | Same description everywhere           |
| Front-loaded keywords      | "Luxury Hotel in Cusco \| Costa del Inka" | "Costa del Inka \| We are a hotel"    |
| No pipe in site-only title | "Costa del Inka" (homepage)               | "Costa del Inka \| Costa del Inka"    |

## 2. Canonical URL Logic

### Rules

```
1. Every page MUST have exactly ONE canonical URL
2. Canonical URL = the preferred version of the page
3. Self-referencing canonical (default): page points to itself
4. Trailing slash consistency: pick one format and stick with it
5. HTTPS always: canonical must use https://
6. No query parameters in canonical unless they define unique content
```

### Common Scenarios

| Scenario                                      | Canonical Value                                          |
| --------------------------------------------- | -------------------------------------------------------- |
| Regular page `/about`                         | `https://example.com/about`                              |
| Page with query params `/products?sort=price` | `https://example.com/products` (strip params)            |
| Paginated `/blog?page=2`                      | `https://example.com/blog?page=2` (keep, unique content) |
| www vs non-www                                | Pick one, redirect the other                             |
| HTTP vs HTTPS                                 | Always `https://`                                        |
| Trailing slash `/about/` vs `/about`          | Match `astro.config.mjs` `trailingSlash` setting         |

### Astro Config for Trailing Slash

```javascript
// astro.config.mjs
export default defineConfig({
  site: "https://example.com",
  trailingSlash: "never", // Consistent: /about not /about/
});
```

## 3. Open Graph & Twitter Cards

### Image Requirements

| Platform                      | Minimum Size | Recommended | Aspect Ratio |
| ----------------------------- | ------------ | ----------- | ------------ |
| Open Graph                    | 200x200px    | 1200x630px  | 1.91:1       |
| Twitter (summary_large_image) | 300x157px    | 1200x628px  | ~2:1         |
| Twitter (summary)             | 144x144px    | 240x240px   | 1:1          |

### Dynamic OG Images

For pages that need unique social images (blog posts):

```astro
---
// Generate OG image URL dynamically
const ogImageURL = `https://example.com/api/og?title=${encodeURIComponent(title)}`;
---
<SEOHead title={title} description={description} image={ogImageURL} />
```

### Validation Tools

```
Open Graph:
  https://developers.facebook.com/tools/debug/
  Paste URL -> check preview

Twitter Cards:
  https://cards-dev.twitter.com/validator
  Paste URL -> check card preview

LinkedIn:
  https://www.linkedin.com/post-inspector/
```

## 4. Structured Data (JSON-LD)

### Organization Schema (Homepage)

```astro
<script type="application/ld+json" set:html={JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Brand Name",
  "url": "https://example.com",
  "logo": "https://example.com/logo.png",
  "sameAs": [
    "https://facebook.com/brand",
    "https://instagram.com/brand",
    "https://twitter.com/brand"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+51-1-234-5678",
    "contactType": "customer service",
    "availableLanguage": ["Spanish", "English"]
  }
})} />
```

### Local Business Schema

```astro
<script type="application/ld+json" set:html={JSON.stringify({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Business Name",
  "image": "https://example.com/photo.jpg",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "123 Main St",
    "addressLocality": "City",
    "addressRegion": "Region",
    "addressCountry": "PE"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": -13.5319,
    "longitude": -71.9675
  },
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"],
    "opens": "09:00",
    "closes": "18:00"
  },
  "priceRange": "$$"
})} />
```

### FAQ Schema (for FAQ sections)

```astro
<script type="application/ld+json" set:html={JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map(faq => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.answer
    }
  }))
})} />
```

## 5. Sitemap & Robots

### Sitemap Setup

```bash
npx astro add sitemap
```

```javascript
// astro.config.mjs
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://example.com",
  integrations: [sitemap()],
});
```

### robots.txt

```
// public/robots.txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/

Sitemap: https://example.com/sitemap-index.xml
```

## 6. Audit Checklist

```
Per Page:
  [ ] Unique <title> (50-60 chars)
  [ ] Unique <meta description> (150-160 chars)
  [ ] Canonical URL set and correct
  [ ] OG tags: title, description, image, type, url
  [ ] Twitter card: card, title, description, image
  [ ] Heading hierarchy: single <h1>, logical h2/h3
  [ ] All images have alt text
  [ ] lang attribute on <html>

Site-wide:
  [ ] sitemap.xml generated and valid
  [ ] robots.txt present with Sitemap reference
  [ ] favicon configured
  [ ] Structured data (JSON-LD) validates
  [ ] No duplicate titles/descriptions across pages
  [ ] 301 redirects for changed URLs
  [ ] Lighthouse SEO score >= 95
```

## Resources

- **[structured-data.md](references/structured-data.md)**: Complete JSON-LD schemas for Product, Article, BreadcrumbList, and Service types.
- **[seo-audit.md](references/seo-audit.md)**: Lighthouse SEO checklist, Google Search Console setup, and indexing troubleshooting.
