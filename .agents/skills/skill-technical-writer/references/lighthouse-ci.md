# Lighthouse CI

## GitHub Actions Integration

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "npm"

      - run: npm ci
      - run: npm run build

      - name: Run Lighthouse CI
        uses: treosh/lighthouse-ci-action@v12
        with:
          configPath: ./lighthouserc.js
          uploadArtifacts: true
          temporaryPublicStorage: true

      - name: Save report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: lighthouse-report
          path: ./lighthouse-reports/
```

## Budget Configuration

### Strict Budget (Production Landing Page)

```javascript
// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      url: ["http://localhost:4321/"],
      startServerCommand: "npm run preview",
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        // Scores (0-1)
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.9 }],
        "categories:seo": ["error", { minScore: 0.95 }],

        // Core Web Vitals
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["error", { maxNumericValue: 300 }],
        "first-contentful-paint": ["warn", { maxNumericValue: 1500 }],
        "speed-index": ["warn", { maxNumericValue: 3000 }],

        // Resource budgets
        "resource-summary:script:size": ["warn", { maxNumericValue: 50000 }], // < 50KB JS
        "resource-summary:stylesheet:size": [
          "warn",
          { maxNumericValue: 30000 },
        ], // < 30KB CSS
        "resource-summary:font:size": ["warn", { maxNumericValue: 100000 }], // < 100KB fonts
        "resource-summary:image:size": ["warn", { maxNumericValue: 500000 }], // < 500KB images
        "resource-summary:total:size": ["error", { maxNumericValue: 1000000 }], // < 1MB total
      },
    },
    upload: {
      target: "filesystem",
      outputDir: "./lighthouse-reports",
    },
  },
};
```

### Relaxed Budget (Development)

```javascript
// lighthouserc.dev.js
module.exports = {
  ci: {
    collect: {
      url: ["http://localhost:4321/"],
      startServerCommand: "npm run preview",
      numberOfRuns: 1,
    },
    assert: {
      assertions: {
        "categories:performance": ["warn", { minScore: 0.7 }],
        "categories:accessibility": ["warn", { minScore: 0.8 }],
        "categories:seo": ["warn", { minScore: 0.8 }],
      },
    },
  },
};
```

## Trend Tracking

### Compare Before/After Script

```javascript
// scripts/compare-reports.js
import { readFileSync, readdirSync } from "fs";

const reportsDir = "./lighthouse-reports";
const files = readdirSync(reportsDir)
  .filter((f) => f.endsWith(".json"))
  .sort();

if (files.length < 2) {
  console.log("Need at least 2 reports to compare. Run lighthouse twice.");
  process.exit(0);
}

const report1 = JSON.parse(readFileSync(`${reportsDir}/${files[0]}`, "utf-8"));
const report2 = JSON.parse(
  readFileSync(`${reportsDir}/${files[files.length - 1]}`, "utf-8"),
);

const metrics = [
  ["Performance", "categories.performance.score"],
  ["Accessibility", "categories.accessibility.score"],
  ["SEO", "categories.seo.score"],
  ["LCP", "audits.largest-contentful-paint.numericValue"],
  ["TBT", "audits.total-blocking-time.numericValue"],
  ["CLS", "audits.cumulative-layout-shift.numericValue"],
  ["FCP", "audits.first-contentful-paint.numericValue"],
];

function getVal(obj, path) {
  return path.split(".").reduce((o, k) => o?.[k], obj);
}

console.log("\n📊 Performance Comparison\n");
console.log("| Metric | Before | After | Change |");
console.log("|--------|--------|-------|--------|");

for (const [name, path] of metrics) {
  const before = getVal(report1, path);
  const after = getVal(report2, path);
  const isScore = path.includes("score");

  const bStr = isScore
    ? `${(before * 100).toFixed(0)}`
    : `${before?.toFixed(0)}ms`;
  const aStr = isScore
    ? `${(after * 100).toFixed(0)}`
    : `${after?.toFixed(0)}ms`;

  const diff = after - before;
  const isImprovement = isScore ? diff > 0 : diff < 0;
  const emoji = isImprovement ? "✅" : diff === 0 ? "➖" : "❌";

  const diffStr = isScore
    ? `${diff > 0 ? "+" : ""}${(diff * 100).toFixed(0)}`
    : `${diff > 0 ? "+" : ""}${diff?.toFixed(0)}ms`;

  console.log(`| ${name} | ${bStr} | ${aStr} | ${emoji} ${diffStr} |`);
}
```

### Run Comparison

```bash
# 1. Run lighthouse on current version
npm run lighthouse

# 2. Make optimizations...

# 3. Run lighthouse again
npm run lighthouse

# 4. Compare
node scripts/compare-reports.js

# Output:
# 📊 Performance Comparison
# | Metric | Before | After | Change |
# |--------|--------|-------|--------|
# | Performance | 78 | 95 | ✅ +17 |
# | LCP | 3200ms | 1800ms | ✅ -1400ms |
# | CLS | 0.15 | 0.02 | ✅ -0.13 |
```

## Local Quick Check

```bash
# Quick single-run check (no CI config needed)
npx lighthouse http://localhost:4321 \
  --output json \
  --output html \
  --output-path ./lighthouse-reports/latest \
  --chrome-flags="--headless" \
  --preset=desktop

# Mobile simulation
npx lighthouse http://localhost:4321 \
  --output json \
  --output html \
  --output-path ./lighthouse-reports/latest-mobile \
  --chrome-flags="--headless"
```
