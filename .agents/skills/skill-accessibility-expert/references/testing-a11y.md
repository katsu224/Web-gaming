# Accessibility Testing Guide

## Automated Testing

### Lighthouse Accessibility Audit

```bash
# Run Lighthouse in CLI (requires Chrome)
npx lighthouse http://localhost:4321 --only-categories=accessibility --output=json --output-path=./a11y-report.json

# Quick score check
npx lighthouse http://localhost:4321 --only-categories=accessibility --quiet | grep "score"
```

Target: **Accessibility score >= 95**

### axe-core (Programmatic)

```bash
npm install -D @axe-core/cli
npx axe http://localhost:4321 --exit
```

### Common Lighthouse Issues & Fixes

| Issue                                                              | Fix                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------- |
| "Image elements do not have [alt] attributes"                      | Add `alt="description"` or `alt=""` for decorative      |
| "Links do not have a discernible name"                             | Add text content or `aria-label`                        |
| "Form elements do not have associated labels"                      | Add `<label for="id">` or `aria-label`                  |
| "Background and foreground colors do not have sufficient contrast" | Darken text or lighten background (see visual-analyzer) |
| "[id] attributes on active, focusable elements are not unique"     | Ensure all IDs are unique                               |
| "Heading elements are not in a sequentially-descending order"      | Fix heading hierarchy (h1 > h2 > h3)                    |
| "`[aria-*]` attributes do not match their roles"                   | Check ARIA usage matches role spec                      |
| "Document doesn't have a `<title>` element"                        | Add in MainLayout `<head>`                              |

## Manual Testing

### Keyboard-Only Navigation Test

```
1. Disconnect mouse
2. Press Tab from top of page
3. Verify:
   [ ] Skip-to-content link appears on first Tab
   [ ] Focus moves in logical order (left→right, top→bottom)
   [ ] All interactive elements are reachable
   [ ] Focus indicator is clearly visible on every element
   [ ] Enter/Space activates buttons and links
   [ ] Escape closes any open modals/dropdowns
   [ ] No focus traps outside of modals
   [ ] Tab cycles through entire page without getting stuck
```

### Screen Reader Testing

#### NVDA (Windows, free)

```
1. Install NVDA: https://www.nvaccess.org/download/
2. Start NVDA, open page in browser
3. Verify:
   [ ] Page title is announced
   [ ] Headings are announced with correct level (H1, H2, H3)
   [ ] Images announce alt text
   [ ] Links announce destination or purpose
   [ ] Form fields announce label and required state
   [ ] Buttons announce name and state
   [ ] Sections announce via aria-label
   [ ] Dynamic content changes are announced (aria-live)
```

#### VoiceOver (macOS)

```
Cmd+F5 to toggle VoiceOver
VO key = Ctrl+Option

VO+Right Arrow: Move to next element
VO+Left Arrow: Move to previous element
VO+U: Open rotor (navigate by headings, links, forms)
```

### Zoom/Resize Test

```
1. Set browser zoom to 200%
2. Verify:
   [ ] No content is cut off or overlapping
   [ ] No horizontal scrollbar appears
   [ ] Text remains readable
   [ ] Layout adapts gracefully
   [ ] Interactive elements remain clickable

3. Set font size to 200% (browser settings)
4. Verify same criteria
```

### Color/Vision Test

```
1. Use browser DevTools > Rendering > Emulate vision deficiencies
2. Test with: Protanopia, Deuteranopia, Tritanopia, Achromatopsia
3. Verify:
   [ ] Information is not conveyed by color alone
   [ ] Links have underline or icon (not just color difference)
   [ ] Error states have icon + text, not just red color
   [ ] Charts/graphs have patterns + colors
```

## Pre-Launch Checklist

```
Automated:
  [ ] Lighthouse Accessibility >= 95
  [ ] axe-core reports 0 violations
  [ ] HTML validates (no duplicate IDs, proper nesting)

Keyboard:
  [ ] Full keyboard navigation works
  [ ] Focus order is logical
  [ ] Skip-to-content link works
  [ ] Modal focus trap works
  [ ] Escape closes overlays

Screen Reader:
  [ ] All content is announced correctly
  [ ] Heading hierarchy is logical
  [ ] aria-live regions announce updates
  [ ] Form errors are announced

Visual:
  [ ] All contrast ratios pass WCAG AA
  [ ] 200% zoom works
  [ ] Reduced motion is respected
  [ ] Focus indicators are visible
```
