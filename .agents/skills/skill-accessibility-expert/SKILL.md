---
name: skill-accessibility-expert
description: Audit and fix accessibility issues to meet WCAG 2.1 AA standards. Use when reviewing components for accessibility, implementing focus management (focus traps for modals), adding ARIA attributes, configuring reduced motion preferences, or auditing contrast, keyboard navigation, and screen reader compatibility. Triggers on requests like "check accessibility", "add ARIA labels", "make this modal accessible", "audit WCAG compliance", "fix focus trap", "add reduced motion support".
---

# Skill Accessibility Expert (Inclusion y Estandares)

Real-time audit and correction for WCAG 2.1 AA compliance. Every component ships accessible.

## Audit Workflow

1. Check semantic HTML structure
2. Validate contrast ratios (>= 4.5:1 normal text, >= 3:1 large/UI)
3. Verify keyboard navigation (Tab, Escape, Enter, Arrow keys)
4. Implement focus management (trap focus in modals)
5. Add ARIA attributes where semantic HTML falls short
6. Configure motion reduction (`motion-safe` / `motion-reduce`)
7. Test with screen reader announcements

## 1. Focus Management

### Focus Trap for Modals/Dialogs

When a modal opens, focus MUST be trapped inside until closed:

```typescript
// src/utils/focusTrap.ts
export function trapFocus(element: HTMLElement) {
  const focusable = element.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== "Tab") return;

    if (e.shiftKey) {
      // Shift+Tab: if on first element, wrap to last
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      // Tab: if on last element, wrap to first
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  element.addEventListener("keydown", handleKeyDown);
  first?.focus();

  return () => element.removeEventListener("keydown", handleKeyDown);
}
```

### Focus Management Rules

| Action              | Focus Behavior                                |
| ------------------- | --------------------------------------------- |
| Modal opens         | Move focus to first focusable element inside  |
| Modal closes        | Return focus to the element that triggered it |
| Dropdown opens      | Focus first menu item                         |
| Dropdown closes     | Return focus to trigger button                |
| Page navigation     | Focus `<main>` or `<h1>`                      |
| Form error          | Focus first invalid field                     |
| Toast/alert appears | Announce via `aria-live`, don't steal focus   |

### Skip-to-Content Link

Every page MUST have this as the first focusable element:

```astro
<!-- In MainLayout.astro, first child of <body> -->
<a href="#main-content" class="
  sr-only focus:not-sr-only
  focus:fixed focus:top-4 focus:left-4 focus:z-toast
  focus:bg-primary focus:text-white focus:px-6 focus:py-3
  focus:rounded-lg focus:shadow-lg focus:outline-none
">
  Skip to main content
</a>

<!-- ... header, nav ... -->

<main id="main-content" tabindex="-1">
  <slot />
</main>
```

## 2. ARIA Attributes

### When to Use ARIA vs Semantic HTML

**Rule: Use semantic HTML first. ARIA is the fallback, not the default.**

| Need          | Semantic HTML (preferred) | ARIA Fallback                        |
| ------------- | ------------------------- | ------------------------------------ |
| Navigation    | `<nav>`                   | `role="navigation"`                  |
| Main content  | `<main>`                  | `role="main"`                        |
| Section       | `<section>` + heading     | `role="region" aria-label="..."`     |
| Button        | `<button>`                | `role="button" tabindex="0"`         |
| Link          | `<a href>`                | `role="link"`                        |
| List          | `<ul>/<ol>`               | `role="list"`                        |
| Alert         | —                         | `role="alert" aria-live="assertive"` |
| Status update | —                         | `role="status" aria-live="polite"`   |

### Essential ARIA Patterns

#### Toggle Button (hamburger menu)

```astro
<button
  id="menu-toggle"
  aria-expanded="false"
  aria-controls="mobile-menu"
  aria-label="Open navigation menu"
  class="md:hidden"
>
  <span class="sr-only">Menu</span>
  <!-- Icon -->
</button>

<nav id="mobile-menu" aria-label="Mobile navigation" hidden>
  <!-- Menu items -->
</nav>

<script>
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');

  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', expanded ? 'Open navigation menu' : 'Close navigation menu');
    menu?.toggleAttribute('hidden');
  });
</script>
```

#### Accordion/FAQ

```astro
<div class="space-y-4" role="region" aria-label="Frequently Asked Questions">
  {items.map((item, i) => (
    <div>
      <h3>
        <button
          id={`accordion-trigger-${i}`}
          aria-expanded="false"
          aria-controls={`accordion-panel-${i}`}
          class="flex items-center justify-between w-full text-left px-6 py-4
                 bg-white rounded-lg border border-border hover:bg-bg-alt
                 focus:ring-2 focus:ring-primary focus:outline-none"
        >
          <span class="text-fluid-base font-medium text-text">{item.question}</span>
          <span aria-hidden="true" class="transition-transform">+</span>
        </button>
      </h3>
      <div
        id={`accordion-panel-${i}`}
        role="region"
        aria-labelledby={`accordion-trigger-${i}`}
        hidden
        class="px-6 py-4"
      >
        <p class="text-fluid-base text-text-muted">{item.answer}</p>
      </div>
    </div>
  ))}
</div>
```

#### Live Region (form feedback)

```astro
<!-- Polite: screen reader announces when idle -->
<div aria-live="polite" aria-atomic="true" class="sr-only" id="form-status">
  <!-- JS populates: "Form submitted successfully" -->
</div>

<!-- Assertive: interrupts screen reader immediately -->
<div aria-live="assertive" role="alert" class="sr-only" id="form-error">
  <!-- JS populates: "Error: email is required" -->
</div>
```

## 3. Reduced Motion

### Tailwind `motion-safe` / `motion-reduce`

All animations MUST respect `prefers-reduced-motion`:

```astro
<!-- Animation only plays for users who haven't opted out -->
<div class="
  motion-safe:animate-fadeIn
  motion-safe:transition-all motion-safe:duration-300
  motion-reduce:transition-none
">
  Content with optional animation
</div>

<!-- Hover effects: tone down for reduced motion -->
<button class="
  motion-safe:hover:scale-105 motion-safe:transition-transform
  motion-reduce:hover:scale-100
">
  Click me
</button>
```

### CSS Custom Approach

```css
/* In global.css */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Animations with motion-safe guard */
@media (prefers-reduced-motion: no-preference) {
  .animate-fade-up {
    animation: fadeUp 0.6s ease-out forwards;
  }

  @keyframes fadeUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
```

### What Changes for Reduced Motion Users

| Normal                      | Reduced Motion                  | Reason                  |
| --------------------------- | ------------------------------- | ----------------------- |
| Fade-in animations          | Appear instantly                | No transition           |
| Slide-in effects            | Appear in place                 | No transform            |
| Parallax scrolling          | Static positioning              | No scroll-linked motion |
| Auto-playing carousels      | Paused, manual only             | No auto-movement        |
| Hover scale/rotate          | No transform, color change only | Reduced visual motion   |
| Scroll-triggered animations | Visible from start              | No observation needed   |

## 4. Keyboard Navigation

### Required Keyboard Support

| Key               | Action                             |
| ----------------- | ---------------------------------- |
| `Tab`             | Move to next focusable element     |
| `Shift+Tab`       | Move to previous focusable element |
| `Enter` / `Space` | Activate button/link               |
| `Escape`          | Close modal/dropdown/overlay       |
| `Arrow Up/Down`   | Navigate within menus/selects      |
| `Home/End`        | Jump to first/last item in list    |

### Focus Visibility

```css
/* Never remove focus outlines globally. Instead, style them: */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* Remove default only when custom focus is applied */
:focus:not(:focus-visible) {
  outline: none;
}
```

## 5. Audit Checklist

Run this checklist on every page before marking complete:

```
Perceivable:
  [ ] All images have alt text (or alt="" for decorative)
  [ ] Color contrast >= 4.5:1 for normal text
  [ ] Color contrast >= 3:1 for large text and UI
  [ ] No information conveyed by color alone
  [ ] Text resizes up to 200% without breaking layout

Operable:
  [ ] All interactive elements reachable by keyboard
  [ ] Focus order follows logical reading order
  [ ] Focus indicator is visible on all elements
  [ ] Skip-to-content link present
  [ ] No keyboard traps (except intentional modal trap)
  [ ] Animations respect prefers-reduced-motion

Understandable:
  [ ] Language attribute set (<html lang="es">)
  [ ] Form inputs have visible labels
  [ ] Error messages are descriptive and associated
  [ ] Navigation is consistent across pages

Robust:
  [ ] Valid HTML (no duplicate IDs, proper nesting)
  [ ] ARIA roles and properties are correct
  [ ] Content works without JavaScript (progressive enhancement)
```

## Resources

- **[aria-patterns.md](references/aria-patterns.md)**: Complete ARIA implementation for tabs, dialogs, tooltips, comboboxes, and disclosure widgets.
- **[testing-a11y.md](references/testing-a11y.md)**: Automated and manual testing tools, screen reader testing scripts, and Lighthouse accessibility audit guide.
