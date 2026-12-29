import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description: `Conoce el equipo editorial de ${SITE_DOMAIN} y cómo investigamos y evaluamos areneros infantiles, mesas sensoriales, arenas certificadas, fundas y juguetes de jardín.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            E-E-A-T · Transparencia Editorial
          </span>
          <h1
            className="mt-4 font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(34px, 5vw, 60px)", lineHeight: 0.94 }}
          >
            Sobre nosotros y metodología.
          </h1>
          <p className="mt-4 text-base text-[#ece0d8]/82">
            {SITE_DOMAIN} es una publicación independiente en español dirigida a familias que desean
            diseñar zonas de juego exterior seguras, higiénicas y duraderas en jardines, patios y
            terrazas, bajo la titularidad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>
            .
          </p>
        </header>

        <div className="space-y-8 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10">
          <section className="space-y-3">
            <h2 className="ravel-h text-3xl">Cómo Investigamos y Evaluamos los Productos.</h2>
            <p className="text-base leading-relaxed text-[#100d0c]/88">
              Cada comparativa y análisis de producto publicado en {SITE_DOMAIN} sigue cinco
              criterios técnicos objetivos antes de recomendar un modelo disponible en Amazon España
              o Amazon USA/Latinoamérica:
            </p>
            <ul className="space-y-2.5 pt-2 text-base text-[#100d0c]/85">
              <li>
                <strong>1. Seguridad infantil y materiales certificados:</strong> priorizamos madera
                de abeto, pino o cedro con certificación FSC, cantos cepillados sin astillas,
                tratamientos al agua conformes a la norma EN 71-3, plásticos con filtro anti-UV sin
                BPA ni ftalatos y arena de sílice lavada libre de polvo respirable.
              </li>
              <li>
                <strong>2. Protección higiénica real:</strong> evaluamos el grado de estanqueidad
                del cierre (bancos abatibles, caparazones rígidos o fundas Oxford 600D con hebillas)
                frente a lluvia, hojas y acceso de gatos domésticos o callejeros.
              </li>
              <li>
                <strong>3. Dimensiones reales y capacidad de carga:</strong> calculamos los litros,
                kilos de arena seca y mojada y la carga en kg/m² para diferenciar claramente los
                modelos aptos para jardín de aquellos seguros en balcones y terrazas urbanas.
              </li>
              <li>
                <strong>4. Ergonomía por etapa de desarrollo:</strong> verificamos la altura de
                trabajo, estabilidad de patas y tamaño de piezas según edades (1–2, 3–5 y 6+ años).
              </li>
              <li>
                <strong>5. Contraste con opiniones reales verificadas:</strong> cruzamos las fichas
                oficiales de marcas como Outsunny, Gaspo, KidKraft, Plum, Step2, Little Tikes,
                Smoby, AquaPlay y Rolly Toys con reseñas de uso tras varias temporadas a la
                intemperie.
              </li>
            </ul>
          </section>

          <section className="space-y-3 border-t border-[#100d0c]/10 pt-6">
            <h2 className="ravel-h text-3xl">Independencia y Sostenibilidad.</h2>
            <p className="text-base leading-relaxed text-[#100d0c]/88">
              Nuestro proyecto se financia mediante enlaces de afiliado a Amazon y publicidad
              contextual. Ninguna marca paga por figurar en primer lugar ni condiciona nuestros
              puntos débiles o advertencias de seguridad. Si detectas una ficha desactualizada,
              escríbenos a{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
                {LEGAL_OWNER.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
