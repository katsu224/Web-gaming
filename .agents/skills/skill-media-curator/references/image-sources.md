# Image Sources

## Free Image APIs

### Unsplash

```
Website: https://unsplash.com
API: https://api.unsplash.com
License: Free for commercial use, no attribution required (but appreciated)
Rate Limit: 50 requests/hour (demo), 5000/hour (production)
Quality: High — curated professional photography
Best for: Hero images, lifestyle shots, landscapes
```

**Setup:**

1. Create account at https://unsplash.com/developers
2. Create an application
3. Get your Access Key
4. Add to `.env`: `UNSPLASH_ACCESS_KEY=your_key_here`

**Search Query Tips:**

```
Good queries (specific):
  "luxury hotel room ocean view"
  "modern kitchen marble countertop"
  "hiking trail mountain sunrise"
  "cozy coffee shop interior warm"

Bad queries (too generic):
  "hotel"
  "room"
  "nature"
  "business"

Query modifiers:
  + orientation: landscape, portrait, squarish
  + color: filter by dominant color
  + order_by: relevant (default), latest
```

### Pexels

```
Website: https://pexels.com
API: https://api.pexels.com/v1
License: Free for commercial use, no attribution required
Rate Limit: 200 requests/hour
Quality: High — curated
Best for: People, lifestyle, diversity
```

**API Usage:**

```typescript
const PEXELS_KEY = import.meta.env.PEXELS_API_KEY;

async function searchPexels(query: string, perPage = 5) {
  const res = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${perPage}&orientation=landscape`,
    { headers: { Authorization: PEXELS_KEY } },
  );
  const data = await res.json();
  return data.photos;
}
```

### Pixabay

```
Website: https://pixabay.com
API: https://pixabay.com/api/
License: Pixabay License (free commercial use)
Rate Limit: 100 requests/minute
Quality: Medium-High — community contributed
Best for: Illustrations, vectors, backgrounds
```

## Premium Sources

| Service      | Price                  | Best For                     | API       |
| ------------ | ---------------------- | ---------------------------- | --------- |
| Shutterstock | ~$29/month (10 images) | Professional, wide selection | Yes       |
| Adobe Stock  | ~$29/month (10 images) | Creative professionals       | Yes       |
| Getty Images | Custom pricing         | Editorial, premium           | Yes       |
| iStock       | ~$12/image             | Budget premium               | Via Getty |

## Specialized Free Sources

| Source          | Specialty             | URL               |
| --------------- | --------------------- | ----------------- |
| Foodiesfeed     | Food photography      | foodiesfeed.com   |
| Reshot          | Icons + illustrations | reshot.com        |
| Burst (Shopify) | E-commerce            | burst.shopify.com |
| Life of Pix     | Nature & architecture | lifeofpix.com     |
| Kaboompics      | Lifestyle & interior  | kaboompics.com    |
| StockSnap       | General high-quality  | stocksnap.io      |

## Attribution Requirements

| Source           | Attribution Required | How                           |
| ---------------- | -------------------- | ----------------------------- |
| Unsplash         | No (appreciated)     | "Photo by [Name] on Unsplash" |
| Pexels           | No (appreciated)     | "Photo by [Name] on Pexels"   |
| Pixabay          | No                   | None needed                   |
| Shutterstock     | No (licensed)        | None needed                   |
| Creative Commons | Depends on license   | CC-BY: credit author          |

### Attribution Component (Optional)

```astro
---
// src/components/ImageCredit.astro
interface Props {
  photographer: string;
  source: 'unsplash' | 'pexels' | 'pixabay';
  profileUrl?: string;
}
const { photographer, source, profileUrl } = Astro.props;

const sourceUrls = {
  unsplash: 'https://unsplash.com',
  pexels: 'https://pexels.com',
  pixabay: 'https://pixabay.com',
};
---

<small class="text-xs text-neutral-400">
  Photo by
  {profileUrl ? <a href={profileUrl} rel="noopener">{photographer}</a> : photographer}
  on <a href={sourceUrls[source]} rel="noopener">{source}</a>
</small>
```

## Search Strategy by Niche

| Niche       | Unsplash Queries                                                | Pexels Queries                                                 |
| ----------- | --------------------------------------------------------------- | -------------------------------------------------------------- |
| Hotel       | "luxury hotel room", "hotel lobby", "pool resort"               | "hotel suite", "resort pool", "hotel dining"                   |
| Real Estate | "modern house exterior", "cozy living room", "kitchen interior" | "beautiful home", "apartment interior", "neighborhood"         |
| Restaurant  | "gourmet dish plating", "restaurant ambiance", "chef cooking"   | "food photography", "restaurant interior", "fresh ingredients" |
| Tech        | "laptop workspace", "team meeting modern", "code screen"        | "startup office", "technology", "coding"                       |
| Health      | "doctor patient consultation", "medical clinic", "wellness"     | "healthcare", "dentist", "therapy session"                     |
