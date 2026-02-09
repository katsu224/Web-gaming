# SEO Audit Guide

## Lighthouse SEO Audit

### Running the Audit

```bash
# Full SEO audit
npx lighthouse http://localhost:4321 --only-categories=seo --output=html --output-path=./seo-report.html

# Quick score
npx lighthouse http://localhost:4321 --only-categories=seo --quiet
```

Target: **SEO score >= 95**

### Common Lighthouse SEO Issues

| Issue                                         | Fix                                        |
| --------------------------------------------- | ------------------------------------------ |
| "Document does not have a meta description"   | Add `<meta name="description">` in SEOHead |
| "Document does not have a `<title>` element"  | Add `<title>` in SEOHead                   |
| "Links do not have descriptive text"          | Replace "click here" with descriptive text |
| "Image elements do not have [alt] attributes" | Add alt text to all images                 |
| "Document doesn't have a valid hreflang"      | Add if multi-language, skip if single      |
| "Page has no valid canonical"                 | Add `<link rel="canonical">`               |
| "robots.txt is not valid"                     | Fix syntax in `public/robots.txt`          |
| "tap targets are not sized appropriately"     | Min 48x48px touch targets, 8px spacing     |

## Google Search Console

### Setup Steps

```
1. Go to https://search.google.com/search-console
2. Add property -> URL prefix -> https://example.com
3. Verify ownership via:
   a. HTML file upload (easiest): download file -> public/ directory
   b. HTML tag: add meta tag to MainLayout <head>
   c. DNS record: add TXT record to domain DNS
4. Submit sitemap: https://example.com/sitemap-index.xml
```

### Key Reports to Monitor

| Report           | What to Check             | Action                  |
| ---------------- | ------------------------- | ----------------------- |
| Coverage         | Pages indexed vs excluded | Fix excluded pages      |
| Sitemaps         | Submission status         | Ensure sitemap is valid |
| Core Web Vitals  | LCP, FID, CLS             | Optimize performance    |
| Mobile Usability | Touch targets, viewport   | Fix responsive issues   |
| Rich Results     | Structured data           | Fix schema errors       |

## Page-by-Page SEO Checklist

### Homepage

```
[ ] Title: "Brand Name - Primary Service/Value Proposition" (50-60 chars)
[ ] Description: Compelling summary of what you offer (150-160 chars)
[ ] H1: Brand name or main value proposition
[ ] Structured data: Organization + LocalBusiness (if applicable)
[ ] OG image: Professional, branded (1200x630px)
[ ] Canonical: https://example.com (no trailing slash unless configured)
```

### Service/Product Pages

```
[ ] Title: "Service Name | Brand Name" (unique per page)
[ ] Description: Specific to THIS service (not copied from homepage)
[ ] H1: Service name
[ ] Structured data: Service or Product schema
[ ] Internal links: to related services
[ ] Canonical: self-referencing
```

### Blog Posts

```
[ ] Title: "Post Title | Brand Blog"
[ ] Description: Summary of the post content
[ ] H1: Post title (matches <title> without suffix)
[ ] Structured data: Article schema with author, dates
[ ] OG type: "article" (not "website")
[ ] Published/modified dates in meta
[ ] Canonical: self-referencing
```

## Technical SEO Checklist

```
Performance:
  [ ] Page load < 3s
  [ ] LCP < 2.5s
  [ ] CLS < 0.1
  [ ] Images optimized (WebP/AVIF)
  [ ] CSS/JS minified in production

Crawlability:
  [ ] robots.txt allows crawling of content pages
  [ ] robots.txt blocks /api/, /admin/
  [ ] sitemap.xml is valid and submitted
  [ ] No orphan pages (all pages linked from at least one other)
  [ ] Internal linking: every page reachable in <= 3 clicks

Indexing:
  [ ] No accidental noindex on important pages
  [ ] Canonical URLs resolve (no 404)
  [ ] No redirect chains (max 1 redirect hop)
  [ ] HTTPS enforced (HTTP redirects to HTTPS)

Mobile:
  [ ] Viewport meta tag set
  [ ] Text readable without zooming
  [ ] Touch targets >= 48x48px
  [ ] No horizontal scroll
```

## Common Mistakes to Avoid

| Mistake                         | Impact                    | Fix                                |
| ------------------------------- | ------------------------- | ---------------------------------- |
| Same title on every page        | Google ignores duplicates | Unique title formula per page type |
| Description copied across pages | Poor click-through rate   | Write unique descriptions          |
| Missing canonical on paginated  | Duplicate content penalty | Add canonical with page param      |
| OG image too small              | Poor social previews      | Min 1200x630px                     |
| No structured data              | Missing rich results      | Add JSON-LD per page type          |
| Sitemap includes noindex pages  | Conflicting signals       | Exclude noindex from sitemap       |
| Blocking CSS/JS in robots.txt   | Can't render page         | Allow all static assets            |
