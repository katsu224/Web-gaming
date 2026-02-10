# Stack Integrations — Catálogo de Integraciones

## Matriz de Decisión por Objetivo

| Objetivo          | Must-Have                      | Nice-to-Have             | Avoid          |
| ----------------- | ------------------------------ | ------------------------ | -------------- |
| **Venta directa** | Stripe, Analytics              | Email marketing, Reviews | Auth complejo  |
| **Lead capture**  | Email service, Form validation | Analytics, CRM           | Payments       |
| **Información**   | Sitemap, SEO, Analytics        | Newsletter               | Payments, Auth |
| **Download**      | Analytics, CDN                 | Email follow-up          | Payments       |
| **SaaS**          | Auth, Analytics, Email         | Payments, CMS            | —              |

---

## 💳 Pagos — Stripe

### Cuándo usarlo

- `manifest.business.objective === "sale"`
- Productos digitales, suscripciones, o compras directas

### Setup

```bash
npm install @stripe/stripe-js
```

```env
# .env
STRIPE_PUBLIC_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
```

```javascript
// src/utils/stripe.ts
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(import.meta.env.STRIPE_PUBLIC_KEY);

export async function redirectToCheckout(priceId) {
  const stripe = await stripePromise;
  const { error } = await stripe.redirectToCheckout({
    lineItems: [{ price: priceId, quantity: 1 }],
    mode: "payment",
    successUrl: `${window.location.origin}/success`,
    cancelUrl: `${window.location.origin}/cancel`,
  });
  if (error) console.error(error);
}
```

### Astro Config

```javascript
// No Astro integration needed — Stripe is client-side only
// Just ensure .env variables are available
```

---

## 📧 Email — Resend

### Cuándo usarlo

- Newsletter signup, transactional emails, lead notifications
- Alternativa moderna a Mailchimp (mejor DX, API-first)

### Setup

```bash
npm install resend
```

```env
# .env
RESEND_API_KEY=re_xxx
```

```typescript
// src/utils/email.ts (server-side only — SSR or API route)
import { Resend } from "resend";

const resend = new Resend(import.meta.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string) {
  await resend.emails.send({
    from: "onboarding@yourdomain.com",
    to: email,
    subject: "Welcome!",
    html: "<h1>Welcome to our platform!</h1>",
  });
}
```

### API Route (Astro SSR)

```typescript
// src/pages/api/subscribe.ts
export const prerender = false; // SSR for this route

export async function POST({ request }) {
  const { email } = await request.json();
  // Validate + send email
  // await sendWelcomeEmail(email);
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
}
```

---

## 📧 Email — Mailchimp

### Cuándo usarlo

- El cliente ya tiene Mailchimp y quiere mantenerlo
- Necesita segmentación avanzada y automaciones pre-built

### Setup

```env
# .env
MAILCHIMP_API_KEY=xxx-us21
MAILCHIMP_AUDIENCE_ID=xxx
MAILCHIMP_SERVER=us21
```

```typescript
// src/utils/mailchimp.ts
export async function addSubscriber(email: string) {
  const url = `https://${import.meta.env.MAILCHIMP_SERVER}.api.mailchimp.com/3.0/lists/${import.meta.env.MAILCHIMP_AUDIENCE_ID}/members`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `apikey ${import.meta.env.MAILCHIMP_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email_address: email,
      status: "subscribed",
    }),
  });

  return response.ok;
}
```

---

## 📊 Analytics — Plausible (Privacy-First)

### Cuándo usarlo

- Recomendado por default para landing pages
- No requiere cookie banner (GDPR compliant)
- Alternativa ligera a Google Analytics

### Setup

```html
<!-- En MainLayout.astro <head> -->
<script
  defer
  data-domain="yourdomain.com"
  src="https://plausible.io/js/script.js"
></script>
```

### Custom Events

```javascript
// Track CTA clicks, form submissions, etc.
window.plausible?.("Signup", { props: { source: "hero_cta" } });
window.plausible?.("Purchase", { props: { product: "game-xyz" } });
```

---

## 📊 Analytics — Google Analytics 4

### Cuándo usarlo

- El cliente ya usa Google Analytics
- Necesita datos detallados de audiencia y e-commerce

### Setup

```html
<!-- En MainLayout.astro <head> -->
<script
  async
  src="https://www.googletagmanager.com/gtag/js?id=G-XXXXX"
></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", "G-XXXXX");
</script>
```

---

## 🔐 Auth — Clerk

### Cuándo usarlo

- `manifest.business.objective` requiere user accounts
- Drop-in UI components, funciona bien con Astro

### Setup

```bash
npm install @clerk/astro
```

```javascript
// astro.config.mjs
import clerk from "@clerk/astro";

export default defineConfig({
  integrations: [clerk()],
});
```

```env
# .env
PUBLIC_CLERK_PUBLISHABLE_KEY=pk_xxx
CLERK_SECRET_KEY=sk_xxx
```

---

## 🗄️ CMS — Astro Content Collections (Built-in)

### Cuándo usarlo

- Blog, documentación, o contenido que cambia frecuentemente
- No requiere paquete externo — viene con Astro

### Setup

```typescript
// src/content/config.ts
import { defineCollection, z } from "astro:content";

const blog = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    date: z.date(),
    description: z.string(),
    image: z.string().optional(),
  }),
});

export const collections = { blog };
```

---

## 🗺️ SEO — Sitemap

### Siempre incluir

```bash
npx astro add sitemap
```

```javascript
// astro.config.mjs
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://yourdomain.com",
  integrations: [sitemap()],
});
```

---

## Checklist de Integración

```
Antes de scaffoldear el proyecto, confirmar:

□ ¿El manifest define integraciones necesarias?
□ ¿Se incluyeron las API keys en .env.example?
□ ¿Las integraciones que necesitan SSR tienen prerender = false?
□ ¿Se configuró el astro.config.mjs con las integraciones?
□ ¿Se documentaron las dependencias en el README?
```
