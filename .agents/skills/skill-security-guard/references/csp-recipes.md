# CSP Recipes

## By Third-Party Service

### Google Analytics (GA4)

```
script-src 'self' https://www.googletagmanager.com https://www.google-analytics.com;
connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net;
img-src 'self' https://www.google-analytics.com https://www.googletagmanager.com;
```

### Google Tag Manager

```
script-src 'self' https://www.googletagmanager.com 'unsafe-inline';
img-src 'self' https://www.googletagmanager.com;
connect-src 'self' https://www.google-analytics.com;
```

> **Warning**: GTM injects arbitrary scripts. If you use GTM, you may need `'unsafe-inline'` in `script-src`, which weakens CSP significantly. Consider using GA4 directly instead.

### Google Maps Embed

```
frame-src https://www.google.com;
```

For interactive Maps API:

```
script-src 'self' https://maps.googleapis.com;
img-src 'self' https://maps.gstatic.com https://maps.googleapis.com https://*.ggpht.com;
connect-src 'self' https://maps.googleapis.com;
```

### YouTube Embed

```
frame-src https://www.youtube.com https://www.youtube-nocookie.com;
```

Use `youtube-nocookie.com` for privacy-enhanced mode.

### Stripe

```
script-src 'self' https://js.stripe.com;
frame-src https://js.stripe.com https://hooks.stripe.com;
connect-src 'self' https://api.stripe.com;
```

### Formspree / Formsubmit

```
form-action 'self' https://formspree.io;
connect-src 'self' https://formspree.io;
```

### Cloudinary Images

```
img-src 'self' https://res.cloudinary.com;
```

### Unsplash

```
img-src 'self' https://images.unsplash.com https://plus.unsplash.com;
```

## CSP Troubleshooting

### Report-Only Mode (Testing)

Before enforcing CSP, test with report-only:

```
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'; report-uri /api/csp-report
```

This logs violations without blocking resources.

### Common CSP Errors

| Console Error                                   | Cause                              | Fix                             |
| ----------------------------------------------- | ---------------------------------- | ------------------------------- |
| `Refused to execute inline script`              | Missing `'unsafe-inline'` or nonce | Add nonce to script tag         |
| `Refused to load script from 'cdn.example.com'` | CDN not in `script-src`            | Add CDN domain to `script-src`  |
| `Refused to load font`                          | Font source not listed             | Add domain to `font-src`        |
| `Refused to connect to`                         | API domain not in `connect-src`    | Add API domain to `connect-src` |
| `Refused to frame`                              | iframe source not allowed          | Add domain to `frame-src`       |

### Debugging Steps

```
1. Open DevTools > Console
2. Look for "Content Security Policy" errors
3. Note the blocked resource URL and the directive that blocked it
4. Add the resource's domain to the appropriate directive
5. Test again
6. Repeat until no CSP errors
7. Switch from Report-Only to enforcing mode
```

## CSP for Static vs SSR

### Static Sites (Astro default)

```
# Cannot use nonces (no server per-request)
# Must use 'unsafe-inline' for scripts Astro inlines
Content-Security-Policy:
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
```

### SSR Sites (Astro with adapter)

```
# Can use nonces generated per request
Content-Security-Policy:
  script-src 'self' 'nonce-{PER_REQUEST_NONCE}';
  style-src 'self' 'unsafe-inline';
```

### Hybrid (Best of Both)

```
# Use hash-based CSP for known inline scripts
# 1. Build the site
# 2. Hash each inline script: echo -n "script content" | openssl sha256 -binary | base64
# 3. Add hash to CSP

Content-Security-Policy:
  script-src 'self' 'sha256-abc123...';
```
