# Vitest Patterns

## Mocking Strategies

### Mock Modules

```typescript
import { describe, it, expect, vi } from "vitest";

// Mock an entire module
vi.mock("./api", () => ({
  fetchServices: vi.fn(() => Promise.resolve([{ id: 1, name: "Web Dev" }])),
  fetchTestimonials: vi.fn(() => Promise.resolve([])),
}));

import { fetchServices } from "./api";

describe("Component using API", () => {
  it("should use mocked API", async () => {
    const result = await fetchServices();
    expect(result).toHaveLength(1);
    expect(fetchServices).toHaveBeenCalledTimes(1);
  });
});
```

### Mock Specific Implementations per Test

```typescript
import { describe, it, expect, vi } from "vitest";
import { fetchServices } from "./api";

vi.mock("./api");

const mockedFetch = vi.mocked(fetchServices);

describe("Service logic", () => {
  it("should handle success", async () => {
    mockedFetch.mockResolvedValueOnce([{ id: 1, name: "Web" }]);
    const result = await fetchServices();
    expect(result[0].name).toBe("Web");
  });

  it("should handle error", async () => {
    mockedFetch.mockRejectedValueOnce(new Error("API down"));
    await expect(fetchServices()).rejects.toThrow("API down");
  });
});
```

### Spy on Functions

```typescript
import { describe, it, expect, vi } from "vitest";

const logger = {
  info: (msg: string) => console.log(msg),
  error: (msg: string) => console.error(msg),
};

describe("Logger spy", () => {
  it("should track calls", () => {
    const spy = vi.spyOn(logger, "info");

    logger.info("test message");

    expect(spy).toHaveBeenCalledWith("test message");
    expect(spy).toHaveBeenCalledTimes(1);

    spy.mockRestore();
  });
});
```

## Timer Mocking

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("Debounce function", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllTimers();
  });

  it("should debounce calls", () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 300);

    debounced();
    debounced();
    debounced();

    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);

    expect(fn).toHaveBeenCalledTimes(1);
  });
});
```

## Snapshot Testing

```typescript
import { describe, it, expect } from "vitest";

describe("Schema output", () => {
  it("should generate correct JSON-LD", () => {
    const schema = generateOrganizationSchema({
      name: "Test Corp",
      url: "https://test.com",
    });

    // First run creates snapshot, subsequent runs compare
    expect(schema).toMatchSnapshot();
  });

  it("should generate inline snapshot", () => {
    const result = slugify("Hello World!");

    expect(result).toMatchInlineSnapshot('"hello-world"');
  });
});
```

## Testing Async Code

```typescript
import { describe, it, expect } from "vitest";

describe("Async operations", () => {
  // Promise-based
  it("should resolve with data", async () => {
    const data = await fetchData();
    expect(data).toBeDefined();
  });

  // Rejection
  it("should reject with error", async () => {
    await expect(fetchInvalidData()).rejects.toThrow("Not found");
  });

  // Multiple async assertions
  it("should fetch all collections", async () => {
    const [services, testimonials] = await Promise.all([
      fetchServices(),
      fetchTestimonials(),
    ]);

    expect(services).toBeInstanceOf(Array);
    expect(testimonials).toBeInstanceOf(Array);
  });
});
```

## Testing Environment Variables

```typescript
import { describe, it, expect, vi } from "vitest";

describe("Environment config", () => {
  it("should use default values when env is missing", () => {
    vi.stubEnv("PUBLIC_SITE_URL", "");

    const config = loadConfig();
    expect(config.siteURL).toBe("http://localhost:4321");

    vi.unstubAllEnvs();
  });

  it("should use provided env values", () => {
    vi.stubEnv("PUBLIC_SITE_URL", "https://example.com");

    const config = loadConfig();
    expect(config.siteURL).toBe("https://example.com");

    vi.unstubAllEnvs();
  });
});
```

## Test File Organization

```
src/
  utils/
    helpers.ts
    helpers.test.ts          ← Co-located unit tests
    api.ts
    api.test.ts
  schemas/
    service.ts
    service.test.ts
tests/
  e2e/
    navigation.spec.ts       ← Playwright E2E tests
    contact-form.spec.ts
    visual.spec.ts
    performance.spec.ts
    visual.spec.ts-snapshots/ ← Visual regression baselines
      homepage-full.png
      hero-section.png
```

## Coverage Configuration

```typescript
// vitest.config.ts
export default {
  test: {
    coverage: {
      reporter: ["text", "html", "lcov"],
      include: ["src/utils/**", "src/schemas/**"],
      exclude: ["src/**/*.test.ts", "src/**/*.d.ts"],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },
  },
};
```
