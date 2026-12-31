import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelSandboxScrollFilm from "@/components/home/RavelSandboxScrollFilm";
import RavelSandboxShowcaseSection from "@/components/home/RavelSandboxShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import SandCalculator from "@/components/SandCalculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Areneros Infantiles, Mesas Sensoriales y Calculadora de Arena`,
  description:
    "Guía en español para familias interesadas en instalar areneros infantiles de madera y plástico, mesas sensoriales y zonas de juego en jardines, patios y terrazas. Incluye calculadora de kilos de arena y presupuesto con comparativas en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Areneros Infantiles, Mesas Sensoriales y Calculadora de Arena`,
    description:
      "Calcula cuántos kilos y sacos de arena necesita tu arenero infantil y compara modelos reales de madera, plástico, mesas sensoriales, fundas y juguetes en Amazon.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuántos kilos de arena necesita un arenero infantil estándar de 120×120 cm?",
    a: "Para llenar un arenero cuadrado de 120×120 cm hasta una profundidad cómoda de 15 a 18 cm con arena de sílice lavada (densidad ~1,55 kg/L) se necesitan entre 335 y 440 kg de arena, equivalentes a unos 14–18 sacos de 25 kg contando un 10% extra de compactación.",
  },
  {
    q: "¿Cómo evitar de forma definitiva que los gatos entren en el arenero de los niños?",
    a: "La única barrera 100% eficaz es cerrar el arenero después de cada sesión mediante bancos de madera abatibles convertibles en tapa rígida, caparazón encajable o una funda impermeable Oxford 600D bien tensada con cordón y hebillas cortaviento.",
  },
  {
    q: "¿Puedo instalar un arenero infantil con arena en una terraza o balcón urbano?",
    a: "Sí, siempre que controles el peso por metro cuadrado (la mayoría de terrazas admiten 200 kg/m² de sobrecarga de uso). Para balcones o áticos recomendamos mesas sensoriales de agua y arena o areneros tipo concha doble con menos de 14 cm de profundidad y tapa impermeable.",
  },
  {
    q: "¿Sirve la arena de obra o de playa para llenar el arenero de mis hijos?",
    a: "No. La arena de obra suele contener polvo fino de sílice cristalina respirable, cal y granos con aristas cortantes; y la arena de playa contiene sal, conchas afiladas y restos orgánicos. Utiliza siempre arena de sílice lavada y redondeada específica para parques infantiles con certificación EN 71.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Sandbox World Film (700svh) + Fixed Beach-Ball Rail */}
      <RavelSandboxScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Sand Trail Thread */}
      <RavelSandboxShowcaseSection />

      {/* 3. Interactive Sand Kilos, Bags, Load & Budget Calculator */}
      <SandCalculator />

      {/* 3.5. Live Amazon ES Flagship Sandbox & Sensory Showcase */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="comparativas-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas en
                  detalle de Outsunny, KidKraft, Little Tikes, Step2, AquaPlay, Plum, arena de
                  sílice lavada, fundas Oxford 600D y excavadoras Rolly Toys en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="inline-flex w-fit rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                      {item.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/72 line-clamp-3">
                      {item.metaDescription}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#c8101a]">
                      Leer análisis →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Seven Specialized Clusters */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura Temática · 7 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora cada rincón del jardín.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Desde areneros de madera con techo regulable hasta mesas sensoriales Montessori,
              cocinitas de barro exterior, arena de sílice certificada y excavadoras de asiento.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => {
              const activeCount = countByCluster.get(c.id) || 0;
              return (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl" aria-hidden="true">
                        {c.icon}
                      </span>
                      <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#100d0c]">
                        {activeCount} activas
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-black leading-tight tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a]">
                      {c.shortName}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                      {c.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-bold text-[#c8101a]">
                    Explorar categoría →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational Guides (Google Trends) */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Mantenimiento, Higiene y Actividades Montessori
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías prácticas para familias.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Ver todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-3xl border border-[#100d0c]/12 bg-white/90 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0a2a9c]/50 hover:shadow-lg"
                >
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase text-[#0a2a9c]">
                      Guía Práctica · {info.readTime}
                    </span>
                    <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] group-hover:text-[#0a2a9c]">
                      {info.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                      {info.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 font-mono text-xs font-bold text-[#0a2a9c]">
                    Leer guía →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T Methodology & Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-10 lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Metodología Editorial E-E-A-T
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] text-white sm:text-4xl">
              Cómo evaluamos cada arenero y mesa sensorial.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#ece0d8]/80">
              En <strong>{SITE_DOMAIN}</strong> contrastamos maderas certificadas FSC, barnices al
              agua seguros EN 71-3, capacidad real en kilos de arena, eficacia del cierre contra
              gatos y lluvia, resistencia UV del polietileno y opiniones verificadas de familias en
              Amazon España y USA/Latam.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/sobre-nosotros/" className="btn text-base">
                Nuestra metodología
              </Link>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="ravel-h text-3xl sm:text-5xl">Preguntas frecuentes.</h2>
            <div className="space-y-3 pt-2">
              {HOME_FAQS.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-2xl border border-[#100d0c]/15 bg-white p-5 open:border-[#c8101a]/50"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-[#100d0c]">
                    <span>{faq.q}</span>
                    <span className="text-[#c8101a] transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
