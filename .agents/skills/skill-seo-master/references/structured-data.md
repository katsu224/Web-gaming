# Structured Data Reference

Complete JSON-LD schemas for common landing page types.

## Product Schema

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Product Name",
  "image": "https://example.com/product.jpg",
  "description": "Product description",
  "brand": {
    "@type": "Brand",
    "name": "Brand Name"
  },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/product",
    "priceCurrency": "USD",
    "price": "99.99",
    "availability": "https://schema.org/InStock",
    "priceValidUntil": "2026-12-31"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "124"
  }
}
```

## Article Schema (Blog Posts)

```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Article Title",
  "description": "Brief article summary",
  "image": "https://example.com/article-image.jpg",
  "datePublished": "2026-02-09",
  "dateModified": "2026-02-09",
  "author": {
    "@type": "Person",
    "name": "Author Name",
    "url": "https://example.com/about"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Site Name",
    "logo": {
      "@type": "ImageObject",
      "url": "https://example.com/logo.png"
    }
  },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://example.com/blog/article-slug"
  }
}
```

## BreadcrumbList

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://example.com"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Services",
      "item": "https://example.com/services"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "Web Development"
    }
  ]
}
```

## Service Schema

```json
{
  "@context": "https://schema.org",
  "@type": "Service",
  "serviceType": "Web Development",
  "provider": {
    "@type": "Organization",
    "name": "Company Name",
    "url": "https://example.com"
  },
  "areaServed": {
    "@type": "Country",
    "name": "Peru"
  },
  "description": "Professional web development services",
  "offers": {
    "@type": "Offer",
    "priceCurrency": "USD",
    "price": "500",
    "priceSpecification": {
      "@type": "UnitPriceSpecification",
      "price": "500",
      "priceCurrency": "USD",
      "unitText": "project"
    }
  }
}
```

## Hotel/Lodging Schema

```json
{
  "@context": "https://schema.org",
  "@type": "Hotel",
  "name": "Hotel Name",
  "image": "https://example.com/hotel.jpg",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Av. Sol 123",
    "addressLocality": "Cusco",
    "addressRegion": "Cusco",
    "addressCountry": "PE"
  },
  "starRating": {
    "@type": "Rating",
    "ratingValue": "4"
  },
  "priceRange": "$$$",
  "amenityFeature": [
    { "@type": "LocationFeatureSpecification", "name": "WiFi", "value": true },
    { "@type": "LocationFeatureSpecification", "name": "Pool", "value": true },
    { "@type": "LocationFeatureSpecification", "name": "Spa", "value": true }
  ],
  "checkinTime": "14:00",
  "checkoutTime": "11:00"
}
```

## Astro Implementation Pattern

```astro
---
// Reusable structured data component
interface Props {
  schema: Record<string, any>;
}
const { schema } = Astro.props;
---
<script type="application/ld+json" set:html={JSON.stringify(schema)} />
```

Usage:

```astro
---
import StructuredData from '@components/StructuredData.astro';

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Brand",
  // ...
};
---
<StructuredData schema={orgSchema} />
```

## Validation

Test structured data at:

- https://search.google.com/test/rich-results
- https://validator.schema.org/
