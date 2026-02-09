---
name: skill-task-orchestrator
description: State machine for managing Astro project build orchestration. Use when coordinating multi-step landing page construction, resuming interrupted builds, tracking task dependencies, or ensuring build steps execute in correct order. Triggers on requests like "build this landing page", "resume the build", "what's the build status", "orchestrate the construction". Manages TODO.md state files, enforces dependency graphs between skills, and runs verification loops after each task.
---

# Skill Task Orchestrator (Mision de Control)

State machine that manages the construction lifecycle. Prevents context drift in long tasks by maintaining explicit state and enforcing execution order.

## Core Principles

1. **Dependency Graph**: Tasks execute in dependency order — never run a step before its prerequisites are complete.
2. **Idempotency**: If interrupted, read `TODO.md` and resume exactly where it stopped. Never duplicate files.
3. **Verification Loop**: After each task, validate the output before marking it complete.

## Build State Machine

```
[INIT] --> [ARCHITECT] --> [DESIGN_SYSTEM] --> [LAYOUT] --> [SECTIONS] --> [INTERACTIVE] --> [SEO] --> [OPTIMIZE] --> [DONE]
  |            |               |                 |            |              |              |          |
  v            v               v                 v            v              v              v          v
 FAIL        FAIL            FAIL              FAIL         FAIL           FAIL           FAIL       FAIL
  |            |               |                 |            |              |              |          |
  `------->  RETRY (re-read TODO.md, resume from last successful state)
```

### State Definitions

| State           | Skill Responsible | Produces                                     | Depends On            |
| --------------- | ----------------- | -------------------------------------------- | --------------------- |
| `INIT`          | task-orchestrator | `TODO.md`, project scaffold                  | Nothing               |
| `ARCHITECT`     | project-architect | Folder structure, tsconfig, astro.config     | INIT                  |
| `DESIGN_SYSTEM` | (ui-builder)      | `variables.css`, `global.css`, design tokens | ARCHITECT             |
| `LAYOUT`        | (ui-builder)      | `MainLayout.astro`, `Header`, `Footer`       | DESIGN_SYSTEM         |
| `SECTIONS`      | (ui-builder)      | All section components                       | LAYOUT                |
| `INTERACTIVE`   | (ui-builder)      | React/Svelte islands with hydration          | SECTIONS              |
| `SEO`           | (seo-optimizer)   | Meta tags, sitemap, structured data          | LAYOUT                |
| `OPTIMIZE`      | (performance)     | Image optimization, bundle analysis          | SECTIONS, INTERACTIVE |
| `DONE`          | task-orchestrator | Final verification report                    | ALL                   |

## TODO.md State File

The `TODO.md` file is the single source of truth for build progress. It uses this exact format:

```markdown
# Landing Page Build - [Project Name]

## Status: IN_PROGRESS

## Current State: SECTIONS

## Last Updated: 2026-02-09T17:44:00

## Tasks

### 1. INIT

- [x] Create project scaffold
- [x] Initialize TODO.md

### 2. ARCHITECT

- [x] Define rendering strategy (SSG)
- [x] Create folder structure
- [x] Configure tsconfig.json with path aliases
- [x] Configure astro.config.mjs
- [x] **VERIFIED**: Folder structure matches blueprint

### 3. DESIGN_SYSTEM

- [x] Create src/styles/variables.css (design tokens)
- [x] Create src/styles/global.css (reset + utilities)
- [x] **VERIFIED**: CSS variables resolve correctly

### 4. LAYOUT

- [x] Create MainLayout.astro
- [x] Create Header.astro
- [x] Create Footer.astro
- [x] **VERIFIED**: Layout renders, slot works

### 5. SECTIONS

- [x] HeroSection.astro
- [/] AboutSection.astro << CURRENT
- [ ] ServicesSection.astro
- [ ] TestimonialsSection.astro
- [ ] ContactSection.astro
- [ ] **VERIFY**: All sections render in page

### 6. INTERACTIVE

- [ ] Identify components needing hydration
- [ ] Implement with correct client:\* directives
- [ ] **VERIFY**: JS bundle < 50KB

### 7. SEO

- [ ] Meta tags in MainLayout
- [ ] Open Graph tags
- [ ] Structured data (JSON-LD)
- [ ] **VERIFY**: Lighthouse SEO score >= 95

### 8. OPTIMIZE

- [ ] Optimize images (astro:assets)
- [ ] Analyze bundle size
- [ ] **VERIFY**: Lighthouse Performance >= 90
```

## Orchestration Workflow

### Starting a New Build

1. Read the user's requirements
2. Create `TODO.md` with all tasks and dependencies
3. Set `Status: IN_PROGRESS`, `Current State: INIT`
4. Execute each state in dependency order
5. After each state, run the verification step
6. Update `TODO.md` after every completed task

### Resuming an Interrupted Build

1. Read existing `TODO.md`
2. Find `Current State` and last `[/]` (in-progress) item
3. Check for partially created files from the interrupted task
4. Resume from that exact point — do NOT recreate completed files
5. Continue the normal flow

```
Resume Algorithm:
  1. Parse TODO.md
  2. Find first item marked [/] or first [ ] after last [x]
  3. Verify previous [x] items still exist on disk
  4. If files missing -> mark those items [/] and restart from there
  5. If files exist -> continue from current [/] item
```

### Dependency Validation

Before starting any state, validate its dependencies:

```
Before DESIGN_SYSTEM:
  CHECK: src/components/ directory exists
  CHECK: tsconfig.json has path aliases
  CHECK: astro.config.mjs exists

Before LAYOUT:
  CHECK: src/styles/variables.css exists
  CHECK: src/styles/global.css exists

Before SECTIONS:
  CHECK: src/layouts/MainLayout.astro exists
  CHECK: MainLayout has <slot />

Before INTERACTIVE:
  CHECK: All section .astro files exist
  CHECK: Sections that need interactivity are identified

Before SEO:
  CHECK: MainLayout.astro exists with <head>

Before OPTIMIZE:
  CHECK: All sections complete
  CHECK: All interactive components have hydration directives
```

## Verification Loop Protocol

After completing each state, run verification before proceeding:

```
1. CHECK file existence (do the expected files exist?)
2. CHECK file content (does the file have the required structure?)
3. CHECK dependencies (does the file import what it should?)
4. CHECK build (does `npx astro check` pass?)
5. If ALL pass -> mark tasks [x], update Current State, proceed
6. If ANY fail -> log failure, attempt fix, re-verify (max 2 retries)
7. If still failing -> mark as BLOCKED, notify user
```

### Verification Commands

```bash
# Syntax and type checking
npx astro check

# Build test (catches import errors, missing files)
npx astro build --dry-run 2>&1 | head -20

# Check specific file exists and is not empty
test -s src/components/sections/HeroSection.astro && echo "OK" || echo "MISSING"
```

## Resources

- **[dependency-patterns.md](references/dependency-patterns.md)**: Detailed dependency graph with file-level checks for each state transition.
- **[state-machine.md](references/state-machine.md)**: Advanced state management patterns, error recovery, and parallel task execution.
