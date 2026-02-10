# Protocolo de Entrevista — Referencia Completa

## Banco de Preguntas por Categoría

### 🎯 Categoría: Negocio

```markdown
**¿Cuál es el objetivo principal de esta landing page?**
a) 💰 Vender un producto o servicio directamente
b) 📝 Capturar leads / registros (email, formulario)
c) 📢 Informar / mostrar portfolio o marca
d) 🎮 Promover descarga de app o juego
e) 🏢 Presentar empresa a inversores
f) Otro: \_\_\_

**¿Cuál es la acción #1 que quieres que el visitante haga?**
a) Comprar / Pagar
b) Registrarse / Suscribirse
c) Descargar algo
d) Contactar (formulario / WhatsApp)
e) Explorar catálogo
f) Otro: \_\_\_

**¿Quién es tu cliente ideal?**
a) Jóvenes (18-25) — redes sociales, mobile-first
b) Adultos jóvenes (25-35) — profesionales, tech-savvy
c) Profesionales/empresas (B2B)
d) Gamers / comunidad gaming
e) Público general — todas las edades
f) Otro: \_\_\_
```

### 🎨 Categoría: Diseño

```markdown
**¿Qué tono o personalidad tiene tu marca?**
a) 🎨 Moderno y minimalista — limpio, mucho espacio
b) 🔥 Energético y bold — colores vivos, acción
c) 💎 Elegante y premium — sofisticado, lujo
d) 🌿 Natural y calmado — orgánico, suave
e) 🎮 Tech / gaming / futurista — oscuro, neon
f) 🏥 Profesional / corporativo — confiable, serio
g) Otro: \_\_\_

**¿Tienes colores de marca definidos?**
a) Sí, estos: [proporcionar hex]
b) Tengo logo pero no paleta definida
c) No, quiero que propongas según el tono
d) Quiero un tema oscuro (dark mode)
e) Quiero un tema claro
```

### 📸 Categoría: Recursos / Assets

```markdown
**¿Qué imágenes/activos tienes disponibles?**
a) 📸 Fotos reales del producto/servicio — alta calidad
b) 📸 Fotos reales pero baja calidad
c) 🎨 Tengo logo + branding (manual de marca)
d) 🖼️ No tengo nada — usar stock / generar con IA
e) Otro: \_\_\_

**¿Tienes el contenido de texto listo?**
a) Sí, todo escrito y aprobado
b) Tengo ideas pero no el texto final
c) No, necesito que lo generes
```

### 🔌 Categoría: Integraciones

```markdown
**¿Necesitas alguna funcionalidad especial?**
a) 💳 Pagos online (Stripe, PayPal, MercadoPago)
b) 📧 Email marketing (newsletter, secuencias)
c) 📊 Analytics avanzado (GA4, Plausible)
d) 🔐 Login / autenticación de usuarios
e) 📝 CMS para editar contenido sin programar
f) 💬 Chat en vivo / WhatsApp button
g) No necesito integraciones extras
h) Otro: \_\_\_
```

---

## Reglas de Inferencia

Cuando el usuario NO da un dato explícitamente, intentar inferirlo:

| Dato Faltante     | Se Puede Inferir De...    | Ejemplo                                        |
| ----------------- | ------------------------- | ---------------------------------------------- |
| Tono de marca     | Industria + público       | Gaming → dark/futurista                        |
| Paleta de colores | Tono + industria          | Premium → navy/gold/white                      |
| Secciones         | Objetivo + industria      | E-commerce → hero, products, testimonials, CTA |
| Rendering         | Objetivo + interactividad | Landing estática → SSG                         |
| Islands framework | Nivel de interactividad   | Formulario simple → Vanilla JS, no framework   |
| Typography        | Tono                      | Gaming → bold sans-serif (Outfit)              |
| Image strategy    | Assets disponibles        | Sin fotos → Unsplash/IA + WebP                 |

### Regla de Oro de Inferencia

```
Toda inferencia DEBE ser:
1. Documentada en el manifest con "_inferred": true
2. Mencionada al usuario como "He asumido X porque Y. ¿Es correcto?"
3. Reversible — fácil de cambiar si el usuario corrige
```

---

## Selección de Preguntas

No siempre preguntar las 5. Seguir esta lógica:

```
DEFINIDO en prompt  → No preguntar
INFERIBLE           → Inferir y confirmar (no cuenta como pregunta)
INCIERTO + CRÍTICO  → Preguntar (🔴)
INCIERTO + OPCIONAL → Inferir o proponer default
```

### Ejemplo de Selección

```
PROMPT: "Crea una landing page dark para mi tienda de juegos indie.
         Tengo logo y screenshots de los juegos."

Análisis:
  ✅ Industria: Gaming / E-commerce indie
  ✅ Tono: Dark (explícito)
  ✅ Assets: Logo + screenshots (explícito)
  🔶 Paleta: Inferible → dark + neon accents (gaming)
  ❌ Objetivo: ¿Vender directamente o captar leads?    → PREGUNTAR
  ❌ Conversión: ¿CTA principal?                        → PREGUNTAR
  ❌ Integraciones: ¿Pagos? ¿Newsletter?                → PREGUNTAR

Resultado: Solo 3 preguntas necesarias (no 5)
```

---

## Template del Manifest con Ejemplo Completado

```json
{
  "$schema": "architecture-manifest",
  "version": "1.0",
  "project": {
    "name": "indie-game-store",
    "description": "Landing page para tienda de juegos indie",
    "industry": "gaming"
  },
  "business": {
    "objective": "sale",
    "target_audience": {
      "demographic": "gamers",
      "age_range": "18-35",
      "description": "Gamers indie que buscan títulos únicos",
      "_inferred": true
    },
    "conversion_goal": {
      "primary_cta": "Buy Now",
      "secondary_cta": "Wishlist",
      "kpi": "sales"
    }
  },
  "design": {
    "tone": "tech_gaming",
    "color_strategy": "dark",
    "brand_colors": {
      "primary": "#7c3aed",
      "secondary": "#06b6d4",
      "accent": "#22d3ee",
      "_inferred": true
    },
    "typography": {
      "heading_font": "Outfit",
      "body_font": "Inter",
      "_inferred": true
    }
  },
  "content": {
    "assets_available": "real_photos",
    "copy_ready": false,
    "sections": [
      "hero",
      "featured_games",
      "popular_games",
      "categories",
      "testimonials",
      "cta_banner",
      "footer"
    ]
  },
  "tech": {
    "rendering": "static",
    "framework": "astro",
    "styling": "tailwindcss",
    "islands": {
      "framework": "none",
      "components": []
    },
    "integrations": {
      "payments": "stripe",
      "email": "resend",
      "analytics": "plausible",
      "auth": null,
      "cms": null
    }
  }
}
```
