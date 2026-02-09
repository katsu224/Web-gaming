# Component Patterns

Full code templates for common landing page sections.

## Hero Section

```astro
---
// src/components/sections/HeroSection.astro
import { Image } from 'astro:assets';
import Button from '@components/ui/Button.astro';
import heroImage from '@assets/images/hero.jpg';

interface Props {
  title: string;
  subtitle: string;
  ctaText?: string;
  ctaHref?: string;
}

const { title, subtitle, ctaText = 'Get Started', ctaHref = '#contact' } = Astro.props;
---

<section id="hero" aria-label="Hero" class="relative min-h-[80vh] flex items-center py-20 md:py-28 overflow-hidden">
  <!-- Background -->
  <div class="absolute inset-0 -z-10">
    <Image
      src={heroImage}
      alt=""
      width={1920}
      height={1080}
      loading="eager"
      fetchpriority="high"
      format="webp"
      quality={80}
      class="w-full h-full object-cover"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-bg-dark/80 to-bg-dark/40" />
  </div>

  <div class="container mx-auto px-4 md:px-8 max-w-6xl">
    <div class="max-w-2xl">
      <h1 class="text-fluid-hero font-heading font-bold text-white leading-tight">
        {title}
      </h1>
      <p class="text-fluid-lg text-white/80 mt-6 leading-relaxed">
        {subtitle}
      </p>
      <div class="mt-8 flex flex-wrap gap-4">
        <Button href={ctaHref} variant="primary" size="lg">
          {ctaText}
        </Button>
        <Button href="#about" variant="ghost" size="lg" class="text-white border-white/30 hover:bg-white/10">
          Learn More
        </Button>
      </div>
    </div>
  </div>
</section>
```

## About Section (Image + Text)

```astro
---
// src/components/sections/AboutSection.astro
import { Image } from 'astro:assets';
import aboutImage from '@assets/images/about.jpg';
---

<section id="about" aria-label="About Us" class="py-16 md:py-24">
  <div class="container mx-auto px-4 md:px-8 max-w-6xl">
    <div class="flex flex-col md:flex-row gap-8 md:gap-16 items-center">
      <!-- Image -->
      <figure class="w-full md:w-1/2">
        <Image
          src={aboutImage}
          alt="About our company"
          width={600}
          height={400}
          loading="lazy"
          format="webp"
          class="rounded-2xl shadow-lg w-full object-cover"
        />
      </figure>

      <!-- Content -->
      <div class="w-full md:w-1/2 space-y-6">
        <span class="text-fluid-sm font-medium text-primary uppercase tracking-wider">
          About Us
        </span>
        <h2 class="text-fluid-2xl md:text-fluid-3xl font-heading font-bold text-text">
          Our Story
        </h2>
        <p class="text-fluid-base text-text-muted leading-relaxed">
          Content here
        </p>
      </div>
    </div>
  </div>
</section>
```

## Services Grid

```astro
---
// src/components/sections/ServicesSection.astro
import Card from '@components/common/Card.astro';

interface Service {
  icon: string;
  title: string;
  description: string;
}

interface Props {
  services: Service[];
}

const { services } = Astro.props;
---

<section id="services" aria-label="Our Services" class="py-16 md:py-24 bg-bg-alt">
  <div class="container mx-auto px-4 md:px-8 max-w-6xl">
    <header class="text-center mb-12 md:mb-16">
      <span class="text-fluid-sm font-medium text-primary uppercase tracking-wider">Services</span>
      <h2 class="text-fluid-2xl md:text-fluid-3xl font-heading font-bold text-text mt-2">
        What We Offer
      </h2>
    </header>

    <ul class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 list-none p-0" role="list">
      {services.map((service) => (
        <li>
          <Card icon={service.icon} title={service.title} description={service.description} />
        </li>
      ))}
    </ul>
  </div>
</section>
```

## Testimonials

```astro
---
// src/components/sections/TestimonialsSection.astro
interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

interface Props {
  testimonials: Testimonial[];
}

const { testimonials } = Astro.props;
---

<aside id="testimonials" aria-label="Testimonials" class="py-16 md:py-24">
  <div class="container mx-auto px-4 md:px-8 max-w-6xl">
    <header class="text-center mb-12">
      <h2 class="text-fluid-2xl md:text-fluid-3xl font-heading font-bold text-text">
        What Our Clients Say
      </h2>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
      {testimonials.map((t) => (
        <article class="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-border">
          <blockquote class="text-fluid-base text-text-muted leading-relaxed italic">
            "{t.quote}"
          </blockquote>
          <footer class="mt-6 flex items-center gap-3">
            {t.avatar && (
              <img
                src={t.avatar}
                alt={`${t.author} avatar`}
                width="48"
                height="48"
                loading="lazy"
                class="rounded-full"
              />
            )}
            <div>
              <cite class="text-fluid-sm font-semibold text-text not-italic">{t.author}</cite>
              <p class="text-fluid-sm text-text-muted">{t.role}</p>
            </div>
          </footer>
        </article>
      ))}
    </div>
  </div>
</aside>
```

## Contact Section

```astro
---
// src/components/sections/ContactSection.astro
---

<section id="contact" aria-label="Contact Us" class="py-16 md:py-24 bg-bg-alt">
  <div class="container mx-auto px-4 md:px-8 max-w-3xl text-center">
    <header class="mb-12">
      <h2 class="text-fluid-2xl md:text-fluid-3xl font-heading font-bold text-text">
        Get In Touch
      </h2>
      <p class="text-fluid-base text-text-muted mt-4">
        Ready to start your project? Send us a message.
      </p>
    </header>

    <form class="space-y-6 text-left" action="/api/contact" method="POST">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label for="name" class="block text-fluid-sm font-medium text-text mb-2">Name</label>
          <input
            type="text"
            id="name"
            name="name"
            required
            class="w-full px-4 py-3 rounded-lg border border-border bg-white text-text
                   focus:ring-2 focus:ring-primary focus:border-primary outline-none transition"
          />
        </div>
        <div>
          <label for="email" class="block text-fluid-sm font-medium text-text mb-2">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            required
            class="w-full px-4 py-3 rounded-lg border border-border bg-white text-text
                   focus:ring-2 focus:ring-primary focus:border-primary outline-none transition"
          />
        </div>
      </div>

      <div>
        <label for="message" class="block text-fluid-sm font-medium text-text mb-2">Message</label>
        <textarea
          id="message"
          name="message"
          rows="5"
          required
          class="w-full px-4 py-3 rounded-lg border border-border bg-white text-text
                 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition resize-y"
        ></textarea>
      </div>

      <button
        type="submit"
        class="w-full md:w-auto bg-primary hover:bg-primary-dark text-white font-medium
               px-8 py-3 rounded-lg transition-all shadow-sm hover:shadow-md
               focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        Send Message
      </button>
    </form>
  </div>
</section>
```
