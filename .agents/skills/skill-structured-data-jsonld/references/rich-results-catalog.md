# Rich Results Catalog

Every Google-supported rich result type with minimum viable schema.

## Supported Rich Results

### 1. FAQ (FAQPage)

**SERP appearance**: Expandable Q&A dropdowns below your listing.

```json
{
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Question text here?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Answer text here. Can include <a href='...'>HTML links</a>."
      }
    }
  ]
}
```

**Requirements**: Minimum 2 questions. Answers can contain limited HTML (links, lists, bold).

---

### 2. Product

**SERP appearance**: Product card with price, availability, rating.

```json
{
  "@type": "Product",
  "name": "Product Name",
  "image": "https://example.com/product.jpg",
  "description": "Product description",
  "brand": { "@id": "/#organization" },
  "offers": {
    "@type": "Offer",
    "price": "99.99",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock",
    "url": "https://example.com/product"
  }
}
```

**Optional for stars**: Add `aggregateRating`:

```json
"aggregateRating": {
  "@type": "AggregateRating",
  "ratingValue": "4.7",
  "reviewCount": "89"
}
```

---

### 3. LocalBusiness

**SERP appearance**: Map pack, knowledge panel with hours and contact.

```json
{
  "@type": "LocalBusiness",
  "name": "Business Name",
  "image": "https://example.com/storefront.jpg",
  "telephone": "+51-1-234-5678",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Av. Sol 123",
    "addressLocality": "Cusco",
    "addressRegion": "Cusco",
    "addressCountry": "PE"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": -13.5319,
    "longitude": -71.9675
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "18:00"
    }
  ]
}
```

---

### 4. Article

**SERP appearance**: Article card with headline, image, date.

```json
{
  "@type": "Article",
  "headline": "Article Title (max 110 chars)",
  "image": "https://example.com/article.jpg",
  "datePublished": "2026-02-09T10:00:00-05:00",
  "dateModified": "2026-02-09T12:00:00-05:00",
  "author": { "@id": "/#organization" },
  "publisher": { "@id": "/#organization" }
}
```

---

### 5. BreadcrumbList

**SERP appearance**: Breadcrumb trail replacing raw URL.

```json
{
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
    { "@type": "ListItem", "position": 3, "name": "Web Development" }
  ]
}
```

**Note**: Last item should NOT have `item` (it's the current page).

---

### 6. Event

**SERP appearance**: Event card with date, location, ticket info.

```json
{
  "@type": "Event",
  "name": "Event Name",
  "startDate": "2026-03-15T19:00:00-05:00",
  "endDate": "2026-03-15T22:00:00-05:00",
  "location": {
    "@type": "Place",
    "name": "Venue Name",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Lima",
      "addressCountry": "PE"
    }
  },
  "offers": {
    "@type": "Offer",
    "price": "50.00",
    "priceCurrency": "PEN",
    "availability": "https://schema.org/InStock",
    "url": "https://example.com/event/tickets"
  },
  "organizer": { "@id": "/#organization" }
}
```

---

### 7. HowTo

**SERP appearance**: Step-by-step instructions in SERP.

```json
{
  "@type": "HowTo",
  "name": "How to Book a Room",
  "step": [
    {
      "@type": "HowToStep",
      "name": "Select your dates",
      "text": "Choose your check-in and check-out dates from the calendar."
    },
    {
      "@type": "HowToStep",
      "name": "Choose a room",
      "text": "Browse our available room types and select the one that fits your needs."
    },
    {
      "@type": "HowToStep",
      "name": "Complete payment",
      "text": "Enter your payment details and confirm the reservation."
    }
  ]
}
```

---

### 8. Review / AggregateRating

**SERP appearance**: Star rating below listing.

```json
{
  "@type": "Product",
  "name": "Service Name",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "bestRating": "5",
    "worstRating": "1",
    "reviewCount": "124"
  },
  "review": [
    {
      "@type": "Review",
      "author": { "@type": "Person", "name": "Juan Pérez" },
      "datePublished": "2026-01-15",
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5"
      },
      "reviewBody": "Excellent service, highly recommended."
    }
  ]
}
```

**Warning**: Reviews must be genuine. Google penalizes fake/self-authored reviews.

## Validation Checklist

```
For every schema on the page:
  [ ] Passes https://search.google.com/test/rich-results
  [ ] Shows "Page is eligible for rich results"
  [ ] Zero errors (warnings OK but review)
  [ ] All @id references resolve to defined entities
  [ ] URLs are absolute (https://)
  [ ] Images are publicly accessible
  [ ] Dates use ISO 8601 format
  [ ] Prices use string format ("99.99" not 99.99)
```
