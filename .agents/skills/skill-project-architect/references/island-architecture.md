# Island Architecture - Deep Dive

## Hydration Cost Analysis

Each hydrated component adds to the JS bundle. Profile before adding directives:

| Component Type    | Typical Size | Hydration Recommendation                      |
| ----------------- | ------------ | --------------------------------------------- |
| Navigation menu   | 2-5 KB       | `client:load` (immediate interaction)         |
| Image carousel    | 8-15 KB      | `client:visible` (defer until scrolled)       |
| Contact form      | 3-8 KB       | `client:visible` (below fold typically)       |
| Cookie banner     | 1-3 KB       | `client:load` (legal requirement, immediate)  |
| Chat widget       | 15-30 KB     | `client:idle` (non-critical, load after page) |
| Analytics tracker | 2-5 KB       | `client:idle` (never user-facing)             |
| 3D model viewer   | 50-200 KB    | `client:only="react"` (too complex for SSR)   |
| Accordion/FAQ     | 1-3 KB       | `client:visible` (simple interaction, defer)  |

## Advanced Patterns

### Partial Hydration Composition

Wrap only the interactive parts, keep surrounding layout static:

```astro
<!-- BAD: Hydrating the entire section -->
<PricingSection client:load />

<!-- GOOD: Static wrapper, only the toggle is interactive -->
<section class="pricing">
  <h2>Planes</h2>
  <PricingToggle client:visible />  <!-- Only this needs JS -->
  <div class="pricing-cards">
    <PricingCard plan="basic" />     <!-- Static .astro component -->
    <PricingCard plan="pro" />       <!-- Static .astro component -->
  </div>
</section>
```

### Shared State Between Islands

When two islands need to share state, use `nanostores`:

```bash
npm install nanostores @nanostores/react
```

```typescript
// src/stores/cartStore.ts
import { atom, map } from "nanostores";

export const cartItems = map<Record<string, CartItem>>({});
export const cartCount = atom(0);
```

```tsx
// Both islands can import and react to the same store
import { useStore } from "@nanostores/react";
import { cartCount } from "@data/cartStore";

export function CartIcon() {
  const count = useStore(cartCount);
  return <span class="badge">{count}</span>;
}
```

### Performance Budgets

Set these thresholds for an Astro landing page:

| Metric                     | Target  | Maximum |
| -------------------------- | ------- | ------- |
| Total JS bundle            | < 50 KB | 100 KB  |
| First Contentful Paint     | < 1.2s  | 2.0s    |
| Largest Contentful Paint   | < 2.5s  | 4.0s    |
| Cumulative Layout Shift    | < 0.1   | 0.25    |
| Total Blocking Time        | < 200ms | 600ms   |
| Number of hydrated islands | < 5     | 8       |

### Auditing Hydration

Check what JS is actually being sent:

```bash
# Build and analyze
npx astro build
# Check dist/_astro/ for JS chunks
ls -la dist/_astro/*.js
```

If a `.js` chunk exists for a component you expected to be static, remove the `client:*` directive from that component.
