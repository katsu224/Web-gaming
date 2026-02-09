---
name: skill-security-guard
description: Harden Astro sites with security headers, Content Security Policy, XSS/CSRF protection, and form sanitization. Use when configuring deployment security headers (Vercel/Netlify), generating CSP policies, implementing secure forms with React Hook Form + Zod, sanitizing user input, or auditing the site for common vulnerabilities. Triggers on requests like "add security headers", "configure CSP", "secure the contact form", "add CSRF protection", "harden the deployment", "audit security".
---

# Skill Security Guard (Ciberseguridad)

Harden the site and deployment headers. Defense in depth — every layer protected.

## Core Principles

1. **CSP**: Strict Content Security Policy allowing only trusted domains.
2. **Input Sanitization**: Every form input validated with Zod and sanitized before processing.
3. **Security Headers**: Full header suite on every response (X-Frame-Options, X-Content-Type-Options, Referrer-Policy).

## 1. Content Security Policy (CSP)

### Strict CSP for Landing Pages

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-{RANDOM}';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https://images.unsplash.com https://cdn.example.com;
  font-src 'self';
  connect-src 'self' https://api.example.com;
  frame-src 'none';
  object-src 'none';
  base-uri 'self';
  form-action 'self' https://formspree.io;
  upgrade-insecure-requests;
```

### CSP Directive Reference

| Directive                   | Purpose                         | Recommended Value                                |
| --------------------------- | ------------------------------- | ------------------------------------------------ |
| `default-src`               | Fallback for all resource types | `'self'`                                         |
| `script-src`                | JavaScript sources              | `'self' 'nonce-{RANDOM}'`                        |
| `style-src`                 | CSS sources                     | `'self' 'unsafe-inline'` (Tailwind needs inline) |
| `img-src`                   | Image sources                   | `'self' data:` + your CDN domains                |
| `font-src`                  | Font sources                    | `'self'` (Fontsource serves locally)             |
| `connect-src`               | Fetch/XHR/WebSocket targets     | `'self'` + your API domains                      |
| `frame-src`                 | iframe sources                  | `'none'` (unless embedding YouTube/Maps)         |
| `object-src`                | Plugin content (Flash, etc.)    | `'none'` always                                  |
| `base-uri`                  | Restrict `<base>` tag           | `'self'`                                         |
| `form-action`               | Form submission targets         | `'self'` + form service domain                   |
| `upgrade-insecure-requests` | Force HTTPS                     | Always include                                   |

### Common CSP Additions

```
# If using Google Analytics:
script-src 'self' https://www.googletagmanager.com https://www.google-analytics.com;
connect-src 'self' https://www.google-analytics.com;
img-src 'self' https://www.google-analytics.com;

# If embedding YouTube:
frame-src https://www.youtube.com https://www.youtube-nocookie.com;

# If using Google Maps:
frame-src https://www.google.com;
script-src 'self' https://maps.googleapis.com;

# If using Stripe:
script-src 'self' https://js.stripe.com;
frame-src https://js.stripe.com;
```

### Nonce-based Script Loading (SSR)

For SSR pages, use nonces instead of `'unsafe-inline'`:

```astro
---
// Generate nonce per request
const nonce = crypto.randomUUID().replace(/-/g, '');
Astro.response.headers.set(
  'Content-Security-Policy',
  `script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline';`
);
---
<script nonce={nonce}>
  // This script is allowed by the nonce
</script>
```

## 2. XSS & CSRF Protection

### Form Sanitization with Zod

```typescript
// src/schemas/contact.ts
import { z } from "zod";

// Sanitize function: strip HTML tags and dangerous characters
function sanitize(input: string): string {
  return input
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/[<>"'&]/g, (char) => {
      // Encode special chars
      const entities: Record<string, string> = {
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#x27;",
        "&": "&amp;",
      };
      return entities[char] || char;
    })
    .trim();
}

export const contactFormSchema = z.object({
  name: z
    .string()
    .min(2, "Name too short")
    .max(100, "Name too long")
    .transform(sanitize),

  email: z
    .string()
    .email("Invalid email format")
    .max(254, "Email too long")
    .toLowerCase(),

  message: z
    .string()
    .min(10, "Message too short")
    .max(2000, "Message too long")
    .transform(sanitize),

  // Honeypot field: must be empty (bots fill it)
  website: z.string().max(0, "Bot detected").optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
```

### Secure Form with React Hook Form + Zod

```tsx
// src/components/interactive/ContactForm.tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, type ContactFormData } from "@schemas/contact";
import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [csrfToken] = useState(() => crypto.randomUUID());

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
  });

  async function onSubmit(data: ContactFormData) {
    setStatus("loading");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({ ...data, _csrf: csrfToken }),
      });

      if (!response.ok) throw new Error("Failed to send");

      setStatus("success");
      reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* Honeypot (hidden from real users, bots fill it) */}
      <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
        <input {...register("website")} tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor="name">Name</label>
        <input {...register("name")} id="name" />
        {errors.name && <p role="alert">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input {...register("email")} id="email" type="email" />
        {errors.email && <p role="alert">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="message">Message</label>
        <textarea {...register("message")} id="message" rows={5} />
        {errors.message && <p role="alert">{errors.message.message}</p>}
      </div>

      <button type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending..." : "Send Message"}
      </button>

      {status === "success" && (
        <p data-testid="success-message" role="status">
          Message sent successfully!
        </p>
      )}
      {status === "error" && (
        <p role="alert">Something went wrong. Please try again.</p>
      )}
    </form>
  );
}
```

### Server-Side Validation (API Route)

```typescript
// src/pages/api/contact.ts
import type { APIRoute } from "astro";
import { contactFormSchema } from "@schemas/contact";

// Rate limiting (simple in-memory)
const rateLimits = new Map<string, { count: number; resetAt: number }>();
const MAX_REQUESTS = 5;
const WINDOW_MS = 60_000; // 1 minute

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimits.get(ip);

  if (!record || now > record.resetAt) {
    rateLimits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  record.count++;
  return record.count > MAX_REQUESTS;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // Rate limit check
  if (isRateLimited(clientAddress)) {
    return new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: { "Retry-After": "60" },
    });
  }

  // Parse and validate
  const body = await request.json();
  const result = contactFormSchema.safeParse(body);

  if (!result.success) {
    return new Response(
      JSON.stringify({
        error: "Validation failed",
        issues: result.error.flatten(),
      }),
      { status: 400 },
    );
  }

  // Honeypot check
  if (body.website) {
    // Silently accept (don't alert bots)
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  }

  // Process form (send email, store in DB, etc.)
  // ... your logic here

  return new Response(JSON.stringify({ success: true }), { status: 200 });
};
```

## 3. Security Headers

### Vercel Configuration

```json
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=(), interest-cohort=()"
        },
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains; preload"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; frame-src 'none'; object-src 'none'; upgrade-insecure-requests"
        }
      ]
    }
  ]
}
```

### Netlify Configuration

```toml
# netlify.toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=(), interest-cohort=()"
    Strict-Transport-Security = "max-age=31536000; includeSubDomains; preload"
    Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; frame-src 'none'; object-src 'none'; upgrade-insecure-requests"
```

### Security Header Reference

| Header                      | Value                                 | Purpose                          |
| --------------------------- | ------------------------------------- | -------------------------------- |
| `X-Frame-Options`           | `DENY`                                | Prevent clickjacking via iframes |
| `X-Content-Type-Options`    | `nosniff`                             | Prevent MIME sniffing attacks    |
| `X-XSS-Protection`          | `1; mode=block`                       | Legacy XSS filter (still useful) |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`     | Control referrer leakage         |
| `Permissions-Policy`        | `camera=(), microphone=()...`         | Disable unused browser APIs      |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Force HTTPS for 1 year           |
| `Content-Security-Policy`   | (see above)                           | Control resource loading         |

## 4. Security Audit Checklist

```
Headers:
  [ ] X-Frame-Options: DENY
  [ ] X-Content-Type-Options: nosniff
  [ ] Referrer-Policy set
  [ ] Strict-Transport-Security set
  [ ] Content-Security-Policy configured
  [ ] Permissions-Policy disables unused APIs

Forms:
  [ ] All inputs validated server-side with Zod
  [ ] All inputs sanitized (HTML tags stripped)
  [ ] Honeypot field for spam prevention
  [ ] Rate limiting on form endpoints
  [ ] CSRF token on form submissions
  [ ] Error messages don't leak implementation details

Content:
  [ ] No inline scripts without nonce
  [ ] No eval() or Function() usage
  [ ] External resources from trusted domains only
  [ ] Sensitive data not in client-side JS
  [ ] Environment variables not exposed to client (no PUBLIC_ prefix)

Deployment:
  [ ] HTTPS enforced
  [ ] HTTP redirects to HTTPS
  [ ] No directory listing enabled
  [ ] Source maps disabled in production
  [ ] .env files excluded from deployment
```

## Resources

- **[csp-recipes.md](references/csp-recipes.md)**: CSP configurations for common third-party services (Analytics, Maps, Stripe, YouTube) and troubleshooting.
- **[form-hardening.md](references/form-hardening.md)**: Advanced form protection patterns, rate limiting strategies, and bot detection techniques.
