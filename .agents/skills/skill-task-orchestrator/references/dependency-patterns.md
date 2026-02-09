# Dependency Patterns

## File-Level Dependency Graph

```
astro.config.mjs
tsconfig.json
  |
  v
src/styles/variables.css
src/styles/global.css
  |
  v
src/layouts/MainLayout.astro  (imports global.css)
  |
  +---> src/components/ui/Button.astro
  +---> src/components/ui/Logo.astro
  +---> src/components/common/NavLink.astro
  |
  v
src/components/sections/Header.astro  (uses ui/ atoms)
src/components/sections/Footer.astro  (uses ui/ atoms)
  |
  v
src/components/sections/HeroSection.astro
src/components/sections/AboutSection.astro
src/components/sections/ServicesSection.astro
src/components/sections/TestimonialsSection.astro
src/components/sections/ContactSection.astro
  |
  v
src/components/interactive/ContactForm.tsx  (client:visible)
src/components/interactive/Carousel.tsx     (client:visible)
  |
  v
src/pages/index.astro  (assembles everything)
```

## Pre-Flight Checks Per State

### Before DESIGN_SYSTEM

```bash
# Required files
test -f astro.config.mjs       || echo "BLOCKED: astro.config.mjs missing"
test -f tsconfig.json           || echo "BLOCKED: tsconfig.json missing"
test -d src/components/ui       || echo "BLOCKED: ui directory missing"
test -d src/components/sections || echo "BLOCKED: sections directory missing"
```

### Before LAYOUT

```bash
# Required: design tokens exist
test -s src/styles/variables.css || echo "BLOCKED: variables.css missing"
test -s src/styles/global.css    || echo "BLOCKED: global.css missing"

# Required: CSS variables are defined
grep -q "color-primary" src/styles/variables.css || echo "BLOCKED: no color tokens"
grep -q "font-sans" src/styles/variables.css     || echo "BLOCKED: no font tokens"
```

### Before SECTIONS

```bash
# Required: layout exists with slot
test -s src/layouts/MainLayout.astro || echo "BLOCKED: MainLayout missing"
grep -q "<slot" src/layouts/MainLayout.astro || echo "BLOCKED: MainLayout has no slot"
```

### Before INTERACTIVE

```bash
# Required: all section files exist
for section in Hero About Services Testimonials Contact; do
  test -s "src/components/sections/${section}Section.astro" || echo "BLOCKED: ${section}Section missing"
done
```

### Before OPTIMIZE

```bash
# Required: build passes
npx astro check 2>&1 | tail -5
npx astro build 2>&1 | grep -i "error" && echo "BLOCKED: build errors" || echo "OK: build clean"
```

## Parallel Execution Rules

Some tasks CAN run in parallel if they share no file dependencies:

| Can Parallelize | Tasks                  | Reason                                          |
| --------------- | ---------------------- | ----------------------------------------------- |
| YES             | SEO + OPTIMIZE         | SEO modifies `<head>`, optimize modifies assets |
| YES             | Multiple sections      | Each section is an independent file             |
| NO              | LAYOUT + SECTIONS      | Sections depend on Layout existing              |
| NO              | DESIGN_SYSTEM + LAYOUT | Layout imports design tokens                    |

## Recovery Patterns

### Partial File Detection

If a file exists but is incomplete (e.g., interrupted mid-write):

```
1. Check file size > 0
2. Check file has closing tags (</html>, </section>, </style>)
3. Check file passes astro check
4. If any fail -> delete and recreate from scratch
5. If all pass -> keep and mark as [x]
```

### Duplicate Prevention

Before creating any file, always check:

```
1. Does the file already exist?
2. If YES -> read its content
3. Does it match what we would generate?
4. If YES -> skip, mark [x]
5. If NO -> ask user: overwrite or keep existing?
```
