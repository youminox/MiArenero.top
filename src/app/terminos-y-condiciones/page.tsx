import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description: `Condiciones de uso, propiedad intelectual y alcance informativo de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-5 sm:p-12 break-words">
        <span className="inline-flex rounded-full bg-[#100d0c] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
          Condiciones de Uso
        </span>
        <h1 className="ravel-h text-4xl sm:text-5xl">Términos y Condiciones.</h1>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          El acceso y uso del sitio web <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          ({LEGAL_OWNER.address}), implica la aceptación de estos términos de uso.
        </p>

        <h2 className="ravel-h pt-2 text-2xl">1. Carácter orientativo y seguridad infantil.</h2>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          Las guías de instalación, la calculadora de kilos de arena y los consejos de mantenimiento
          de {SITE_DOMAIN} tienen finalidad informativa. Las familias deben respetar siempre las
          instrucciones del fabricante de cada arenero, la supervisión adulta en menores y, en caso
          de instalar estructuras pesadas en terrazas o balcones, verificar la capacidad portante del
          edificio con un técnico cualificado.
        </p>

        <h2 className="ravel-h pt-2 text-2xl">2. Enlaces externos y precios.</h2>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          {SITE_DOMAIN} enlaza a tiendas de terceros como Amazon España y Amazon USA. No gestionamos
          pedidos, pagos, envíos ni devoluciones, los cuales corresponden exclusivamente al comercio
          donde se realiza la compra.
        </p>

        <h2 className="ravel-h pt-2 text-2xl">3. Propiedad intelectual y contacto.</h2>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          Los textos, herramientas interactivas, ilustraciones y estructura editorial de {SITE_DOMAIN}{" "}
          son propiedad de {LEGAL_OWNER.name}. Para consultas o permisos, escribe a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
      </div>
    </section>
  );
}
