import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description: `Política de privacidad, cookies, Google AdSense y tratamiento de datos de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-5 sm:p-12 break-words">
        <span className="inline-flex rounded-full bg-[#100d0c] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
          Privacidad y Cookies
        </span>
        <h1 className="ravel-h text-4xl sm:text-5xl">Política de Privacidad.</h1>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          El titular y responsable del tratamiento de datos de <strong>{SITE_DOMAIN}</strong> es{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
            {LEGAL_OWNER.name}
          </Link>
          , con domicilio en {LEGAL_OWNER.address} y correo electrónico de contacto{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>

        <h2 className="ravel-h pt-2 text-2xl">1. Datos que recopilamos.</h2>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          {SITE_DOMAIN} no requiere registro ni solicita datos bancarios. Únicamente se procesan: (a)
          mensajes enviados voluntariamente al asistente de chat en línea (sin pedir datos personales
          sensibles), (b) preferencia local de tienda Amazon (España o USA/Latam) guardada en el
          navegador del usuario, y (c) métricas anónimas agregadas de interacción y clics hacia
          enlaces salientes de Amazon para mejorar nuestras guías.
        </p>

        <h2 className="ravel-h pt-2 text-2xl">2. Publicidad de Google AdSense y terceros.</h2>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          Este sitio utiliza Google AdSense para mostrar anuncios relevantes. Google y sus socios
          pueden emplear cookies para mostrar publicidad basada en visitas previas a este u otros
          sitios web. El usuario puede administrar o desactivar la personalización de anuncios desde
          la Configuración de Anuncios de Google o desde las preferencias de su navegador.
        </p>

        <h2 className="ravel-h pt-2 text-2xl">3. Derechos del usuario.</h2>
        <p className="text-base leading-relaxed text-[#100d0c]/88">
          Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada por
          correo o chat escribiendo directamente a{" "}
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
