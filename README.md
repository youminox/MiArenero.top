# MiArenero.top

Guía especializada en español dirigida a familias interesadas en instalar zonas de juegos infantiles en jardines, patios y terrazas. Incluye una portada interactiva basada en **Ravel Scroll Film** adaptada al universo de la arena, el agua y la madera FSC (escenario fijado por scroll a 60fps con curva monótona cúbica de Hermite, riel rotatorio con pelota playera SVG y trazo continuo carmesí auto-dibujable), una **Calculadora Interactiva de Kilos de Arena, Sacos, Carga en Terraza (`kg/m²`) y Presupuesto** y **280 artículos SEO verificados** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Calculadora de Arena y Presupuesto (`/calculadora-arena/` y Home `#calculadora`):** calcula volumen en litros y `m³`, kilos exactos (con densidad real `1,35–1,60 kg/L` y margen de compactación `+10%`), número de sacos (`15 kg`, `20 kg`, `25 kg`, `50 lb`), carga estructural en `kg/m²` (seca y mojada) para terrazas y balcones, y presupuesto estimado en EUR (`€`) y USD (`$`).
- **280 Artículos Únicos (0% Canibalización · 7 Clusters):**
  - **150 artículos transaccionales** (`14 top-ranking`, `77 single-product`, `30 product-type`, `12 brand`, `17 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **130 artículos informativos** basados en tendencias reales de búsqueda en español (cálculo de arena, prevención de gatos sin químicos, limpieza sin lejía, drenaje geotextil, lasur `EN 71-3`, actividades Montessori por edades, carga en terrazas y mantenimiento exterior) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **56 artículos activos el Día 1 (20% = 8 por cada cluster)** + **224 artículos en bóveda (80%)** liberándose automáticamente en goteo diario uniforme (`1–2`/día, `56`/mes = 20% mensual) durante 120 días en orden Round-Robin.
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global de Clics Amazon (`0 ms`):** conectado a Supabase (`miarenero-chat`, `miarenero_chat_clicks`) y gestionable desde `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página oficial del propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 280 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (280 artículos, 20 WebP `< 100 KB`, Amazon, click tracker, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
