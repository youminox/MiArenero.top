"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import { CALCULATOR_PRESET_EVENT } from "@/lib/chat-constants";

type SandboxShape = "rect" | "oct" | "circle" | "table";
type SandKind = "silica" | "quartz" | "river" | "kinetic";
type CurrencyCode = "EUR" | "USD";

interface SandMeta {
  id: SandKind;
  name: string;
  densityKgPerL: number;
  pricePerKgEur: number;
  pricePerKgUsd: number;
  note: string;
  queryES: string;
  queryUS: string;
}

const SAND_TYPES: SandMeta[] = [
  {
    id: "silica",
    name: "Arena de sílice lavada infantil (EN 71)",
    densityKgPerL: 1.55,
    pricePerKgEur: 0.42,
    pricePerKgUsd: 0.36,
    note: "Grano redondeado 0,2–0,8 mm, lavada y libre de polvo. La opción más recomendada para exterior.",
    queryES: "arena de silice lavada para arenero infantil 25 kg",
    queryUS: "Quikrete Premium Play Sand 50 lb washed",
  },
  {
    id: "quartz",
    name: "Arena blanca fina de cuarzo sin polvo",
    densityKgPerL: 1.5,
    pricePerKgEur: 0.58,
    pricePerKgUsd: 0.48,
    note: "Muy limpia, tacto suave y color claro ideal para terrazas, conchas dobles y mesas sensoriales.",
    queryES: "arena blanca fina para arenero infantil sin polvo",
    queryUS: "US Silica Snow White Play Sand kids sandbox",
  },
  {
    id: "river",
    name: "Arena de río lavada y tamizada",
    densityKgPerL: 1.6,
    pricePerKgEur: 0.34,
    pricePerKgUsd: 0.3,
    note: "Gran cohesión al humedecerla (proporción 8:1) para castillos grandes y pistas de excavadoras.",
    queryES: "arena lavada juegos infantiles saco 25 kg",
    queryUS: "Sakrete Natural Play Sand washed 50 lb",
  },
  {
    id: "kinetic",
    name: "Arena cinética moldeable (interior / mesa)",
    densityKgPerL: 1.35,
    pricePerKgEur: 9.5,
    pricePerKgUsd: 9.0,
    note: "Pensada solo para bandejas pequeñas o mesas Montessori de interior (no para areneros grandes de jardín).",
    queryES: "Kinetic Sand Spin Master arena cinetica 1.36 kg",
    queryUS: "Kinetic Sand Beach Sand 3 lb Spin Master",
  },
];

const PRESETS = [
  {
    label: "Madera 120×120 (Outsunny/Gaspo)",
    shape: "rect" as SandboxShape,
    lengthCm: 120,
    widthCm: 120,
    depthCm: 18,
  },
  {
    label: "Patio 100×100 compacto",
    shape: "rect" as SandboxShape,
    lengthCm: 100,
    widthCm: 100,
    depthCm: 15,
  },
  {
    label: "Familiar 150×150 XXL",
    shape: "rect" as SandboxShape,
    lengthCm: 150,
    widthCm: 150,
    depthCm: 20,
  },
  {
    label: "Octogonal 140 cm (EXIT/Plum)",
    shape: "oct" as SandboxShape,
    lengthCm: 140,
    widthCm: 140,
    depthCm: 18,
  },
  {
    label: "Tortuga / Concha 96 cm",
    shape: "circle" as SandboxShape,
    lengthCm: 96,
    widthCm: 96,
    depthCm: 14,
  },
  {
    label: "Mesa Sensorial 80×55 cm",
    shape: "table" as SandboxShape,
    lengthCm: 80,
    widthCm: 55,
    depthCm: 10,
  },
];

export default function SandCalculator({ compactHeading = false }: { compactHeading?: boolean }) {
  const [shape, setShape] = useState<SandboxShape>("rect");
  const [lengthCm, setLengthCm] = useState<number>(120);
  const [widthCm, setWidthCm] = useState<number>(120);
  const [depthCm, setDepthCm] = useState<number>(18);
  const [sandKind, setSandKind] = useState<SandKind>("silica");
  const [addCompaction, setAddCompaction] = useState<boolean>(true);
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");
  const [includeFullKit, setIncludeFullKit] = useState<boolean>(true);

  useEffect(() => {
    const onPreset = (e: Event) => {
      const d = (
        e as CustomEvent<{
          shape?: SandboxShape;
          lengthCm?: number;
          widthCm?: number;
          depthCm?: number;
        }>
      ).detail;
      if (d?.shape) setShape(d.shape);
      if (typeof d?.lengthCm === "number") setLengthCm(d.lengthCm);
      if (typeof d?.widthCm === "number") setWidthCm(d.widthCm);
      if (typeof d?.depthCm === "number") setDepthCm(d.depthCm);
    };
    window.addEventListener(CALCULATOR_PRESET_EVENT, onPreset);
    return () => window.removeEventListener(CALCULATOR_PRESET_EVENT, onPreset);
  }, []);

  const sandMeta = useMemo(
    () => SAND_TYPES.find((s) => s.id === sandKind) || SAND_TYPES[0],
    [sandKind]
  );

  const calc = useMemo(() => {
    const L = Math.max(20, Math.min(400, Number(lengthCm) || 120));
    const W = Math.max(20, Math.min(400, Number(widthCm) || 120));
    const D = Math.max(4, Math.min(45, Number(depthCm) || 18));

    let areaM2 = 0;
    if (shape === "rect") {
      areaM2 = (L / 100) * (W / 100);
    } else if (shape === "table") {
      // Half of a dual water+sand table or ~75% interior basin area
      areaM2 = (L / 100) * (W / 100) * 0.72;
    } else if (shape === "circle") {
      const r = L / 200;
      areaM2 = Math.PI * r * r;
    } else {
      // Regular octagon inscribed in diameter L (flat-to-flat): area = 2*(sqrt(2)-1)*L^2 ≈ 0.8284 * L^2
      const dM = L / 100;
      areaM2 = 0.8284 * dM * dM;
    }

    const baseVolumeM3 = areaM2 * (D / 100);
    const factor = addCompaction ? 1.1 : 1.0;
    const volumeLiters = Math.round(baseVolumeM3 * 1000 * factor);
    const volumeM3 = volumeLiters / 1000;
    const kilosDry = Math.round(volumeLiters * sandMeta.densityKgPerL);
    const kilosWet = Math.round(kilosDry * 1.24);

    const bags25 = Math.max(1, Math.ceil(kilosDry / 25));
    const bags20 = Math.max(1, Math.ceil(kilosDry / 20));
    const bags15 = Math.max(1, Math.ceil(kilosDry / 15));
    const bags50lb = Math.max(1, Math.ceil(kilosDry / 22.68));

    // Structural load in kg/m² (wet sand + ~18 kg/m² structure)
    const loadKgPerM2Dry = Math.round(kilosDry / Math.max(0.15, areaM2) + 16);
    const loadKgPerM2Wet = Math.round(kilosWet / Math.max(0.15, areaM2) + 16);

    let terraceLevel: "safe" | "caution" | "garden-only" = "safe";
    if (loadKgPerM2Wet > 260) terraceLevel = "garden-only";
    else if (loadKgPerM2Wet > 175) terraceLevel = "caution";

    const sandCost = Math.round(
      kilosDry * (currency === "EUR" ? sandMeta.pricePerKgEur : sandMeta.pricePerKgUsd)
    );

    const structureCost =
      shape === "table"
        ? currency === "EUR"
          ? 85
          : 90
        : shape === "circle"
          ? currency === "EUR"
            ? 55
            : 60
          : L >= 140
            ? currency === "EUR"
              ? 149
              : 165
            : currency === "EUR"
              ? 95
              : 109;
    const coverAndLinerCost =
      shape === "table"
        ? currency === "EUR"
          ? 22
          : 25
        : currency === "EUR"
          ? 34
          : 38;

    const totalBudget = includeFullKit ? sandCost + structureCost + coverAndLinerCost : sandCost;

    return {
      areaM2,
      volumeLiters,
      volumeM3,
      kilosDry,
      kilosWet,
      bags25,
      bags20,
      bags15,
      bags50lb,
      loadKgPerM2Dry,
      loadKgPerM2Wet,
      terraceLevel,
      sandCost,
      structureCost,
      coverAndLinerCost,
      totalBudget,
    };
  }, [shape, lengthCm, widthCm, depthCm, sandMeta, addCompaction, currency, includeFullKit]);

  const sym = currency === "EUR" ? "€" : "$";

  return (
    <section
      id="calculadora"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#f6eee9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Calculadora Interactiva Gratuita · Kilos, Sacos y Presupuesto
            </span>
            {compactHeading ? (
              <h1 className="ravel-h mt-4 text-4xl sm:text-6xl">
                Calculadora de arena para arenero infantil.
              </h1>
            ) : (
              <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                Calcula tus kilos de arena y presupuesto.
              </h2>
            )}
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Introduce la forma, dimensiones interiores y profundidad recomendada según la edad.
              Obtendrás al instante los kilos exactos de arena, el número de sacos comerciales, el
              semáforo de peso en <strong>kg/m²</strong> para terrazas o balcones y el presupuesto
              estimado.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-black">
            <button
              type="button"
              onClick={() => setCurrency("EUR")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                currency === "EUR" ? "bg-[#100d0c] text-[#ece0d8]" : "text-[#100d0c]/70"
              }`}
            >
              🇪🇸 EUR (€)
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                currency === "USD" ? "bg-[#100d0c] text-[#ece0d8]" : "text-[#100d0c]/70"
              }`}
            >
              🌎 USD ($)
            </button>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="mt-7 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setShape(p.shape);
                setLengthCm(p.lengthCm);
                setWidthCm(p.widthCm);
                setDepthCm(p.depthCm);
              }}
              className="rounded-full border border-[#100d0c]/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Inputs Panel */}
          <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
            <div>
              <label className="block font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                1. Forma del arenero o mesa
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {[
                  { id: "rect", label: "Cuadrado / Rectangular" },
                  { id: "oct", label: "Octogonal / Hexagonal" },
                  { id: "circle", label: "Circular / Concha" },
                  { id: "table", label: "Mesa Sensorial" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShape(opt.id as SandboxShape)}
                    className={`rounded-2xl border px-3.5 py-3 text-left text-sm font-black transition-all ${
                      shape === opt.id
                        ? "border-[#c8101a] bg-[#c8101a] text-white"
                        : "border-[#100d0c]/15 bg-[#faf5f2] text-[#100d0c] hover:border-[#100d0c]/40"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-length"
                  className="block font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/75"
                >
                  {shape === "circle" || shape === "oct"
                    ? "Diámetro interior (cm)"
                    : "Largo interior (cm)"}
                </label>
                <input
                  id="calc-length"
                  type="number"
                  min={25}
                  max={400}
                  value={lengthCm}
                  onChange={(e) => setLengthCm(Number(e.target.value))}
                  className="mt-2 w-full rounded-2xl border border-[#100d0c]/20 bg-[#faf5f2] px-4 py-3 text-lg font-black text-[#100d0c] focus:border-[#c8101a] focus:outline-none"
                />
              </div>

              {(shape === "rect" || shape === "table") && (
                <div>
                  <label
                    htmlFor="calc-width"
                    className="block font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/75"
                  >
                    Ancho interior (cm)
                  </label>
                  <input
                    id="calc-width"
                    type="number"
                    min={25}
                    max={400}
                    value={widthCm}
                    onChange={(e) => setWidthCm(Number(e.target.value))}
                    className="mt-2 w-full rounded-2xl border border-[#100d0c]/20 bg-[#faf5f2] px-4 py-3 text-lg font-black text-[#100d0c] focus:border-[#c8101a] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="calc-depth"
                  className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/75"
                >
                  2. Profundidad de arena: <span className="text-[#c8101a]">{depthCm} cm</span>
                </label>
                <span className="text-xs font-semibold text-[#100d0c]/60">
                  {depthCm <= 12
                    ? "Mesa sensorial / 1–2 años"
                    : depthCm <= 20
                      ? "Estándar castillos (3–6 años)"
                      : "Excavación profunda"}
                </span>
              </div>
              <input
                id="calc-depth"
                type="range"
                min={6}
                max={35}
                value={depthCm}
                onChange={(e) => setDepthCm(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer accent-[#c8101a]"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-[#100d0c]/55">
                <span>6 cm</span>
                <span>15 cm</span>
                <span>20 cm</span>
                <span>35 cm</span>
              </div>
            </div>

            <div>
              <label
                htmlFor="calc-sand"
                className="block font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]"
              >
                3. Tipo de arena (densidad real)
              </label>
              <select
                id="calc-sand"
                value={sandKind}
                onChange={(e) => setSandKind(e.target.value as SandKind)}
                className="mt-2 w-full rounded-2xl border border-[#100d0c]/20 bg-[#faf5f2] px-4 py-3 text-sm font-black text-[#100d0c] focus:border-[#c8101a] focus:outline-none"
              >
                {SAND_TYPES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.densityKgPerL} kg/L)
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/70">{sandMeta.note}</p>
            </div>

            <div className="flex flex-wrap gap-4 border-t border-[#100d0c]/10 pt-4 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 font-bold text-[#100d0c]">
                <input
                  type="checkbox"
                  checked={addCompaction}
                  onChange={(e) => setAddCompaction(e.target.checked)}
                  className="h-4 w-4 accent-[#c8101a]"
                />
                <span>+10% margen de compactación</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 font-bold text-[#100d0c]">
                <input
                  type="checkbox"
                  checked={includeFullKit}
                  onChange={(e) => setIncludeFullKit(e.target.checked)}
                  className="h-4 w-4 accent-[#c8101a]"
                />
                <span>Incluir arenero + funda + geotextil en presupuesto</span>
              </label>
            </div>
          </div>

          {/* Results Panel */}
          <div className="flex flex-col justify-between space-y-6 rounded-[2rem] bg-[#100d0c] p-6 text-[#ece0d8] shadow-xl sm:p-8 lg:col-span-6">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff878e]">
                Resultado Calculado · Densidad {sandMeta.densityKgPerL} kg/L
              </p>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="font-mono text-[11px] uppercase text-[#ece0d8]/65">Arena necesaria</p>
                  <p className="mt-1 text-4xl font-black tracking-tight text-white">
                    {calc.kilosDry} <span className="text-lg text-[#ff878e]">kg</span>
                  </p>
                  <p className="mt-1 text-xs text-[#ece0d8]/65">
                    {calc.volumeLiters} litros ({calc.volumeM3.toFixed(2)} m³)
                  </p>
                </div>

                <div className="rounded-2xl bg-[#c8101a] p-4 text-white">
                  <p className="font-mono text-[11px] uppercase text-white/80">
                    Presupuesto estimado
                  </p>
                  <p className="mt-1 text-4xl font-black tracking-tight">
                    {sym}
                    {calc.totalBudget}
                  </p>
                  <p className="mt-1 text-xs text-white/85">
                    {includeFullKit
                      ? `Arena ${sym}${calc.sandCost} + Estructura ${sym}${calc.structureCost} + Prot. ${sym}${calc.coverAndLinerCost}`
                      : `Solo arena (${sandMeta.densityKgPerL} kg/L)`}
                  </p>
                </div>
              </div>

              {/* Bag counts */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl bg-white/6 p-3 text-center">
                  <p className="text-2xl font-black text-white">{calc.bags25}</p>
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/70">Sacos 25 kg</p>
                </div>
                <div className="rounded-xl bg-white/6 p-3 text-center">
                  <p className="text-2xl font-black text-white">{calc.bags20}</p>
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/70">Sacos 20 kg</p>
                </div>
                <div className="rounded-xl bg-white/6 p-3 text-center">
                  <p className="text-2xl font-black text-white">{calc.bags15}</p>
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/70">Sacos 15 kg</p>
                </div>
                <div className="rounded-xl bg-white/6 p-3 text-center">
                  <p className="text-2xl font-black text-white">{calc.bags50lb}</p>
                  <p className="font-mono text-[10px] uppercase text-[#ece0d8]/70">Sacos 50 lb</p>
                </div>
              </div>

              {/* Terrace Structural Load Gauge */}
              <div
                className={`mt-5 rounded-2xl border p-4 text-sm ${
                  calc.terraceLevel === "safe"
                    ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-100"
                    : calc.terraceLevel === "caution"
                      ? "border-amber-400/40 bg-amber-500/15 text-amber-100"
                      : "border-rose-400/45 bg-rose-500/15 text-rose-100"
                }`}
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider">
                  Carga en terraza/balcón: {calc.loadKgPerM2Dry} kg/m² seca · {calc.loadKgPerM2Wet}{" "}
                  kg/m² si se moja
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  {calc.terraceLevel === "safe"
                    ? "Apto para jardín, patio y terrazas estándar (carga moderada < 175 kg/m²). Usa siempre funda impermeable para evitar peso extra de lluvia."
                    : calc.terraceLevel === "caution"
                      ? "Ideal en jardín sobre tierra. En terrazas o balcones urbanos revisa el límite de sobrecarga (habitualmente 200 kg/m²) y no superes 15 cm de profundidad."
                      : "Recomendado solo para jardín en planta baja sobre suelo firme (> 260 kg/m² húmeda). Para balcón o ático elige una mesa sensorial o reduce profundidad a 12 cm."}
                </p>
              </div>
            </div>

            <div className="space-y-3 border-t border-white/12 pt-5">
              <div className="flex flex-wrap gap-3">
                <AmazonButton
                  queryES={sandMeta.queryES}
                  queryUS={sandMeta.queryUS}
                  label="Comprar sacos de arena"
                />
                <AmazonButton
                  queryES={
                    shape === "table"
                      ? "Step2 mesa agua y arena infantil"
                      : shape === "circle"
                        ? "Little Tikes Turtle Sandbox arenero con tapa"
                        : `arenero infantil madera con techo ${lengthCm}x${widthCm}`
                  }
                  queryUS={
                    shape === "table"
                      ? "Step2 Cascading Cove Sand and Water Table"
                      : shape === "circle"
                        ? "Little Tikes Turtle Sandbox with lid"
                        : "wooden kids sandbox with canopy cover"
                  }
                  label="Ver areneros compatibles"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-black text-white transition-all hover:bg-white/20"
                />
              </div>
              <p className="text-xs text-[#ece0d8]/65">
                ¿Necesitas malla geotextil o funda impermeable a medida? Consulta nuestras{" "}
                <Link
                  href="/categoria/cubiertas-fundas-proteccion-arenero/"
                  className="font-bold text-white underline"
                >
                  guías de cubiertas y drenaje
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
