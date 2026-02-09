# ARIA Patterns Reference

Complete ARIA implementations for interactive widgets.

## Modal Dialog

```astro
<!-- Trigger -->
<button
  id="dialog-trigger"
  aria-haspopup="dialog"
>
  Open Modal
</button>

<!-- Dialog -->
<div
  id="dialog"
  role="dialog"
  aria-modal="true"
  aria-labelledby="dialog-title"
  aria-describedby="dialog-desc"
  hidden
  class="fixed inset-0 z-modal flex items-center justify-center"
>
  <!-- Backdrop -->
  <div class="absolute inset-0 bg-bg-dark/60" data-dialog-close></div>

  <!-- Panel -->
  <div class="relative bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full mx-4" role="document">
    <h2 id="dialog-title" class="text-fluid-xl font-heading font-bold">Dialog Title</h2>
    <p id="dialog-desc" class="text-fluid-base text-text-muted mt-2">Description here.</p>

    <button
      aria-label="Close dialog"
      data-dialog-close
      class="absolute top-4 right-4 p-2 rounded-lg hover:bg-bg-alt
             focus:ring-2 focus:ring-primary focus:outline-none"
    >
      <span aria-hidden="true">&times;</span>
    </button>

    <!-- Dialog content with focusable elements -->
    <div class="mt-6 space-y-4">
      <slot />
    </div>
  </div>
</div>

<script>
  import { trapFocus } from '@utils/focusTrap';

  const trigger = document.getElementById('dialog-trigger');
  const dialog = document.getElementById('dialog');
  let cleanup: (() => void) | null = null;

  function openDialog() {
    dialog?.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    const panel = dialog?.querySelector('[role="document"]') as HTMLElement;
    if (panel) cleanup = trapFocus(panel);
  }

  function closeDialog() {
    dialog?.setAttribute('hidden', '');
    document.body.style.overflow = '';
    cleanup?.();
    trigger?.focus(); // Return focus to trigger
  }

  trigger?.addEventListener('click', openDialog);

  dialog?.querySelectorAll('[data-dialog-close]').forEach(el =>
    el.addEventListener('click', closeDialog)
  );

  dialog?.addEventListener('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Escape') closeDialog();
  });
</script>
```

## Tabs

```astro
<div role="tablist" aria-label="Section tabs">
  {tabs.map((tab, i) => (
    <button
      role="tab"
      id={`tab-${i}`}
      aria-selected={i === 0 ? 'true' : 'false'}
      aria-controls={`panel-${i}`}
      tabindex={i === 0 ? 0 : -1}
      class={`px-6 py-3 text-fluid-sm font-medium border-b-2
        ${i === 0 ? 'border-primary text-primary' : 'border-transparent text-text-muted'}
        hover:text-text focus:outline-none focus:ring-2 focus:ring-primary`}
    >
      {tab.label}
    </button>
  ))}
</div>

{tabs.map((tab, i) => (
  <div
    role="tabpanel"
    id={`panel-${i}`}
    aria-labelledby={`tab-${i}`}
    tabindex="0"
    hidden={i !== 0}
    class="p-6"
  >
    {tab.content}
  </div>
))}

<script>
  const tablist = document.querySelector('[role="tablist"]');
  const tabs = tablist?.querySelectorAll('[role="tab"]');
  const panels = document.querySelectorAll('[role="tabpanel"]');

  tabs?.forEach(tab => {
    tab.addEventListener('click', () => {
      // Deactivate all
      tabs.forEach(t => {
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', '-1');
      });
      panels.forEach(p => p.setAttribute('hidden', ''));

      // Activate clicked
      tab.setAttribute('aria-selected', 'true');
      tab.setAttribute('tabindex', '0');
      const panelId = tab.getAttribute('aria-controls');
      document.getElementById(panelId!)?.removeAttribute('hidden');
    });

    // Arrow key navigation
    tab.addEventListener('keydown', (e) => {
      const key = (e as KeyboardEvent).key;
      const tabsArr = Array.from(tabs);
      const index = tabsArr.indexOf(tab);

      let newIndex: number | null = null;
      if (key === 'ArrowRight') newIndex = (index + 1) % tabsArr.length;
      if (key === 'ArrowLeft') newIndex = (index - 1 + tabsArr.length) % tabsArr.length;
      if (key === 'Home') newIndex = 0;
      if (key === 'End') newIndex = tabsArr.length - 1;

      if (newIndex !== null) {
        e.preventDefault();
        (tabsArr[newIndex] as HTMLElement).click();
        (tabsArr[newIndex] as HTMLElement).focus();
      }
    });
  });
</script>
```

## Tooltip

```astro
<div class="relative inline-block group">
  <button
    aria-describedby="tooltip-1"
    class="focus:outline-none focus:ring-2 focus:ring-primary rounded"
  >
    Hover me
  </button>
  <div
    id="tooltip-1"
    role="tooltip"
    class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2
           bg-bg-dark text-white text-fluid-xs px-3 py-1.5 rounded-lg
           opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
           motion-safe:transition-opacity pointer-events-none
           whitespace-nowrap"
  >
    Tooltip content
    <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-bg-dark" aria-hidden="true"></div>
  </div>
</div>
```

## Disclosure (Show/Hide)

```astro
<div>
  <button
    aria-expanded="false"
    aria-controls="details-content"
    class="flex items-center gap-2 text-fluid-base font-medium text-primary
           hover:text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary rounded"
  >
    <span aria-hidden="true" class="motion-safe:transition-transform" data-icon>&#9654;</span>
    Show Details
  </button>
  <div id="details-content" hidden class="mt-4 pl-6">
    <p class="text-fluid-base text-text-muted">Hidden content revealed on click.</p>
  </div>
</div>

<script>
  document.querySelectorAll('[aria-controls]').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      const content = document.getElementById(btn.getAttribute('aria-controls')!);
      content?.toggleAttribute('hidden');
      const icon = btn.querySelector('[data-icon]') as HTMLElement;
      if (icon) icon.style.transform = expanded ? '' : 'rotate(90deg)';
    });
  });
</script>
```
