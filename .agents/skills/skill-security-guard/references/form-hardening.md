# Form Hardening

## Defense Layers

```
Layer 1: Client-Side (UX, not security)
  └── React Hook Form + Zod resolver
  └── Prevents user errors, not attacks

Layer 2: Honeypot (Spam Bots)
  └── Hidden field that bots auto-fill
  └── Stops ~90% of basic bots

Layer 3: Rate Limiting (Abuse Prevention)
  └── Max N requests per IP per minute
  └── Stops brute-force and flooding

Layer 4: Server-Side Validation (Real Security)
  └── Zod parse on server
  └── Sanitize all inputs
  └── This is the REAL security layer

Layer 5: CSRF Token (Cross-Site Forgery)
  └── Token must match server-side session
  └── Prevents form submission from other sites
```

## Honeypot Implementation

```html
<!-- Hidden from humans, visible to bots -->
<div
  style="position: absolute; left: -9999px; top: -9999px;"
  aria-hidden="true"
>
  <label for="website">Leave empty</label>
  <input
    type="text"
    id="website"
    name="website"
    tabindex="-1"
    autocomplete="off"
  />
</div>
```

```typescript
// Server-side: if honeypot has value, it's a bot
if (body.website && body.website.length > 0) {
  // Silently accept — don't tell bots they were caught
  return new Response(JSON.stringify({ success: true }), { status: 200 });
}
```

## Rate Limiting Strategies

### In-Memory (Simple, Single Instance)

```typescript
const limits = new Map<string, { count: number; windowStart: number }>();

function checkRateLimit(ip: string, max = 5, windowMs = 60_000): boolean {
  const now = Date.now();
  const record = limits.get(ip);

  if (!record || now - record.windowStart > windowMs) {
    limits.set(ip, { count: 1, windowStart: now });
    return true; // allowed
  }

  if (record.count >= max) return false; // blocked

  record.count++;
  return true; // allowed
}
```

### Response When Limited

```typescript
if (!checkRateLimit(clientAddress)) {
  return new Response(
    JSON.stringify({ error: "Too many requests. Please wait a moment." }),
    {
      status: 429,
      headers: {
        "Retry-After": "60",
        "Content-Type": "application/json",
      },
    },
  );
}
```

## CSRF Protection Patterns

### Token Generation

```typescript
// Client generates token, sends with request
const csrfToken = crypto.randomUUID();

// Include in form data AND header
fetch("/api/contact", {
  method: "POST",
  headers: {
    "X-CSRF-Token": csrfToken,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ ...formData, _csrf: csrfToken }),
});
```

### SameSite Cookie (Simpler Alternative)

For static Astro sites without server sessions, use SameSite cookies:

```typescript
// In API route response, set SameSite cookie
return new Response(JSON.stringify({ success: true }), {
  status: 200,
  headers: {
    "Set-Cookie": "session=abc; SameSite=Strict; Secure; HttpOnly",
  },
});
```

`SameSite=Strict` prevents the cookie from being sent on cross-origin requests, providing CSRF protection.

## Input Sanitization Patterns

### String Sanitization

```typescript
function sanitizeString(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") // Remove scripts
    .replace(/<[^>]*>/g, "") // Remove all HTML tags
    .replace(/javascript:/gi, "") // Remove JS protocol
    .replace(/on\w+\s*=/gi, "") // Remove event handlers
    .trim()
    .slice(0, 5000); // Max length cap
}
```

### Email Sanitization

```typescript
function sanitizeEmail(email: string): string {
  return email
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9@._+-]/g, "") // Only valid email chars
    .slice(0, 254); // Max email length per RFC
}
```

### Zod Transform Pipeline

```typescript
const secureString = z
  .string()
  .max(500)
  .transform((val) => val.trim())
  .transform((val) => val.replace(/<[^>]*>/g, ""))
  .transform((val) =>
    val.replace(
      /[<>"']/g,
      (char) =>
        ({
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#x27;",
        })[char] || char,
    ),
  );
```

## Bot Detection Techniques

| Technique               | Effectiveness | Complexity |
| ----------------------- | ------------- | ---------- |
| Honeypot field          | ★★★★☆         | Low        |
| Time-based (< 2s = bot) | ★★★☆☆         | Low        |
| Rate limiting           | ★★★★☆         | Medium     |
| JavaScript challenge    | ★★★★☆         | Medium     |
| reCAPTCHA / Turnstile   | ★★★★★         | Medium     |

### Time-Based Detection

```typescript
// Client: record when form was rendered
const formLoadTime = Date.now();

// On submit: include the elapsed time
const submitData = {
  ...formData,
  _elapsed: Date.now() - formLoadTime,
};

// Server: reject if submitted too fast (< 2 seconds)
if (body._elapsed && body._elapsed < 2000) {
  // Likely a bot
  return new Response(JSON.stringify({ success: true }), { status: 200 });
}
```
