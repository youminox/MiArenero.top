import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description: `Información transparente sobre la participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon USA/Latinoamérica.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-5 sm:p-12 break-words">
        <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
          Cumplimiento Amazon Associates
        </span>
        <h1 className="ravel-h text-4xl sm:text-5xl">Aviso de Afiliados de Amazon.</h1>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          ({LEGAL_OWNER.address}), participa en el Programa de Afiliados de Amazon EU (España) y en
          el Amazon Services LLC Associates Program (Estados Unidos y Latinoamérica), programas de
          publicidad para afiliados diseñados para ofrecer a sitios web un modo de obtener
          comisiones mediante enlaces hacia <strong>Amazon.es</strong> y{" "}
          <strong>Amazon.com</strong>.
        </p>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          <strong>Declaración oficial:</strong> En calidad de Afiliado de Amazon, {SITE_DOMAIN}{" "}
          obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.
        </p>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          El uso de nuestros enlaces de afiliado (identificados con el atributo técnico{" "}
          <code>rel=&quot;nofollow sponsored&quot;</code>) <strong>no supone ningún coste adicional</strong>{" "}
          para el usuario: el precio final, los envíos Prime y las garantías de devolución son
          exactamente los mismos que ofrece Amazon directamente. Los precios y la disponibilidad
          mostrados en nuestras guías son orientativos y están sujetos al precio vigente en Amazon
          en el momento de la compra.
        </p>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          Para cualquier consulta sobre esta política, puedes escribir a{" "}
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
