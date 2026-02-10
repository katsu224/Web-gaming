---
name: skill-logic-handler
description: Add interactivity and validation to Astro landing pages prioritizing 0KB JS where possible. Use when implementing navbar behavior (mobile menu, scroll-spy, smooth scroll), form validation (Zod schemas, FormData API), user feedback states (loading, success, error with aria-live), and event optimization (delegation, debounce, IntersectionObserver). Triggers on "add interactivity", "make buttons work", "add form validation", "implement smooth scroll", "make the navbar functional", "add click handlers".
---

# Skill Logic Handler — Interactividad para Landing Pages

**Misión**: Dotar de interactividad y validación a la landing page priorizando el rendimiento (0KB JS framework donde sea posible).

## Decision Tree: Hydration Strategy

Antes de escribir cualquier JS, evaluar con este árbol:

```
¿El componente necesita JavaScript?
│
├─ NO → HTML/CSS puro (hover, :target, details/summary, scroll-snap)
│       ★ PREFERIR SIEMPRE ESTA OPCIÓN
│
└─ SÍ → ¿La lógica maneja estado complejo?
         │
         ├─ NO → Vanilla JS en <script> de Astro
         │       Ejemplos: toggle menu, smooth scroll, scroll-spy,
         │       accordion, tabs, copy-to-clipboard, dark mode toggle
         │       ★ 0KB framework overhead
         │
         └─ SÍ → ¿Necesita reactividad con múltiples estados interdependientes?
                  │
                  ├─ NO → Vanilla JS con data attributes + event delegation
                  │       Ejemplos: filtros simples, sort, search local
                  │
                  └─ SÍ → Island (client:visible / client:idle)
                          Usar Preact (3KB) sobre React (40KB+)
                          Ejemplos: carrito, chat, filtros complejos,
                          formularios multi-step, real-time data
```

### Regla de Oro

```
El 90% de la interactividad de una landing page se resuelve con
Vanilla JS en <script> tags de Astro. Solo usar un framework
cuando el estado del componente es genuinamente complejo.
```

---

## 1. Navbar & Navigation Logic

### Funcionalidades Esenciales

Toda navbar funcional necesita estos comportamientos:

| Funcionalidad                | Prioridad | Implementación                           |
| ---------------------------- | --------- | ---------------------------------------- |
| Mobile menu toggle           | Crítica   | Vanilla `<script>`                       |
| Cerrar menu al click fuera   | Crítica   | Event delegation en `document`           |
| Cerrar menu al click en link | Crítica   | Event delegation en menu                 |
| Smooth scroll a secciones    | Crítica   | `scrollIntoView({ behavior: 'smooth' })` |
| Active link (scroll-spy)     | Alta      | `IntersectionObserver`                   |
| Hide on scroll down          | Media     | Scroll delta tracking                    |
| Background opacity on scroll | Media     | Scroll listener con throttle             |

### Implementación Completa

```html
<script>
  // ═══ NAVBAR LOGIC ═══
  // All-in-one: mobile menu, smooth scroll, scroll-spy, hide-on-scroll

  document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector("header");
    const btn = document.getElementById("mobile-menu-btn");
    const menu = document.getElementById("mobile-menu");
    const navLinks = document.querySelectorAll('a[href^="#"]');

    // ── Mobile Menu Toggle ──
    function toggleMenu(open) {
      const isOpen = open ?? menu?.classList.contains("hidden");
      btn?.setAttribute("aria-expanded", String(isOpen));
      menu?.classList.toggle("hidden", !isOpen);

      // Trap scroll when menu is open
      document.body.style.overflow = isOpen ? "hidden" : "";
    }

    btn?.addEventListener("click", () => toggleMenu());

    // Close on click outside
    document.addEventListener("click", (e) => {
      if (!nav?.contains(e.target) && !menu?.classList.contains("hidden")) {
        toggleMenu(false);
      }
    });

    // Close on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu?.classList.contains("hidden")) {
        toggleMenu(false);
        btn?.focus();
      }
    });

    // ── Smooth Scroll ──
    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          toggleMenu(false); // Close mobile menu
          history.pushState(null, "", href);
        }
      });
    });

    // ── Scroll Spy (active link) ──
    const sections = document.querySelectorAll("section[id]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              const isActive = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("text-white", isActive);
              link.classList.toggle("text-gray-400", !isActive);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    sections.forEach((section) => observer.observe(section));

    // ── Hide Navbar on Scroll Down ──
    let lastScroll = 0;
    let ticking = false;

    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScroll = window.scrollY;
          if (currentScroll > 100) {
            nav?.classList.toggle(
              "translate-y-[-100%]",
              currentScroll > lastScroll,
            );
            nav?.classList.toggle("translate-y-0", currentScroll <= lastScroll);
          }
          lastScroll = currentScroll;
          ticking = false;
        });
        ticking = true;
      }
    });
  });
</script>
```

### CSS Requerido para Navbar

```css
/* Añadir a la tag <header> en el component */
header {
  transition:
    transform 0.3s ease,
    background-color 0.3s ease;
}
```

---

## 2. Form Management

### Estrategia: API Nativa + Zod

Para landing pages, usar `FormData` nativa + Zod para validación. NO necesitas React Hook Form a menos que tengas un formulario multi-step.

### Newsletter Signup Pattern

```html
<form id="newsletter-form" novalidate>
  <div class="flex gap-2">
    <input
      type="email"
      name="email"
      placeholder="Enter your email"
      required
      autocomplete="email"
      aria-describedby="email-error"
      class="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-accent-cyan focus:outline-none transition-colors"
    />
    <button
      type="submit"
      class="btn-primary px-6 py-3 flex items-center gap-2"
      data-loading-text="Sending..."
    >
      <span class="btn-text">Subscribe</span>
      <span class="btn-spinner hidden" aria-hidden="true">
        <!-- SVG spinner -->
      </span>
    </button>
  </div>
  <p id="email-error" class="text-red-400 text-sm mt-2 hidden" role="alert"></p>
  <p
    id="email-success"
    class="text-green-400 text-sm mt-2 hidden"
    role="status"
  ></p>
</form>

<script>
  const form = document.getElementById("newsletter-form");

  // Simple email validation (no Zod needed for single field)
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const email = formData.get("email")?.toString().trim();
    const errorEl = document.getElementById("email-error");
    const successEl = document.getElementById("email-success");
    const submitBtn = form.querySelector('button[type="submit"]');

    // Reset states
    errorEl?.classList.add("hidden");
    successEl?.classList.add("hidden");

    // Validate
    if (!email || !validateEmail(email)) {
      errorEl.textContent = "Please enter a valid email address";
      errorEl?.classList.remove("hidden");
      return;
    }

    // Loading state
    submitBtn?.setAttribute("disabled", "");
    submitBtn?.querySelector(".btn-text")?.classList.add("hidden");
    submitBtn?.querySelector(".btn-spinner")?.classList.remove("hidden");

    try {
      // Replace with your API endpoint
      // await fetch('/api/subscribe', { method: 'POST', body: formData });

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Success
      successEl.textContent = "✓ Successfully subscribed!";
      successEl?.classList.remove("hidden");
      form.reset();
    } catch (error) {
      errorEl.textContent = "Something went wrong. Please try again.";
      errorEl?.classList.remove("hidden");
    } finally {
      submitBtn?.removeAttribute("disabled");
      submitBtn?.querySelector(".btn-text")?.classList.remove("hidden");
      submitBtn?.querySelector(".btn-spinner")?.classList.add("hidden");
    }
  });
</script>
```

### Contact Form con Zod (cuando hay múltiples campos)

```javascript
// Solo importar Zod si hay formularios complejos
// npm install zod (3KB gzipped)
import { z } from "zod";

const ContactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  subject: z.enum(["general", "support", "partnership"]),
});

// Validation helper
function validateForm(formData) {
  const data = Object.fromEntries(formData.entries());
  const result = ContactSchema.safeParse(data);

  if (!result.success) {
    const errors = {};
    result.error.issues.forEach((issue) => {
      errors[issue.path[0]] = issue.message;
    });
    return { ok: false, errors };
  }

  return { ok: true, data: result.data };
}
```

---

## 3. Feedback de Usuario & Accesibilidad

### Principio: Toda acción necesita feedback visible + audible

```
Click en botón     → Estado visual (loading → success/error)
Envío de formulario → Loading spinner + disable + aria-live announce
Error de validación → Borde rojo + mensaje + focus al primer error
Acción exitosa     → Toast/inline message + aria-live="polite"
```

### Aria-Live Region Pattern

```html
<!-- Región invisible que anuncia cambios a screen readers -->
<div
  id="live-region"
  aria-live="polite"
  aria-atomic="true"
  class="sr-only"
></div>

<script>
  function announce(message) {
    const region = document.getElementById("live-region");
    if (region) {
      region.textContent = "";
      // Small delay forces re-announcement
      requestAnimationFrame(() => {
        region.textContent = message;
      });
    }
  }

  // Usage:
  announce("Form submitted successfully");
  announce("Error: Please enter a valid email");
</script>
```

### Button States Pattern

```html
<button
  type="button"
  class="btn-primary relative"
  data-action="buy"
  data-product-id="123"
>
  <span class="btn-content">Buy Now</span>
  <span
    class="btn-loading hidden absolute inset-0 flex items-center justify-center"
  >
    <svg class="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
      <circle
        class="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="4"
      />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  </span>
  <span
    class="btn-success hidden absolute inset-0 flex items-center justify-center"
  >
    ✓ Added!
  </span>
</button>

<script>
  function setButtonState(btn, state) {
    const content = btn.querySelector(".btn-content");
    const loading = btn.querySelector(".btn-loading");
    const success = btn.querySelector(".btn-success");

    content?.classList.toggle("invisible", state !== "idle");
    loading?.classList.toggle("hidden", state !== "loading");
    success?.classList.toggle("hidden", state !== "success");
    btn.disabled = state === "loading";

    if (state === "success") {
      announce("Item added to cart");
      setTimeout(() => setButtonState(btn, "idle"), 2000);
    }
  }
</script>
```

### Toast Notification Pattern

```html
<div
  id="toast-container"
  class="fixed bottom-6 right-6 z-50 flex flex-col gap-3"
  aria-live="polite"
></div>

<script>
  function showToast(message, type = "info", duration = 4000) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");

    const colors = {
      success: "bg-green-500/90 border-green-400/30",
      error: "bg-red-500/90 border-red-400/30",
      info: "bg-primary-500/90 border-primary-400/30",
    };

    toast.className = `${colors[type]} text-white text-sm px-5 py-3 rounded-xl border backdrop-blur-sm shadow-lg animate-slide-up`;
    toast.textContent = message;
    toast.setAttribute("role", "status");

    container?.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // Usage:
  // showToast('Game added to wishlist!', 'success');
  // showToast('Failed to connect', 'error');
</script>
```

---

## 4. Optimización de Eventos

### Event Delegation con `data-action`

En lugar de muchos `addEventListener`, usar un solo listener delegado:

```html
<!-- Mark interactive elements with data-action -->
<button type="button" data-action="buy" data-id="game-1">Buy Now</button>
<button type="button" data-action="wishlist" data-id="game-2">
  ♡ Wishlist
</button>
<button type="button" data-action="share" data-id="game-3">Share</button>

<script>
  // Single listener handles ALL actions
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-action]");
    if (!trigger) return;

    const action = trigger.dataset.action;
    const id = trigger.dataset.id;

    const actions = {
      buy: () => handleBuy(id, trigger),
      wishlist: () => handleWishlist(id, trigger),
      share: () => handleShare(id, trigger),
    };

    actions[action]?.();
  });

  function handleBuy(id, btn) {
    setButtonState(btn, "loading");
    // ... logic
    setTimeout(() => setButtonState(btn, "success"), 1000);
  }

  function handleWishlist(id, btn) {
    btn.textContent =
      btn.textContent === "♡ Wishlist" ? "♥ Wishlisted" : "♡ Wishlist";
    showToast("Updated wishlist", "success");
  }

  function handleShare(id, btn) {
    navigator.share?.({ url: window.location.href }).catch(() => {
      navigator.clipboard.writeText(window.location.href);
      showToast("Link copied!", "info");
    });
  }
</script>
```

### Button Type Rules

```
OBLIGATORIO en todo <button>:

type="button" → Botones de acción (toggle, modal, delete)
               NO submiten un formulario

type="submit" → Solo dentro de <form>
               Triggerea el evento 'submit' del form

NUNCA → <button> sin type (default es "submit", causa bugs)
```

### Scroll/Resize Listener Cleanup

```javascript
// Usar AbortController para cleanup automático
const controller = new AbortController();

window.addEventListener("scroll", handleScroll, { signal: controller.signal });
window.addEventListener("resize", handleResize, { signal: controller.signal });

// Cleanup (e.g., on component unmount or page leave)
// controller.abort();

// Throttle helper para scroll/resize
function throttle(fn, ms = 100) {
  let timer = null;
  return (...args) => {
    if (timer) return;
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, ms);
  };
}

const handleScroll = throttle(() => {
  // ... expensive operation
}, 100);
```

### IntersectionObserver para Animaciones

```javascript
// Animate elements when they enter viewport
const animateObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate-slide-up");
        entry.target.style.opacity = "1";
        animateObserver.unobserve(entry.target); // One-time
      }
    });
  },
  { threshold: 0.1 },
);

document.querySelectorAll("[data-animate]").forEach((el) => {
  el.style.opacity = "0";
  animateObserver.observe(el);
});
```

```html
<!-- Usage: add data-animate to any element -->
<div data-animate class="glass-card">...</div>
<div data-animate class="glass-card">...</div>
```

---

## Resources

- **[navbar-interactivity.md](references/navbar-interactivity.md)**: Recetas completas para mobile menu, smooth scroll, scroll-spy, hide-on-scroll, y background opacity change.
- **[form-management.md](references/form-management.md)**: Patrones de formularios con FormData API, Zod schemas, newsletter signup, y contact form con validación campo por campo.
- **[feedback-accessibility.md](references/feedback-accessibility.md)**: Button states, toast notifications, aria-live regions, focus management, skip-to-content y screen reader patterns.
- **[event-optimization.md](references/event-optimization.md)**: Event delegation con data-action, debounce/throttle, IntersectionObserver, AbortController cleanup, y button type rules.
