# Entity Graph Reference

## @id Naming Convention

All entities use a consistent `@id` naming scheme:

```
Pattern: https://example.com/#entity-type

Examples:
  https://example.com/#organization
  https://example.com/#website
  https://example.com/#logo
  https://example.com/#webpage
  https://example.com/about/#webpage
  https://example.com/services/#webpage
```

### Rules

1. Homepage entities: `/#entity-type`
2. Inner page entities: `/path/#entity-type`
3. Always lowercase, hyphen-separated
4. `@id` MUST be unique across the entire site
5. Use `#` fragment to separate page URL from entity identifier

## Complete Entity Relationship Map

```
Organization (#organization)
  │
  ├── logo ──────────> ImageObject (#logo)
  │
  ├── publisher of ──> WebSite (#website)
  │                      │
  │                      └── contains ──> WebPage (per page)
  │                                         │
  │                                         ├── mainEntity ──> FAQPage (if FAQ section)
  │                                         ├── mainEntity ──> Product (if product page)
  │                                         └── mainEntity ──> Service (if service page)
  │
  ├── provider of ──> Service (each service offered)
  │
  ├── brand of ─────> Product (each product)
  │                      │
  │                      ├── offers ──> Offer (price, availability)
  │                      └── review ──> Review / AggregateRating
  │
  ├── owns ─────────> LocalBusiness (physical location)
  │                      │
  │                      ├── address ──> PostalAddress
  │                      ├── geo ─────> GeoCoordinates
  │                      └── openingHours ──> OpeningHoursSpecification
  │
  └── organizes ────> Event (if applicable)
                         │
                         ├── location ──> Place
                         └── offers ───> Offer (ticket price)
```

## Multi-Page Linking Strategy

### Homepage

```javascript
// Defines the root entities that inner pages reference
{
  "@graph": [
    { "@type": "Organization", "@id": "/#organization", ... },
    { "@type": "WebSite", "@id": "/#website", "publisher": { "@id": "/#organization" } },
    { "@type": "WebPage", "@id": "/#webpage", "isPartOf": { "@id": "/#website" } },
    { "@type": "LocalBusiness", "@id": "/#localbusiness", "parentOrganization": { "@id": "/#organization" } },
  ]
}
```

### Inner Page (e.g., /services)

```javascript
// References root entities, adds page-specific schema
{
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "/services/#webpage",
      "url": "https://example.com/services",
      "name": "Our Services",
      "isPartOf": { "@id": "/#website" },       // LINK to root
    },
    {
      "@type": "Service",
      "name": "Web Development",
      "provider": { "@id": "/#organization" },   // LINK to root
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com" },
        { "@type": "ListItem", "position": 2, "name": "Services" },
      ],
    },
  ]
}
```

### Inner Page with FAQ

```javascript
{
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "/faq/#webpage",
      "isPartOf": { "@id": "/#website" },
      "mainEntity": { "@id": "/faq/#faqpage" },
    },
    {
      "@type": "FAQPage",
      "@id": "/faq/#faqpage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is your return policy?",
          "acceptedAnswer": { "@type": "Answer", "text": "..." },
        },
      ],
    },
  ]
}
```

## Avoiding Common Linking Mistakes

| Mistake                                | Problem                        | Fix                                              |
| -------------------------------------- | ------------------------------ | ------------------------------------------------ |
| Duplicating Organization on every page | Redundant, inconsistent        | Use `{ "@id": "/#organization" }` reference      |
| @id without # fragment                 | Conflicts with page URL        | Always use `#entity-type` fragment               |
| Different @id for same entity          | Creates unlinked entities      | Centralize in `src/data/schema.ts`               |
| Circular references                    | A references B, B references A | One-directional: parent → child                  |
| Missing @id on key entities            | Can't be referenced            | Always add @id on Organization, WebSite, WebPage |
