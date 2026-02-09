---
name: skill-content-copywriter
description: Generate all landing page copy as a conversion funnel, not filler text. Applies AIDA/PAS persuasion frameworks, maps SEO keywords naturally into headings and CTAs, writes micro-copy for forms and error states, and adapts tone of voice based on brand analysis. Use when writing hero headlines, section copy, CTA buttons, form labels, error messages, testimonial selection, or adjusting the brand voice. Triggers on requests like "write the copy", "create headlines", "improve CTAs", "write the hero text", "adjust tone of voice", "make it more professional", "add persuasive copy", "write form labels".
---

# Skill Content Copywriter (El Estratega de Conversión)

Every word on the landing page is a step in the conversion funnel. No filler. No lorem ipsum. Every sentence earns the next.

## Core Principles

1. **Persuasion Frameworks**: AIDA or PAS structures every section — not random text.
2. **Keyword Mapping**: SEO keywords woven naturally into H1, H2, and anchors — zero stuffing.
3. **Micro-copy**: Error messages, CTAs, and form labels are conversion tools.
4. **Tone of Voice**: Adapted to brand identity detected by `skill-visual-analyzer`.

## 1. Persuasion Frameworks

### AIDA (Attention → Interest → Desire → Action)

```
HERO SECTION (Attention)
  └── H1: Bold promise that stops the scroll
  └── Subtitle: Expand the promise with specificity
  └── CTA: Single, clear action

SERVICES / FEATURES (Interest)
  └── H2: "What we offer" framed as benefits
  └── Each feature answers: "Why should I care?"
  └── Specifics > Generics ("24/7 support" > "Great support")

TESTIMONIALS / SOCIAL PROOF (Desire)
  └── H2: Trigger FOMO or aspiration
  └── Real names + roles + specific results
  └── "I increased my revenue by 40%" > "Great service"

CONTACT / CTA SECTION (Action)
  └── H2: Remove friction, address last objection
  └── CTA: Urgent but not desperate
  └── Trust signals: "No commitment" / "Reply in 24h"
```

### PAS (Problem → Agitation → Solution)

```
HERO (Problem)
  └── H1: Name the pain point directly
  └── "Tired of websites that don't convert?"

ABOUT / WHY US (Agitation)
  └── Intensify the problem with consequences
  └── "Every day without optimization costs you $X in lost leads"

SERVICES (Solution)
  └── Present your offering as THE answer
  └── "Our data-driven approach has generated 10,000+ leads"

CTA (Resolution)
  └── Make the solution feel inevitable
  └── "Start converting today — free consultation"
```

### Section-by-Section Copy Map

| Section      | Framework Stage                 | Goal              | Copy Style                          |
| ------------ | ------------------------------- | ----------------- | ----------------------------------- |
| Hero         | AIDA: Attention / PAS: Problem  | Stop the scroll   | Bold, concise, benefit-first        |
| About        | AIDA: Interest / PAS: Agitation | Build credibility | Storytelling, specific numbers      |
| Services     | AIDA: Interest / PAS: Solution  | Show value        | Benefits > Features, scannable      |
| Testimonials | AIDA: Desire                    | Social proof      | Authentic voices, specific results  |
| FAQ          | Objection handling              | Remove friction   | Conversational, reassuring          |
| Contact/CTA  | AIDA: Action                    | Convert           | Urgent, low-friction, trust signals |

## 2. Keyword Mapping

### Integration Rules

```
DO:
  ✓ H1 contains primary keyword (once, naturally)
  ✓ H2s contain secondary keywords
  ✓ First paragraph of each section includes a keyword
  ✓ Image alt texts use keyword variations
  ✓ CTA buttons include action + keyword ("Get Your Free SEO Audit")
  ✓ Meta title and description use primary keyword

DON'T:
  ✗ Same keyword more than 2x per section
  ✗ Keyword in every sentence (stuffing)
  ✗ Sacrificing readability for keywords
  ✗ Using keywords in error messages or micro-copy
  ✗ Forcing keywords into testimonials
```

### Keyword Distribution Template

```
Primary Keyword: "{main keyword}"
  → H1 (hero)
  → Meta title
  → First paragraph of hero
  → 1 anchor text in nav

Secondary Keywords: "{kw2}", "{kw3}", "{kw4}"
  → H2 of services section
  → H2 of about section
  → Image alt texts
  → FAQ questions

Long-tail Keywords: "{long-tail 1}", "{long-tail 2}"
  → Blog post titles (if applicable)
  → FAQ answers
  → Service descriptions
```

### Example: Hotel Landing Page

```
Primary: "hotel en Cusco"
  → H1: "El Hotel en Cusco con la Mejor Vista al Valle Sagrado"
  → Meta: "Hotel en Cusco | Habitaciones con Vista Panorámica | Hotel Costa del Inka"

Secondary: "habitaciones Cusco", "hotel valle sagrado", "alojamiento Cusco"
  → H2 Services: "Habitaciones en Cusco para Cada Tipo de Viajero"
  → H2 About: "Tu Alojamiento en el Corazón del Valle Sagrado"
  → Alt: "Habitación doble con vista al valle sagrado en Cusco"

Long-tail: "hotel con piscina en Cusco", "hotel cerca de Machu Picchu"
  → FAQ: "¿El hotel tiene piscina?" → "Sí, nuestra piscina climatizada..."
  → Service desc: "Base ideal para tu visita a Machu Picchu, a solo 1.5h"
```

## 3. Micro-copy & UX Writing

### CTA Button Copy

```
WEAK (Generic)          →  STRONG (Specific + Benefit)
"Submit"                →  "Send My Message"
"Click Here"            →  "Get My Free Quote"
"Learn More"            →  "See Room Prices"
"Contact Us"            →  "Book Your Stay"
"Download"              →  "Download the Free Guide"
"Sign Up"               →  "Start My Free Trial"
"Buy Now"               →  "Reserve at This Price"
```

### Form Labels & Placeholders

```html
<!-- WEAK -->
<label>Name</label>
<input placeholder="Enter name" />

<!-- STRONG -->
<label>Your name</label>
<input placeholder="Juan Pérez" />

<!-- WEAK -->
<label>Email</label>
<input placeholder="Enter email" />

<!-- STRONG -->
<label>Best email to reach you</label>
<input placeholder="juan@example.com" />

<!-- WEAK -->
<label>Message</label>
<textarea placeholder="Write your message"></textarea>

<!-- STRONG -->
<label>How can we help you?</label>
<textarea placeholder="Tell us about your project or question..."></textarea>
```

### Error Messages

```
WEAK (Technical)                    →  STRONG (Human + Fix)
"Invalid email"                     →  "That email doesn't look right — check for typos"
"Required field"                    →  "We need your name to personalize your experience"
"Min 10 characters"                 →  "Tell us a bit more — at least a couple of sentences"
"Server error"                      →  "Something went wrong on our end. Try again in a moment"
"Rate limited"                      →  "You're fast! Wait a moment before sending again"
"Network error"                     →  "Looks like you're offline. Check your connection"
```

### Success Messages

```
WEAK                                →  STRONG
"Form submitted"                    →  "Message sent! We'll reply within 24 hours ✓"
"Subscription confirmed"           →  "You're in! Check your inbox for a welcome gift 🎁"
"Booking confirmed"                →  "Room reserved! You'll get a confirmation email shortly"
```

### Help Text Under Fields

```html
<label>Phone number</label>
<input type="tel" />
<small>Optional — only if you prefer a call back</small>

<label>Budget range</label>
<select>
  ...
</select>
<small>This helps us recommend the right plan</small>
```

## 4. Tone of Voice (ToV)

### Detection Matrix

Determine ToV from the brand's visual identity (via `skill-visual-analyzer`):

| Visual Signal                                       | Detected Vibe           | Tone                | Example                                       |
| --------------------------------------------------- | ----------------------- | ------------------- | --------------------------------------------- |
| Dark colors, serif fonts, gold accents              | Luxury / Premium        | Formal, refined     | "Experience unparalleled elegance"            |
| Bright colors, rounded fonts, playful illustrations | Friendly / Approachable | Casual, warm        | "Hey! Let's build something awesome 🚀"       |
| Monospace, dark theme, minimal                      | Tech / Developer        | Technical, precise  | "Deploy performant landing pages in minutes"  |
| Earth tones, organic shapes, nature photos          | Wellness / Natural      | Calm, reassuring    | "Your space to breathe, rest, and reconnect"  |
| Bold colors, athletic imagery, sharp angles         | Energetic / Sports      | Dynamic, motivating | "Push your limits. Dominate the competition." |
| Pastels, clean lines, white-space heavy             | Minimalist / Modern     | Clean, concise      | "Simple by design. Powerful by nature."       |

### ToV Guidelines Template

```markdown
## Brand Voice: {Brand Name}

### We are:

- {Adjective 1} (e.g., "Professional but not stiff")
- {Adjective 2} (e.g., "Knowledgeable but not condescending")
- {Adjective 3} (e.g., "Enthusiastic but not aggressive")

### We are NOT:

- {Anti-adjective 1} (e.g., "Not corporate or bureaucratic")
- {Anti-adjective 2} (e.g., "Not salesy or pushy")

### Writing Rules:

- Sentences: {short/medium/long}
- Contractions: {yes/no}
- Emoji: {yes/sparingly/never}
- Humor: {yes/subtly/never}
- Technical terms: {use freely / explain simply / avoid}
- Person: {first "we" / third "the company"}
```

### Language Adaptation (ES/EN)

```
For Spanish landing pages:
  - Use formal "usted" for luxury/professional brands
  - Use informal "tú" for casual/friendly brands
  - Avoid anglicisms when a Spanish word exists
  - CTAs: use imperative mood ("Reserva ahora", "Descubre más")
  - Numbers: use dot for thousands, comma for decimals (1.000,00)

For English landing pages:
  - Default to "you" (always works)
  - Use active voice over passive
  - CTAs: use first-person ("Start My Trial" > "Start Your Trial")
  - Numbers: use comma for thousands, dot for decimals (1,000.00)
```

## 5. Full Page Copy Blueprint

```
HERO:
  Badge:      "{Social proof micro-text}" → "Trusted by 500+ clients"
  H1:         "{Primary keyword + bold promise}" (max 8 words)
  Subtitle:   "{Expand the promise with specificity}" (max 25 words)
  CTA Primary: "{Action verb + benefit}" → "Book Your Free Consultation"
  CTA Secondary: "{Lower commitment}" → "See Our Work"

ABOUT:
  H2:         "{Why us — framed as client benefit}"
  Paragraph:  "{Story: problem we saw → solution we built}" (3-4 sentences)
  Stats:      3 numbers → "{N}+ Projects", "{N}% Satisfaction", "{N} Years"

SERVICES:
  H2:         "{What we offer — with secondary keyword}"
  Per Service:
    Icon + Name
    Description (2 sentences: what it is + why it matters)
    Benefit bullet points (3 max)

TESTIMONIALS:
  H2:         "{Social proof header}" → "What Our Clients Say"
  Per Testimonial:
    Quote (1-3 sentences, specific results)
    Author name + role + company
    Star rating (if applicable)

FAQ:
  H2:         "{Overcome objections}" → "Common Questions"
  5-8 questions addressing:
    - Pricing / value
    - Process / timeline
    - Differentiator vs competition
    - Trust / guarantee
    - Logistics / next steps

CONTACT:
  H2:         "{Invite action — remove friction}"
  Subtitle:   "{Reassurance}" → "No commitment. Reply within 24h."
  Form labels: Conversational, benefit-oriented
  CTA:        "{Confident action}" → "Send My Message"
  Trust:      "🔒 Your data is safe. We never share it."
```

## Resources

- **[persuasion-frameworks.md](references/persuasion-frameworks.md)**: Deep-dive on AIDA, PAS, BAB, 4Ps, and StoryBrand with full landing page examples.
- **[microcopy-library.md](references/microcopy-library.md)**: Ready-to-use CTA buttons, error messages, success states, and form labels categorized by industry.
