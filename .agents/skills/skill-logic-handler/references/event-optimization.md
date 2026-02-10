# Event Optimization — Patrones para Rendimiento

## Event Delegation con `data-action`

Un solo listener en `document` sustituye a N listeners individuales:

```html
<button type="button" data-action="buy" data-id="game-1">Buy Now</button>
<button type="button" data-action="wishlist" data-id="game-2">
  ♡ Wishlist
</button>
<button type="button" data-action="share" data-id="game-3">Share</button>

<script>
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-action]");
    if (!trigger) return;

    const { action, id } = trigger.dataset;

    const handlers = {
      buy: () => {
        setButtonState(trigger, "loading");
        setTimeout(() => setButtonState(trigger, "success", 2500), 1000);
      },
      wishlist: () => {
        const active = trigger.classList.toggle("text-red-400");
        trigger.textContent = active ? "♥ Wishlisted" : "♡ Wishlist";
        showToast(
          active ? "Added to wishlist" : "Removed from wishlist",
          "success",
        );
      },
      share: () => {
        navigator.share?.({ url: window.location.href }).catch(() => {
          navigator.clipboard.writeText(window.location.href);
          showToast("Link copied!", "info");
        });
      },
    };

    handlers[action]?.();
  });
</script>
```

### Why Event Delegation

| Approach                      | Listeners     | Memory | Dynamic Elements |
| ----------------------------- | ------------- | ------ | ---------------- |
| Individual `addEventListener` | N per element | O(n)   | Must re-attach   |
| Event delegation              | 1 on parent   | O(1)   | Auto-works       |

---

## Button Type Rules

```
MANDATORY on every <button>:

type="button"  → Action buttons (toggle, open modal, delete, close)
                 Does NOT submit any form

type="submit"  → ONLY inside <form>
                 Triggers the form's 'submit' event

NEVER → <button> without type
        Default is "submit", causes unexpected form submissions
```

### Audit Checklist

```html
<!-- ✅ CORRECT -->
<button type="button" data-action="toggle-menu">Menu</button>
<button type="button" data-action="close-modal">Close</button>
<form>
  <button type="submit">Send</button>
</form>

<!-- ❌ INCORRECT — will accidentally submit forms -->
<button data-action="toggle-menu">Menu</button>
<button onclick="openModal()">Open</button>
```

---

## Debounce & Throttle

### Throttle (for scroll/resize — execute at most once per interval)

```javascript
function throttle(fn, ms = 100) {
  let timer = null;
  return (...args) => {
    if (timer) return;
    timer = setTimeout(() => {
      fn(...args);
      timer = null;
    }, ms);
  };
}

// Usage:
const onScroll = throttle(() => {
  // expensive operation: update navbar, parallax, etc.
}, 100);
window.addEventListener("scroll", onScroll, { passive: true });
```

### Debounce (for input — execute after pause)

```javascript
function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// Usage:
const onSearch = debounce((query) => {
  // API call or filter
  console.log("Searching:", query);
}, 300);

searchInput.addEventListener("input", (e) => onSearch(e.target.value));
```

### When to Use Which

| Pattern  | Use Case                           | Delay        |
| -------- | ---------------------------------- | ------------ |
| Throttle | Scroll, resize, mousemove          | 100-150ms    |
| Debounce | Search input, form validation      | 250-400ms    |
| rAF      | Visual updates (position, opacity) | 16ms (60fps) |

---

## IntersectionObserver — Scroll Animations

```html
<!-- Mark elements to animate -->
<div data-animate class="opacity-0 translate-y-6 transition-all duration-700">
  Card content
</div>

<script>
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("opacity-0", "translate-y-6");
          entry.target.classList.add("opacity-100", "translate-y-0");
          observer.unobserve(entry.target); // one-time animation
        }
      });
    },
    { threshold: 0.1 },
  );

  document
    .querySelectorAll("[data-animate]")
    .forEach((el) => observer.observe(el));
</script>
```

### Staggered Animation

```html
<script>
  const staggerObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger delay based on data attribute
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.remove("opacity-0", "translate-y-6");
            entry.target.classList.add("opacity-100", "translate-y-0");
          }, delay);
          staggerObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05 },
  );

  document.querySelectorAll("[data-animate-stagger]").forEach((el, i) => {
    el.dataset.delay = i * 100; // 100ms between each
    staggerObserver.observe(el);
  });
</script>

<!-- Usage -->
<div class="grid grid-cols-3 gap-6">
  <div
    data-animate-stagger
    class="opacity-0 translate-y-6 transition-all duration-500"
  >
    Card 1
  </div>
  <div
    data-animate-stagger
    class="opacity-0 translate-y-6 transition-all duration-500"
  >
    Card 2
  </div>
  <div
    data-animate-stagger
    class="opacity-0 translate-y-6 transition-all duration-500"
  >
    Card 3
  </div>
</div>
```

---

## AbortController — Cleanup de Listeners

```javascript
// Create controller for all page listeners
const controller = new AbortController();
const { signal } = controller;

// All listeners share the signal
window.addEventListener("scroll", handleScroll, { signal, passive: true });
window.addEventListener("resize", handleResize, { signal });
document.addEventListener("click", handleDelegation, { signal });

// Cleanup ALL at once (page transition, component unmount)
controller.abort();
```

### Per-Component Cleanup Pattern

```html
<script>
  // Each "component script" gets its own controller
  (function initNavbar() {
    const ac = new AbortController();
    const { signal } = ac;

    window.addEventListener("scroll", onScroll, { signal, passive: true });
    document.addEventListener("click", onClickOutside, { signal });

    // If using View Transitions or SPA navigation:
    document.addEventListener("astro:before-preparation", () => ac.abort(), {
      once: true,
    });
  })();
</script>
```

---

## Passive Listeners

Always mark scroll/touch listeners as passive for better performance:

```javascript
// ✅ CORRECT — passive scroll listener (browser can optimize)
window.addEventListener("scroll", handler, { passive: true });

// ❌ INCORRECT — blocks scrolling while handler executes
window.addEventListener("scroll", handler);

// ⚠️ NOTE: passive listeners CANNOT call preventDefault()
// If you need preventDefault (e.g., preventing scroll on a modal),
// do NOT use passive:
element.addEventListener(
  "touchmove",
  (e) => {
    e.preventDefault(); // This needs non-passive
  },
  { passive: false },
);
```

---

## Performance Checklist

```
Before shipping JS:
  □ All <button> have explicit type="button" or type="submit"
  □ Event delegation used for repeated elements (cards, list items)
  □ Scroll/resize listeners are throttled or use rAF
  □ Scroll listeners use { passive: true }
  □ IntersectionObserver used instead of scroll-based visibility checks
  □ Animations use CSS transitions, not JS intervals
  □ data-animate elements use unobserve() after first trigger
  □ No memory leaks: listeners cleaned up on navigation
```
