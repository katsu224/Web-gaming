# Navbar Interactivity — Recetas Completas

## Mobile Menu Toggle (Enhanced)

Versión mejorada con animaciones, cerrar con Escape, y trap de scroll:

```astro
---
// Navbar.astro — frontmatter
const navLinks = [
  { href: '#hero', label: 'Home' },
  { href: '#popular', label: 'Explore' },
  { href: '#categories', label: 'Categories' },
  { href: '#top-players', label: 'Players' },
  { href: '#community', label: 'Community' },
];
---

<!-- Mobile menu button -->
<button
  type="button"
  id="mobile-menu-btn"
  class="md:hidden text-white p-2 relative z-50"
  aria-expanded="false"
  aria-controls="mobile-menu"
  aria-label="Toggle navigation menu"
>
  <!-- Hamburger icon with CSS transition to X -->
  <span class="hamburger-icon block w-6 h-5 relative">
    <span class="absolute left-0 w-full h-0.5 bg-white rounded transition-all duration-300 top-0 origin-center" />
    <span class="absolute left-0 w-full h-0.5 bg-white rounded transition-all duration-300 top-2 origin-center" />
    <span class="absolute left-0 w-full h-0.5 bg-white rounded transition-all duration-300 top-4 origin-center" />
  </span>
</button>

<!-- Mobile Menu -->
<div
  id="mobile-menu"
  class="fixed inset-0 bg-dark-900/98 backdrop-blur-xl z-40 flex items-center justify-center transition-all duration-300 opacity-0 pointer-events-none"
  aria-hidden="true"
>
  <nav class="text-center space-y-6">
    {navLinks.map(link => (
      <a
        href={link.href}
        class="block text-2xl font-heading font-semibold text-white/80 hover:text-accent-cyan transition-colors py-2"
      >
        {link.label}
      </a>
    ))}
    <a href="#community" class="btn-primary inline-block mt-4">
      Register
    </a>
  </nav>
</div>
```

### Toggle Script con Animación

```html
<script>
  const btn = document.getElementById("mobile-menu-btn");
  const menu = document.getElementById("mobile-menu");
  const lines = btn?.querySelectorAll(".hamburger-icon span");

  function setMenuOpen(open) {
    btn?.setAttribute("aria-expanded", String(open));
    menu?.setAttribute("aria-hidden", String(!open));
    menu?.classList.toggle("opacity-0", !open);
    menu?.classList.toggle("pointer-events-none", !open);
    document.body.style.overflow = open ? "hidden" : "";

    // Animate hamburger → X
    if (lines?.length === 3) {
      lines[0].style.transform = open
        ? "rotate(45deg) translate(5px, 5px)"
        : "";
      lines[1].style.opacity = open ? "0" : "1";
      lines[2].style.transform = open
        ? "rotate(-45deg) translate(5px, -5px)"
        : "";
    }
  }

  btn?.addEventListener("click", () => {
    const isOpen = btn.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  // Close on link click
  menu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && btn?.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      btn.focus();
    }
  });
</script>
```

---

## Smooth Scroll

Interceptar todos los anchor links y hacer scroll suave:

```html
<script>
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      // Offset for fixed navbar (64px = h-16)
      const navHeight = 64;
      const targetPosition =
        target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });

      // Update URL without jumping
      history.pushState(null, "", href);

      // Close mobile menu if open
      const menu = document.getElementById("mobile-menu");
      if (menu && !menu.classList.contains("pointer-events-none")) {
        document.getElementById("mobile-menu-btn")?.click();
      }
    });
  });
</script>
```

---

## Scroll Spy — Active Link Tracking

Usa IntersectionObserver para detectar qué sección está visible:

```html
<script>
  function initScrollSpy() {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll('nav a[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const activeId = entry.target.id;

          navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${activeId}`;

            // Desktop nav styling
            link.classList.toggle("text-white", isActive);
            link.classList.toggle("text-gray-400", !isActive);

            // Active indicator
            if (isActive) {
              link.classList.add(
                "after:absolute",
                "after:bottom-[-4px]",
                "after:left-0",
                "after:w-full",
                "after:h-0.5",
                "after:bg-accent-cyan",
              );
            } else {
              link.classList.remove(
                "after:absolute",
                "after:bottom-[-4px]",
                "after:left-0",
                "after:w-full",
                "after:h-0.5",
                "after:bg-accent-cyan",
              );
            }
          });
        });
      },
      {
        // Top 20% margin, bottom 60% — activates when section is in the upper portion
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      },
    );

    sections.forEach((section) => observer.observe(section));
  }

  document.addEventListener("DOMContentLoaded", initScrollSpy);
</script>
```

---

## Hide Navbar on Scroll Down / Show on Scroll Up

```html
<script>
  function initNavbarHideOnScroll() {
    const header = document.querySelector("header");
    if (!header) return;

    let lastScroll = 0;
    let ticking = false;

    // Add transition class
    header.style.transition = "transform 0.3s ease";

    window.addEventListener("scroll", () => {
      if (ticking) return;

      requestAnimationFrame(() => {
        const currentScroll = window.scrollY;

        // Don't hide when near top
        if (currentScroll < 100) {
          header.style.transform = "translateY(0)";
          ticking = false;
          return;
        }

        // Scrolling down → hide
        if (currentScroll > lastScroll + 5) {
          header.style.transform = "translateY(-100%)";
        }
        // Scrolling up → show
        else if (currentScroll < lastScroll - 5) {
          header.style.transform = "translateY(0)";
        }

        lastScroll = currentScroll;
        ticking = false;
      });

      ticking = true;
    });
  }

  document.addEventListener("DOMContentLoaded", initNavbarHideOnScroll);
</script>
```

---

## Background Opacity on Scroll

Hacer que la navbar se vuelva más opaca al hacer scroll:

```html
<script>
  function initNavbarOpacity() {
    const header = document.querySelector("header");
    if (!header) return;

    window.addEventListener("scroll", () => {
      requestAnimationFrame(() => {
        const scrolled = window.scrollY > 50;
        header.classList.toggle("bg-dark-900/95", scrolled);
        header.classList.toggle("bg-dark-900/80", !scrolled);
        header.classList.toggle("shadow-lg", scrolled);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", initNavbarOpacity);
</script>
```

---

## Scroll-to-Top Button

```html
<button
  type="button"
  id="scroll-top-btn"
  class="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-primary-500/80 text-white backdrop-blur-sm shadow-glow-purple flex items-center justify-center opacity-0 pointer-events-none transition-all duration-300 hover:bg-primary-500 hover:shadow-glow-lg"
  aria-label="Scroll to top"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    class="w-5 h-5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
  >
    <path d="m18 15-6-6-6 6" />
  </svg>
</button>

<script>
  const scrollTopBtn = document.getElementById("scroll-top-btn");

  window.addEventListener("scroll", () => {
    requestAnimationFrame(() => {
      const show = window.scrollY > 500;
      scrollTopBtn?.classList.toggle("opacity-0", !show);
      scrollTopBtn?.classList.toggle("pointer-events-none", !show);
      scrollTopBtn?.classList.toggle("opacity-100", show);
    });
  });

  scrollTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
</script>
```
