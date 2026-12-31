"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AMAZON_TAG_ES,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonTimestampEs,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  specs: string;
  queryES: string;
  queryUS: string;
  guideHref: string;
  guideLabel: string;
}

const FLAGSHIP_PRODUCTS: ShowcaseItem[] = [
  {
    id: "outsunny-118",
    badge: "Top Madera FSC",
    title: "Outsunny Arenero Madera 118×118 con Toldo UV",
    subtitle: "Techo regulable en altura que baja como tapa antigatos + 2 bancos plegables.",
    specs: "118×118 cm · 150–200 kg arena · 2–6 años",
    queryES: "Outsunny arenero madera techo ajustable 118x118",
    queryUS: "Outsunny wooden sandbox adjustable canopy cover",
    guideHref: "/mejores-areneros-infantiles-madera-jardin/",
    guideLabel: "Leer comparativa de madera",
  },
  {
    id: "little-tikes-turtle",
    badge: "Con Tapa Rígida",
    title: "Little Tikes Turtle Sandbox (Arenero Tortuga)",
    subtitle: "Caparazón encajable hermético antigatos e impermeable, listo para patio o terraza.",
    specs: "Polietileno UV · 70–90 kg arena · 1–6 años",
    queryES: "Little Tikes Turtle Sandbox arenero tortuga tapa",
    queryUS: "Little Tikes Turtle Sandbox with lid",
    guideHref: "/little-tikes-turtle-vs-step2-crabbie-sandbox/",
    guideLabel: "Ver análisis tortuga vs cangrejo",
  },
  {
    id: "step2-table",
    badge: "Ideal Terrazas",
    title: "Step2 Mesa de Agua y Arena Cascading Cove",
    subtitle: "Doble cubeta elevada con sombrilla y accesorios para balcones sin sobrecarga.",
    specs: "Agua + arena · 15–25 kg · <100 kg/m²",
    queryES: "Step2 mesa agua y arena infantil con sombrilla",
    queryUS: "Step2 Cascading Cove Sand and Water Table",
    guideHref: "/categoria/mesas-sensoriales-agua-arena/",
    guideLabel: "Ver mesas sensoriales",
  },
  {
    id: "kinetic-sand",
    badge: "Juego Interior",
    title: "Kinetic Sand Spin Master (Arena Cinética)",
    subtitle: "Arena moldeable hipoalergénica que no se seca ni ensucia para bandejas Montessori.",
    specs: "Sin gluten · Interior · +3 años",
    queryES: "Kinetic Sand Spin Master arena cinetica",
    queryUS: "Kinetic Sand Beach Sand Spin Master",
    guideHref: "/mejor-arena-cinetica-kits-moldeables-ninos/",
    guideLabel: "Guía de arena cinética",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveByQuery, setLiveByQuery] = useState<Record<string, AmazonLiveItem[]>>({});
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES") return;
    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: FLAGSHIP_PRODUCTS.map((p) => p.queryES),
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (!cancelled && res.live) {
        setLiveByQuery(res.searches);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [region]);

  const latestTimestamp = useMemo(() => {
    if (region !== "ES") return null;
    let latest: string | null = null;
    for (const p of FLAGSHIP_PRODUCTS) {
      const list = liveByQuery[p.queryES] || [];
      const item = list.find((i) => i.in_stock) || list[0];
      if (item?.price_display && item.fetched_at) {
        if (!latest || item.fetched_at > latest) latest = item.fetched_at;
      }
    }
    return formatAmazonTimestampEs(latest);
  }, [region, liveByQuery]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Selección Verificada · Amazon {region === "ES" ? "España" : "USA / Latam"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Modelos estrella para empezar hoy.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cuatro referencias reales que cubren los cuatro escenarios más buscados: arenero de
              madera con toldo para jardín, tortuga con tapa antigatos, mesa de agua y arena para
              terrazas y arena cinética moldeable para interior.
            </p>
          </div>
          <Link href="/calculadora-arena/" className="more">
            Calcular kilos de arena →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_PRODUCTS.map((item) => {
            const matches = region === "ES" ? liveByQuery[item.queryES] || [] : [];
            const live = matches.find((m) => m.in_stock) || matches[0] || null;
            const alternatives = matches.filter((m) => m.in_stock && m.asin !== live?.asin);
            const imgUrl =
              region === "ES" && live && !failedImgs[item.id]
                ? live.image_large_url || live.image_medium_url
                : null;
            const showLivePrice = Boolean(
              region === "ES" && live && live.price_display && !live.is_out_of_stock
            );
            const isOutOfStock = Boolean(region === "ES" && live?.is_out_of_stock);

            return (
              <article
                key={item.id}
                data-reveal=""
                className="flex flex-col justify-between rounded-[1.75rem] border border-[#100d0c]/14 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                <div>
                  {imgUrl && (
                    <a
                      href={live?.detail_page_url || undefined}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mb-4 flex h-40 w-full items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-3"
                    >
                      <img
                        src={imgUrl}
                        alt={live?.title || item.title}
                        loading="lazy"
                        onError={() =>
                          setFailedImgs((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    </a>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.badge}
                    </span>
                    {showLivePrice && live?.in_stock && (
                      <span className="inline-flex rounded-full bg-emerald-600/12 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    )}
                    {showLivePrice && live?.savings_percentage && live.savings_percentage > 0 && (
                      <span className="inline-flex rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        -{live.savings_percentage}%
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">{item.subtitle}</p>
                  <p className="mt-3 rounded-xl bg-[#f5ede7] px-3 py-1.5 font-mono text-[11px] font-bold text-[#100d0c]">
                    {item.specs}
                  </p>

                  {showLivePrice && live && (
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-xl font-black text-[#100d0c]">
                        {live.price_display}
                      </span>
                      {live.list_price_display && live.list_price_display !== live.price_display && (
                        <span className="text-xs font-semibold text-[#100d0c]/45 line-through">
                          {live.list_price_display}
                        </span>
                      )}
                    </div>
                  )}

                  {isOutOfStock && (
                    <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                      <p className="font-bold">⚠ Temporalmente sin stock</p>
                      {alternatives[0] && (
                        <a
                          href={alternatives[0].detail_page_url || undefined}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="mt-1 block truncate font-semibold text-[#c8101a] underline"
                        >
                          Alternativa en stock: {alternatives[0].title}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-2.5 border-t border-[#100d0c]/10 pt-4">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={live?.asin}
                    liveUrl={live?.detail_page_url || null}
                    regionOverride={region}
                    label="Ver en Amazon"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-all hover:bg-[#a90c15]"
                  />
                  <Link
                    href={item.guideHref}
                    className="block text-center font-mono text-[11px] font-bold text-[#0a2a9c] hover:underline"
                  >
                    {item.guideLabel} →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {latestTimestamp && (
          <p className="mt-5 font-mono text-[11px] text-[#100d0c]/60">
            Precios y disponibilidad de Amazon.es consultados el {latestTimestamp} (sujetos a
            cambios).
          </p>
        )}
      </div>
    </section>
  );
}
