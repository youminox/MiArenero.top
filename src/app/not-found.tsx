import Link from "next/link";
import { SITE_DOMAIN } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="flex min-h-[75vh] items-center bg-[#ece0d8] pt-24">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
          Error 404
        </span>
        <h1 className="ravel-h mt-4 text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="mt-4 text-base text-[#100d0c]/75">
          La guía o comparativa que buscas no existe o fue movida dentro de {SITE_DOMAIN}.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn">
            Volver a la portada
          </Link>
          <Link href="/calculadora-arena/" className="more self-center">
            Ir a la Calculadora de Arena
          </Link>
        </div>
      </div>
    </section>
  );
}
