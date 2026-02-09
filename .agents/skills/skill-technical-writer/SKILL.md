---
name: skill-technical-writer
description: Generate technical documentation, Architecture Decision Records (ADRs), Lighthouse performance reports, and maintenance guides. Use when documenting why a technology was chosen, comparing before/after Core Web Vitals, creating onboarding docs for new developers, or generating a project README. Triggers on requests like "document this decision", "create an ADR", "generate performance report", "write maintenance guide", "onboard new developer", "why did we choose Astro", "document the architecture".
---

# Skill Technical Writer (Documentación Staff)

Generate living documentation that explains WHY, not just WHAT. Every decision is recorded, every metric is measured.

## Core Principles

1. **ADRs**: Document decisions with context, alternatives considered, and consequences.
2. **Lighthouse CI**: Measure before and after — prove optimizations with real data.
3. **Maintenance Guide**: Future developers can update content without breaking anything.

## 1. Architecture Decision Records (ADR)

### ADR Template

```markdown
# ADR-{NUMBER}: {TITLE}

**Status**: Accepted | Superseded | Deprecated
**Date**: YYYY-MM-DD
**Deciders**: Team / AI Agent

## Context

What is the issue that motivates this decision? What is the technical problem?

## Decision

What is the change we are proposing and/or doing?

## Alternatives Considered

### Alternative A: {Name}

- **Pros**: ...
- **Cons**: ...
- **Why rejected**: ...

### Alternative B: {Name}

- **Pros**: ...
- **Cons**: ...
- **Why rejected**: ...

## Consequences

### Positive

- ...

### Negative

- ...

### Neutral

- ...
```

### Common ADRs for Landing Page Projects

```
docs/adr/
  ADR-001-use-astro-framework.md
  ADR-002-tailwind-over-vanilla-css.md
  ADR-003-fontsource-over-google-fonts.md
  ADR-004-zod-for-validation.md
  ADR-005-unpic-for-external-images.md
  ADR-006-content-collections-over-cms.md
  ADR-007-vercel-deployment.md
  ADR-008-playwright-over-cypress.md
```

### Example ADR

```markdown
# ADR-003: Fontsource Over Google Fonts CDN

**Status**: Accepted
**Date**: 2026-02-09

## Context

The landing page requires custom typography (Inter + Outfit). The standard approach
is loading from Google Fonts CDN, but there are performance and privacy concerns.

## Decision

Use Fontsource to self-host fonts. Install via npm and import in the layout.

## Alternatives Considered

### Google Fonts CDN

- **Pros**: Zero config, always up-to-date
- **Cons**: 2+ external requests, Chrome 86+ shared cache removal,
  GDPR concerns (user IP sent to Google), depends on Google uptime
- **Why rejected**: Performance penalty + privacy risk

### Manual self-hosting

- **Pros**: Full control
- **Cons**: Manual subsetting, format conversion, maintenance burden
- **Why rejected**: Fontsource automates all of this

## Consequences

### Positive

- Zero external font requests (measured: -200ms on 3G)
- GDPR compliant — no user data sent to Google
- Consistent caching from same origin
- Variable font support with single file

### Negative

- Must update npm package for font updates (rare)
- Adds ~50KB to bundle (but saves 2 network roundtrips)
```

## 2. Lighthouse CI Integration

### Setup

```bash
npm install -D @lhci/cli
```

### Configuration

```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: ["http://localhost:4321/"],
      startServerCommand: "npm run preview",
      numberOfRuns: 3, // Average of 3 runs for stability
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.9 }],
        "categories:seo": ["error", { minScore: 0.95 }],
        "first-contentful-paint": ["warn", { maxNumericValue: 1500 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["warn", { maxNumericValue: 300 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./lighthouse-reports",
    },
  },
};
```

### NPM Scripts

```json
{
  "scripts": {
    "lighthouse": "lhci autorun",
    "lighthouse:collect": "lhci collect",
    "lighthouse:assert": "lhci assert",
    "perf:report": "node scripts/generate-perf-report.js"
  }
}
```

### Performance Report Template

```markdown
# Performance Report: {Project Name}

**Date**: {DATE}
**URL**: {URL}
**Device**: Mobile (Moto G Power) + Desktop

## Core Web Vitals Summary

| Metric                         | Target  | Before | After | Status |
| ------------------------------ | ------- | ------ | ----- | ------ |
| LCP (Largest Contentful Paint) | < 2.5s  | {X}s   | {Y}s  | ✅/❌  |
| FID (First Input Delay)        | < 100ms | {X}ms  | {Y}ms | ✅/❌  |
| CLS (Cumulative Layout Shift)  | < 0.1   | {X}    | {Y}   | ✅/❌  |
| FCP (First Contentful Paint)   | < 1.8s  | {X}s   | {Y}s  | ✅/❌  |
| TBT (Total Blocking Time)      | < 300ms | {X}ms  | {Y}ms | ✅/❌  |
| TTI (Time to Interactive)      | < 3.8s  | {X}s   | {Y}s  | ✅/❌  |

## Lighthouse Scores

| Category       | Before | After | Change |
| -------------- | ------ | ----- | ------ |
| Performance    | {X}    | {Y}   | {diff} |
| Accessibility  | {X}    | {Y}   | {diff} |
| Best Practices | {X}    | {Y}   | {diff} |
| SEO            | {X}    | {Y}   | {diff} |

## Optimizations Applied

1. **{Optimization}**: {Description} → {Impact}
2. **{Optimization}**: {Description} → {Impact}

## Resource Breakdown

| Resource   | Count | Size     | % of Total |
| ---------- | ----- | -------- | ---------- |
| HTML       | {N}   | {KB}     | {%}        |
| CSS        | {N}   | {KB}     | {%}        |
| JavaScript | {N}   | {KB}     | {%}        |
| Images     | {N}   | {KB}     | {%}        |
| Fonts      | {N}   | {KB}     | {%}        |
| **Total**  |       | **{KB}** | **100%**   |
```

### Generate Report Script

```javascript
// scripts/generate-perf-report.js
import { readFileSync, writeFileSync } from "fs";
import { glob } from "glob";

const reportFiles = glob.sync("./lighthouse-reports/**/*.json");
const reports = reportFiles.map((f) => JSON.parse(readFileSync(f, "utf-8")));

if (reports.length === 0) {
  console.error("No Lighthouse reports found. Run `npm run lighthouse` first.");
  process.exit(1);
}

// Average the runs
const avg = (key) => {
  const values = reports
    .map((r) => r.audits[key]?.numericValue)
    .filter(Boolean);
  return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(0);
};

const scores = (cat) => {
  const values = reports
    .map((r) => r.categories[cat]?.score * 100)
    .filter(Boolean);
  return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(0);
};

const report = `# Performance Report

**Date**: ${new Date().toISOString().split("T")[0]}
**Runs**: ${reports.length}

## Scores
- Performance: ${scores("performance")}
- Accessibility: ${scores("accessibility")}
- Best Practices: ${scores("best-practices")}
- SEO: ${scores("seo")}

## Core Web Vitals
- LCP: ${avg("largest-contentful-paint")}ms
- TBT: ${avg("total-blocking-time")}ms
- CLS: ${reports.map((r) => r.audits["cumulative-layout-shift"]?.numericValue || 0).reduce((a, b) => a + b, 0) / reports.length}
- FCP: ${avg("first-contentful-paint")}ms
`;

writeFileSync("./docs/performance-report.md", report);
console.log("Report generated: docs/performance-report.md");
```

## 3. Maintenance Guide

### Template

````markdown
# Maintenance Guide: {Project Name}

## Quick Reference

| Task                | File(s)                     | Difficulty |
| ------------------- | --------------------------- | ---------- |
| Update text content | `src/content/*.json`        | Easy       |
| Add a new service   | `src/content/services/`     | Easy       |
| Add a testimonial   | `src/content/testimonials/` | Easy       |
| Change colors       | `tailwind.config.mjs`       | Medium     |
| Add a new section   | `src/components/sections/`  | Medium     |
| Update Zod schema   | `src/content/config.ts`     | Advanced   |
| Update dependencies | `package.json`              | Advanced   |

## Content Updates

### Editing Text

1. Open the relevant JSON file in `src/content/`
2. Edit the text fields
3. Run `npm run dev` to preview
4. If the build fails, check the error message — Zod will tell you exactly
   what's wrong (e.g., "description must be at least 50 characters")

### Adding a New Service

1. Create `src/content/services/{slug}.json`:

```json
{
  "name": "New Service",
  "slug": "new-service",
  "description": "Description must be 50-300 characters long for SEO.",
  "icon": "icon-name",
  "features": ["Feature 1", "Feature 2"],
  "order": 4
}
```
````

2. The service appears automatically — no code changes needed

### Adding Images

1. Place image in `src/assets/images/`
2. Import in component: `import img from '@assets/images/filename.jpg'`
3. Use with `<Image>` or `<Picture>` component
4. Astro auto-converts to WebP/AVIF at build time

## Schema Updates

### When to Update Schemas

- Adding a new field to content
- Changing validation rules
- Adding a new content collection

### How to Update

1. Edit `src/content/config.ts`
2. Add or modify the Zod schema
3. Update ALL existing content files to match
4. Run `npm run build` to validate — build fails if content doesn't match

### Example: Adding an "icon" field to services

```typescript
// In src/content/config.ts
const services = defineCollection({
  type: "data",
  schema: z.object({
    // ... existing fields ...
    icon: z.string(), // ADD THIS
  }),
});
```

Then add `"icon": "value"` to every service JSON file.

## Dependency Updates

### Safe Update Process

```bash
# 1. Check for updates
npm outdated

# 2. Update patch versions (safe)
npm update

# 3. For major versions, update one at a time
npm install package@latest

# 4. Run tests after each update
npm run test:all

# 5. Check the site builds
npm run build

# 6. Preview and verify
npm run preview
```

### Critical Dependencies

| Package         | Role       | Breaking Change Risk           |
| --------------- | ---------- | ------------------------------ |
| `astro`         | Framework  | Medium (check migration guide) |
| `tailwindcss`   | Styling    | Low (v3→v4 was major)          |
| `zod`           | Validation | Low                            |
| `@fontsource-*` | Fonts      | Very Low                       |
| `playwright`    | Testing    | Low                            |

```

## Documentation File Structure

```

docs/
README.md <- Project overview
MAINTENANCE.md <- For future developers
PERFORMANCE.md <- Lighthouse report
adr/
ADR-001-use-astro.md <- Why Astro
ADR-002-tailwind.md <- Why Tailwind
ADR-003-fontsource.md <- Why Fontsource
...

```

## Resources

- **[adr-catalog.md](references/adr-catalog.md)**: Pre-written ADRs for common Astro landing page decisions.
- **[lighthouse-ci.md](references/lighthouse-ci.md)**: Lighthouse CI GitHub Actions integration, budget configuration, and trend tracking.
```
