import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description: `Datos identificativos del titular legal y canales de contacto directo de ${SITE_DOMAIN} (${LEGAL_OWNER.name}, Lima, Peru).`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-5 sm:p-12 break-words">
        <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
          Identificación Legal y Contacto
        </span>
        <h1 className="ravel-h text-4xl sm:text-5xl">Aviso Legal y Contacto.</h1>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#f5ede7] p-5">
            <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">Propietario</p>
            <p className="mt-1 text-base font-black text-[#100d0c]">
              <Link href="/carlos-eden-lingan-borja/" className="underline">
                {LEGAL_OWNER.name}
              </Link>
            </p>
          </div>
          <div className="rounded-2xl bg-[#f5ede7] p-5">
            <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">Dominio</p>
            <p className="mt-1 text-base font-black text-[#100d0c]">{SITE_DOMAIN}</p>
          </div>
          <div className="rounded-2xl bg-[#f5ede7] p-5">
            <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">Domicilio</p>
            <p className="mt-1 text-base font-black text-[#100d0c]">{LEGAL_OWNER.address}</p>
          </div>
          <div className="rounded-2xl bg-[#f5ede7] p-5">
            <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">Correo electrónico</p>
            <p className="mt-1 text-base font-black text-[#0a2a9c]">
              <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
                {LEGAL_OWNER.email}
              </a>
            </p>
          </div>
        </div>

        <p className="text-base leading-relaxed text-[#100d0c]/88">
          Para sugerencias editoriales, reporte de errores en especificaciones de productos,
          consultas de prensa o cuestiones legales sobre {SITE_DOMAIN}, puedes escribirnos
          directamente a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.email}
          </a>
          . Respondemos habitualmente en un plazo de 24 a 72 horas laborables.
        </p>
      </div>
      </div>
    </section>
  );
}
