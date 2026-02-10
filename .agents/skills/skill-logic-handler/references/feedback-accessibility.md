# Feedback & Accessibility — Patrones

## Principio

Toda acción del usuario debe tener:

1. **Feedback visual** — El usuario VE que algo pasó
2. **Feedback audible** — El screen reader ANUNCIA que algo pasó
3. **Estado claro** — loading, success, error siempre distinguibles

---

## Button States System

```html
<button
  type="button"
  class="btn-primary relative overflow-hidden min-w-[120px]"
  data-action="buy"
>
  <span data-state="idle">Buy Now</span>
  <span
    data-state="loading"
    class="hidden absolute inset-0 flex items-center justify-center"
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
    data-state="success"
    class="hidden absolute inset-0 flex items-center justify-center text-green-300"
    >✓ Added!</span
  >
  <span
    data-state="error"
    class="hidden absolute inset-0 flex items-center justify-center text-red-300"
    >✗ Failed</span
  >
</button>

<script>
  function setButtonState(btn, state, autoResetMs = 0) {
    if (!btn) return;
    btn.querySelectorAll("[data-state]").forEach((el) => {
      el.classList.toggle("hidden", el.dataset.state !== state);
    });
    btn.disabled = state === "loading";
    btn.setAttribute("aria-busy", String(state === "loading"));
    if (state === "success") announce("Action completed successfully");
    if (state === "error") announce("Action failed. Please try again.");
    if (autoResetMs > 0 && state !== "loading") {
      setTimeout(() => setButtonState(btn, "idle"), autoResetMs);
    }
  }
</script>
```

---

## Aria-Live Regions

```html
<!-- Add to layout — invisible but readable by screen readers -->
<div
  id="live-region"
  aria-live="polite"
  aria-atomic="true"
  class="sr-only"
></div>
<div
  id="live-region-urgent"
  aria-live="assertive"
  aria-atomic="true"
  class="sr-only"
></div>

<script>
  function announce(message, urgent = false) {
    const region = document.getElementById(
      urgent ? "live-region-urgent" : "live-region",
    );
    if (!region) return;
    region.textContent = "";
    requestAnimationFrame(() => {
      region.textContent = message;
    });
  }
</script>
```

| Scenario           | aria-live   | Urgency |
| ------------------ | ----------- | ------- |
| Form submitted     | `polite`    | Normal  |
| Item added to cart | `polite`    | Normal  |
| Validation error   | `assertive` | Urgent  |
| Network error      | `assertive` | Urgent  |

---

## Toast Notification System

```html
<div
  id="toast-container"
  class="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none"
  aria-live="polite"
></div>

<script>
  function showToast(message, type = "info", duration = 4000) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    const styles = {
      success: "bg-green-500/90 border-green-400/20",
      error: "bg-red-500/90 border-red-400/20",
      info: "bg-dark-700/95 border-primary-500/20",
      warning: "bg-amber-500/90 border-amber-400/20",
    };
    const icons = { success: "✓", error: "✗", info: "ℹ", warning: "⚠" };
    toast.className = `${styles[type]} text-white pointer-events-auto px-5 py-3 rounded-xl border backdrop-blur-sm shadow-lg text-sm font-medium flex items-center gap-2.5 transform translate-y-4 opacity-0 transition-all duration-300`;
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.style.transform = "translateY(0)";
      toast.style.opacity = "1";
    });
    setTimeout(() => {
      toast.style.transform = "translateY(10px)";
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
  window.showToast = showToast;
</script>
```

---

## Focus Management

### Skip-to-Content Link

```html
<a
  href="#main-content"
  class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-accent-cyan focus:text-dark-900 focus:rounded-lg focus:font-bold focus:text-sm"
>
  Skip to main content
</a>
<main id="main-content"><!-- content --></main>
```

### Focus Trap for Modals

```javascript
function trapFocus(container) {
  const focusable = container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const prev = document.activeElement;
  first?.focus();

  function handle(e) {
    if (e.key !== "Tab") return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  }
  container.addEventListener("keydown", handle);
  return () => {
    container.removeEventListener("keydown", handle);
    prev?.focus();
  };
}
```
