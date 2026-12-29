import type { Metadata } from "next";
import Link from "next/link";
import SandCalculator from "@/components/SandCalculator";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Kilos de Arena y Presupuesto para Arenero Infantil`,
  description: `Calcula en segundos cuántos kilos y sacos de 15, 20 o 25 kg de arena necesita tu arenero infantil según dimensiones y profundidad, con carga kg/m² en terrazas y presupuesto estimado.`,
  alternates: { canonical: `${SITE_URL}/calculadora-arena/` },
};

export default function CalculadoraArenaPage() {
  return (
    <div className="bg-[#f6eee9] pt-20">
      <SandCalculator compactHeading />

      <section className="border-t border-[#100d0c]/10 bg-[#ece0d8] py-14">
        <div className="wrap max-w-4xl space-y-6">
          <h2 className="ravel-h text-3xl sm:text-4xl">
            Cómo interpretar los kilos de arena y la seguridad en terraza.
          </h2>
          <p className="text-base leading-relaxed text-[#100d0c]/85">
            La fórmula utilizada en <strong>{SITE_DOMAIN}</strong> multiplica el área interior real
            (rectangular, octogonal regular `0,8284 × D²`, circular `π × r²` o cubeta de mesa
            sensorial) por la profundidad útil en metros y por la densidad específica de cada arena
            (`1,55 kg/L` en arena de sílice lavada infantil seca). Activar el margen del 10% evita
            que el arenero quede demasiado bajo tras la primera semana de juego y compactación.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/categoria/arena-infantil-silice-cinetica/" className="btn text-base">
              Ver mejores arenas certificadas
            </Link>
            <Link href="/categoria/areneros-madera-jardin/" className="more self-center">
              Comparar areneros de madera
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
