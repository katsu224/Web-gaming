# Form Management — Patrones para Astro

## Principio: FormData API Nativa Primero

Para landing pages, usar la API `FormData` nativa. Solo importar Zod si hay validación compleja (3+ campos con reglas).

---

## Newsletter Signup (Inline)

Formulario mínimo de un solo campo en el footer o CTA banner:

```astro
---
// NewsletterForm.astro
---

<form id="newsletter-form" class="relative" novalidate>
  <div class="flex flex-col sm:flex-row gap-3">
    <div class="flex-1 relative">
      <input
        type="email"
        name="email"
        placeholder="Enter your email address"
        required
        autocomplete="email"
        aria-describedby="nl-feedback"
        class="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan/30 focus:outline-none transition-all"
      />
    </div>
    <button
      type="submit"
      class="btn-primary px-8 py-3.5 text-sm font-semibold whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span data-el="text">Subscribe</span>
      <span data-el="spinner" class="hidden">
        <svg class="animate-spin w-5 h-5 inline" viewBox="0 0 24 24" fill="none">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        Sending...
      </span>
      <span data-el="success" class="hidden">✓ Subscribed!</span>
    </button>
  </div>
  <p id="nl-feedback" class="text-sm mt-2 hidden" role="alert"></p>
</form>

<script>
  const form = document.getElementById('newsletter-form');
  const feedback = document.getElementById('nl-feedback');
  const btn = form?.querySelector('button[type="submit"]');

  function setBtnState(state) {
    if (!btn) return;
    btn.querySelectorAll('[data-el]').forEach(el => {
      el.classList.toggle('hidden', el.dataset.el !== state);
    });
    btn.disabled = state !== 'text';
  }

  function showFeedback(msg, type) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.className = `text-sm mt-2 ${type === 'error' ? 'text-red-400' : 'text-green-400'}`;
    feedback.classList.remove('hidden');
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback?.classList.add('hidden');

    const email = new FormData(form).get('email')?.toString().trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback('Please enter a valid email address', 'error');
      form.querySelector('input')?.focus();
      return;
    }

    setBtnState('spinner');

    try {
      // Replace with your endpoint:
      // await fetch('/api/subscribe', { method: 'POST', body: JSON.stringify({ email }), headers: { 'Content-Type': 'application/json' } });
      await new Promise(r => setTimeout(r, 1200)); // Simulated

      setBtnState('success');
      showFeedback('Welcome! Check your inbox for confirmation.', 'success');
      form.reset();

      setTimeout(() => setBtnState('text'), 3000);
    } catch {
      setBtnState('text');
      showFeedback('Something went wrong. Please try again.', 'error');
    }
  });
</script>
```

---

## Contact Form con Validación Campo por Campo

Para formularios con 3+ campos, validar cada campo individualmente:

```astro
---
// ContactForm.astro
const subjects = [
  { value: '', label: 'Select a subject' },
  { value: 'general', label: 'General Inquiry' },
  { value: 'support', label: 'Technical Support' },
  { value: 'partnership', label: 'Business Partnership' },
];
---

<form id="contact-form" class="space-y-5" novalidate>
  <!-- Name -->
  <div>
    <label for="contact-name" class="block text-sm font-medium text-white/80 mb-1.5">Name</label>
    <input
      type="text"
      id="contact-name"
      name="name"
      required
      minlength="2"
      autocomplete="name"
      aria-describedby="name-error"
      class="form-input"
    />
    <p id="name-error" class="field-error hidden" role="alert"></p>
  </div>

  <!-- Email -->
  <div>
    <label for="contact-email" class="block text-sm font-medium text-white/80 mb-1.5">Email</label>
    <input
      type="email"
      id="contact-email"
      name="email"
      required
      autocomplete="email"
      aria-describedby="email-error"
      class="form-input"
    />
    <p id="email-error" class="field-error hidden" role="alert"></p>
  </div>

  <!-- Subject -->
  <div>
    <label for="contact-subject" class="block text-sm font-medium text-white/80 mb-1.5">Subject</label>
    <select
      id="contact-subject"
      name="subject"
      required
      aria-describedby="subject-error"
      class="form-input"
    >
      {subjects.map(s => <option value={s.value}>{s.label}</option>)}
    </select>
    <p id="subject-error" class="field-error hidden" role="alert"></p>
  </div>

  <!-- Message -->
  <div>
    <label for="contact-message" class="block text-sm font-medium text-white/80 mb-1.5">Message</label>
    <textarea
      id="contact-message"
      name="message"
      required
      minlength="10"
      rows="4"
      aria-describedby="message-error"
      class="form-input resize-none"
    ></textarea>
    <p id="message-error" class="field-error hidden" role="alert"></p>
  </div>

  <button type="submit" class="btn-primary w-full py-3.5 text-sm">
    <span data-el="text">Send Message</span>
    <span data-el="spinner" class="hidden">Sending...</span>
  </button>
  <p id="form-status" class="text-sm text-center hidden" role="status"></p>
</form>

<style>
  .form-input {
    @apply w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm
           placeholder-gray-500 focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan/30
           focus:outline-none transition-all;
  }
  .form-input.invalid {
    @apply border-red-400/50 focus:border-red-400 focus:ring-red-400/30;
  }
  .field-error {
    @apply text-red-400 text-xs mt-1;
  }
</style>
```

### Validation Script

```html
<script>
  const form = document.getElementById("contact-form");

  const rules = {
    name: {
      required: true,
      minLength: 2,
      message: "Name must be at least 2 characters",
    },
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Please enter a valid email",
    },
    subject: { required: true, message: "Please select a subject" },
    message: {
      required: true,
      minLength: 10,
      message: "Message must be at least 10 characters",
    },
  };

  function validateField(name, value) {
    const rule = rules[name];
    if (!rule) return null;

    if (rule.required && !value.trim())
      return `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
    if (rule.minLength && value.length < rule.minLength) return rule.message;
    if (rule.pattern && !rule.pattern.test(value)) return rule.message;
    return null;
  }

  function showFieldError(name, message) {
    const errorEl = document.getElementById(`${name}-error`);
    const inputEl = form?.querySelector(`[name="${name}"]`);

    if (message) {
      errorEl.textContent = message;
      errorEl?.classList.remove("hidden");
      inputEl?.classList.add("invalid");
    } else {
      errorEl?.classList.add("hidden");
      inputEl?.classList.remove("invalid");
    }
  }

  // Validate on blur (real-time feedback)
  form?.querySelectorAll("input, select, textarea").forEach((field) => {
    field.addEventListener("blur", () => {
      const error = validateField(field.name, field.value);
      showFieldError(field.name, error);
    });
    // Clear error on input
    field.addEventListener("input", () => {
      showFieldError(field.name, null);
    });
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    let hasErrors = false;

    // Validate all fields
    for (const [name, value] of Object.entries(data)) {
      const error = validateField(name, value.toString());
      showFieldError(name, error);
      if (error) hasErrors = true;
    }

    if (hasErrors) {
      form.querySelector(".invalid")?.focus();
      return;
    }

    // Submit
    const btn = form.querySelector('button[type="submit"]');
    btn?.querySelectorAll("[data-el]").forEach((el) => {
      el.classList.toggle("hidden", el.dataset.el !== "spinner");
    });
    btn.disabled = true;

    try {
      // await fetch('/api/contact', { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } });
      await new Promise((r) => setTimeout(r, 1500));

      const status = document.getElementById("form-status");
      status.textContent =
        "✓ Message sent successfully! We'll get back to you soon.";
      status.className = "text-sm text-center text-green-400";
      status?.classList.remove("hidden");
      form.reset();
    } catch {
      const status = document.getElementById("form-status");
      status.textContent = "Failed to send. Please try again.";
      status.className = "text-sm text-center text-red-400";
      status?.classList.remove("hidden");
    } finally {
      btn?.querySelectorAll("[data-el]").forEach((el) => {
        el.classList.toggle("hidden", el.dataset.el !== "text");
      });
      btn.disabled = false;
    }
  });
</script>
```

---

## Zod Schema (Cuando se Necesita Validación Compleja)

Solo usar cuando los formularios tienen reglas interdependientes:

```javascript
// npm install zod
import { z } from "zod";

export const ContactSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.enum(["general", "support", "partnership"], {
    errorMap: () => ({ message: "Please select a valid subject" }),
  }),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long"),
});

export const NewsletterSchema = z.object({
  email: z.string().email("Invalid email"),
});

// Usage:
function validateWithZod(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return { ok: true, data: result.data, errors: null };

  const errors = {};
  result.error.issues.forEach((issue) => {
    const field = issue.path[0]?.toString();
    if (field) errors[field] = issue.message;
  });
  return { ok: false, data: null, errors };
}
```

---

## FormData API — Quick Reference

```javascript
// Get form data as object
const data = Object.fromEntries(new FormData(form).entries());
// { name: "John", email: "john@example.com", message: "Hello..." }

// Get a single field
const email = new FormData(form).get("email");

// Send as JSON
fetch("/api/contact", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

// Send as FormData (for file uploads)
fetch("/api/upload", {
  method: "POST",
  body: new FormData(form), // No Content-Type header needed
});
```
