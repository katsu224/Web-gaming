# State Machine Patterns

## State Transitions

Each transition has a guard condition that must pass before the state can advance:

```
INIT --[scaffold exists]--> ARCHITECT
ARCHITECT --[tsconfig + astro.config OK]--> DESIGN_SYSTEM
DESIGN_SYSTEM --[CSS tokens defined]--> LAYOUT
LAYOUT --[MainLayout has <slot>]--> SECTIONS
SECTIONS --[all sections render]--> INTERACTIVE
INTERACTIVE --[hydration directives set]--> SEO
SEO --[meta tags in <head>]--> OPTIMIZE
OPTIMIZE --[Lighthouse >= 90]--> DONE
```

## Error States

### BLOCKED

A task cannot proceed because a dependency is missing or invalid.

```markdown
### 5. SECTIONS

- [x] HeroSection.astro
- [!] AboutSection.astro << BLOCKED: MainLayout slot not rendering
- [ ] ServicesSection.astro
```

**Resolution**: Go back to the dependency state (LAYOUT), fix the issue, re-verify, then return.

### RETRY

A task failed verification but the fix is known.

```
MAX_RETRIES = 2
On failure:
  1. Log the error in TODO.md under the task
  2. Attempt automatic fix
  3. Re-run verification
  4. If still failing after 2 retries -> BLOCKED
```

## TODO.md Parsing Rules

When reading TODO.md to determine current state:

```
[x]  = completed and verified
[/]  = in progress (current task)
[ ]  = not started
[!]  = blocked (needs intervention)

Status values: NOT_STARTED | IN_PROGRESS | BLOCKED | DONE
Current State: INIT | ARCHITECT | DESIGN_SYSTEM | LAYOUT | SECTIONS | INTERACTIVE | SEO | OPTIMIZE | DONE
```

## Context Drift Prevention

To prevent losing track during long builds:

1. **Always re-read TODO.md** at the start of each new state
2. **Never rely on memory** — the file is the source of truth
3. **Update TODO.md immediately** after completing each sub-task, not at the end
4. **Include timestamps** on state transitions for debugging
5. **Log decisions** — if you chose SSG over SSR, note why in TODO.md

## Handoff Protocol Between Skills

When the orchestrator delegates to another skill:

```
1. Orchestrator reads TODO.md, determines next state
2. Orchestrator writes: "Current State: [STATE_NAME]"
3. Orchestrator invokes the responsible skill with clear inputs:
   - What files to create
   - What tokens/variables are available
   - What the verification criteria are
4. Skill executes and reports back
5. Orchestrator runs verification
6. Orchestrator updates TODO.md with results
7. Orchestrator advances to next state
```
