# ADR Catalog

Pre-written ADRs for common Astro landing page decisions. Copy, customize, and add to `docs/adr/`.

---

## ADR-001: Use Astro as Framework

**Status**: Accepted

### Context

Need a framework for building a high-performance landing page with SEO requirements.

### Decision

Use Astro — ships zero JavaScript by default, supports island architecture for interactivity.

### Alternatives Considered

**Next.js**

- Pros: Large ecosystem, React-native, API routes
- Cons: Ships React runtime (~40KB), SSR complexity for a landing page
- Rejected: Overkill for mostly-static content

**Hugo / 11ty**

- Pros: Extremely fast build, zero JS
- Cons: Limited component model, no island architecture, steeper learning curve for React devs
- Rejected: Less flexible for interactive components

**Plain HTML**

- Pros: Zero dependencies, maximum simplicity
- Cons: No component reuse, no image optimization, manual everything
- Rejected: Not maintainable for multi-section landing pages

### Consequences

- **Positive**: 100/100 Lighthouse performance out of the box, island hydration for forms
- **Negative**: Smaller ecosystem than Next.js, fewer tutorials available

---

## ADR-002: Tailwind CSS Over Vanilla CSS

**Status**: Accepted

### Context

Need a styling approach that balances developer velocity with maintainability and performance.

### Decision

Use Tailwind CSS with a configured design system in `tailwind.config.mjs`.

### Alternatives Considered

**Vanilla CSS + CSS Custom Properties**

- Pros: No dependencies, full control, smaller bundle
- Cons: Slower development, more CSS files to maintain, no purging
- Rejected: Development speed matters for iterative landing page work

**CSS Modules**

- Pros: Scoped styles, no conflicts
- Cons: Extra file per component, less readable inline
- Rejected: More boilerplate

**Styled Components / CSS-in-JS**

- Pros: Co-located styles, dynamic
- Cons: Runtime overhead, hydration cost
- Rejected: Contradicts Astro's zero-JS approach

### Consequences

- **Positive**: Rapid prototyping, consistent design tokens, automatic purging
- **Negative**: Large class strings in HTML, learning curve for utility-first

---

## ADR-004: Zod for Data Validation

**Status**: Accepted

### Context

Content Collections need schema validation. Must catch errors at build time, not runtime.

### Decision

Use Zod (built into Astro Content Collections) for all data validation.

### Alternatives Considered

**Yup**

- Pros: Mature, similar API
- Cons: Not built into Astro, larger bundle, weaker TypeScript inference
- Rejected: Zod has native Astro integration

**io-ts**

- Pros: Functional, strong types
- Cons: Steep learning curve, verbose syntax
- Rejected: Not practical for team productivity

**Manual validation**

- Pros: No dependencies
- Cons: Error-prone, no type inference, unmaintainable
- Rejected: Too fragile

### Consequences

- **Positive**: Build fails on invalid content, auto-generated TypeScript types
- **Negative**: Another API to learn (but small and intuitive)

---

## ADR-005: Unpic for External Image Optimization

**Status**: Accepted

### Context

Landing pages embed external images (from CDNs, client uploads). These arrive without width/height, causing CLS.

### Decision

Use `@unpic/astro` for external images that auto-detects CDN and enforces dimensions.

### Alternatives Considered

**Manual width/height**

- Pros: No dependency
- Cons: Must know dimensions of every image, no responsive srcset
- Rejected: Not scalable

**next/image**

- Pros: Excellent optimization
- Cons: Next.js only
- Rejected: Wrong framework

### Consequences

- **Positive**: Zero CLS from external images, auto srcset, CDN-optimized URLs
- **Negative**: Adds a dependency (~5KB)

---

## ADR-008: Playwright Over Cypress for E2E

**Status**: Accepted

### Context

Need E2E testing for form submission flows and visual regression testing.

### Decision

Use Playwright for E2E and visual regression (screenshot comparison).

### Alternatives Considered

**Cypress**

- Pros: Great DX, time-travel debugging, dashboard
- Cons: No built-in visual regression, heavier, Chrome-centric
- Rejected: Playwright does visual regression natively

**Puppeteer**

- Pros: Lightweight, Chrome DevTools Protocol
- Cons: No test runner, no assertions, Chrome only
- Rejected: Not a testing framework

### Consequences

- **Positive**: Built-in `toHaveScreenshot()`, multi-browser, Microsoft-backed
- **Negative**: Slightly less polished DX than Cypress
