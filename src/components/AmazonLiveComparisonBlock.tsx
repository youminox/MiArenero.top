"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct, TransactionalSubtype } from "@/lib/types";
import {
  AMAZON_TAG_ES,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatAmazonTimestampEs,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
  sectionId?: string;
  compact?: boolean;
  subtype?: TransactionalSubtype | null;
}

interface ResolvedProductState {
  liveItem: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonLiveVariation[];
  dimensions: string[];
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
  sectionId,
  compact = false,
  subtype = null,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [resolvedMap, setResolvedMap] = useState<Record<string, ResolvedProductState>>({});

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
    if (region !== "ES" || products.length === 0) return;

    let cancelled = false;
    const asins = products.map((p) => p.asinES).filter((a): a is string => Boolean(a));
    const searchQueries = products
      .filter((p) => !p.asinES && Boolean(p.queryES))
      .map((p) => p.queryES);
    const initialVarAsin = products[0]?.asinES;

    (async () => {
      const bundle = await fetchAmazonBundle({
        asins,
        searchQueries,
        variationAsin: initialVarAsin,
        partnerTag: AMAZON_TAG_ES,
      });

      if (cancelled || !bundle.live) return;

      const nextMap: Record<string, ResolvedProductState> = {};
      const asinsForVariations: { key: string; asin: string }[] = [];

      for (const prod of products) {
        let primary: AmazonLiveItem | null = null;
        let alternatives: AmazonLiveItem[] = [];

        if (prod.asinES && bundle.items[prod.asinES]) {
          primary = bundle.items[prod.asinES];
        } else if (prod.queryES && Array.isArray(bundle.searches[prod.queryES])) {
          const list = bundle.searches[prod.queryES];
          primary = list.find((it) => it.in_stock) || list[0] || null;
          alternatives = list.filter((it) => it.asin !== primary?.asin && it.in_stock);
        }

        const isInitialVar = Boolean(initialVarAsin && primary?.asin === initialVarAsin);
        nextMap[prod.name] = {
          liveItem: primary,
          alternatives,
          variations: isInitialVar ? bundle.variations : [],
          dimensions: isInitialVar ? bundle.dimensions : [],
        };

        if (primary?.asin && !isInitialVar && asinsForVariations.length < (subtype === "single-product" ? 2 : 1)) {
          asinsForVariations.push({ key: prod.name, asin: primary.asin });
        }
      }

      if (!cancelled) {
        setResolvedMap(nextMap);
      }

      // Fetch variations in background for primary resolved ASIN(s)
      for (const entry of asinsForVariations) {
        const varRes = await fetchAmazonVariations(entry.asin, AMAZON_TAG_ES);
        if (cancelled) return;
        if (varRes.variations.length > 1) {
          setResolvedMap((prev) => {
            const current = prev[entry.key];
            if (!current) return prev;
            return {
              ...prev,
              [entry.key]: {
                ...current,
                variations: varRes.variations,
                dimensions: varRes.dimensions,
              },
            };
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [region, products, subtype]);

  const { hasAnyLiveEs, latestFetchedAt } = useMemo(() => {
    if (region !== "ES") return { hasAnyLiveEs: false, latestFetchedAt: null as string | null };
    let found = false;
    let ts: string | null = null;
    for (const prod of products) {
      const item = resolvedMap[prod.name]?.liveItem;
      if (item && item.price_display) {
        found = true;
        if (!ts || (item.fetched_at && item.fetched_at > ts)) {
          ts = item.fetched_at;
        }
      }
    }
    return { hasAnyLiveEs: found, latestFetchedAt: ts };
  }, [region, products, resolvedMap]);

  const formattedUpdated = hasAnyLiveEs ? formatAmazonTimestampEs(latestFetchedAt) : null;
  const showToggle = products.length >= 2;

  return (
    <section id={sectionId} className="scroll-mt-28 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="ravel-h text-3xl sm:text-4xl">{heading}</h2>

        {showToggle && (
          <div
            role="tablist"
            aria-label="Cambiar vista de productos"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-black shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-6">
          {products.map((prod, idx) => {
            const state = resolvedMap[prod.name];
            return (
              <AmazonProductCard
                key={prod.name}
                product={prod}
                rankIndex={compact ? undefined : idx}
                compact={compact}
                region={region}
                liveItem={region === "ES" ? state?.liveItem || null : null}
                liveAlternatives={region === "ES" ? state?.alternatives || [] : []}
                variations={region === "ES" ? state?.variations || [] : []}
                variationDimensions={region === "ES" ? state?.dimensions || [] : []}
              />
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-[#100d0c] text-[#ece0d8]">
              <tr>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                  Especificaciones
                </th>
                {hasAnyLiveEs && (
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                    Amazon.es (Live)
                  </th>
                )}
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#100d0c]/10">
              {products.map((prod, idx) => {
                const live = region === "ES" ? resolvedMap[prod.name]?.liveItem || null : null;
                const imgUrl = live?.image_medium_url || live?.image_large_url || null;
                const showPrice = Boolean(
                  region === "ES" && live && live.price_display && !live.is_out_of_stock
                );

                return (
                  <tr key={prod.name} className="align-middle hover:bg-[#f7efe9]/70">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {imgUrl && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={imgUrl}
                              alt={live?.title || prod.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#100d0c] px-1.5 font-mono text-[10px] font-bold text-[#ece0d8]">
                              #{idx + 1}
                            </span>
                            {prod.badge && (
                              <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold text-[#0a2a9c]">
                      {prod.bestFor}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#100d0c]/80">
                      <div className="space-y-1">
                        {prod.dimensions && (
                          <p>
                            <span className="font-bold">Medidas:</span> {prod.dimensions}
                          </p>
                        )}
                        {prod.material && (
                          <p>
                            <span className="font-bold">Material:</span> {prod.material}
                          </p>
                        )}
                        {prod.sandCapacity && (
                          <p>
                            <span className="font-bold">Arena:</span> {prod.sandCapacity}
                          </p>
                        )}
                        {!prod.dimensions && !prod.material && prod.keySpecs?.[0] && (
                          <p>{prod.keySpecs[0]}</p>
                        )}
                      </div>
                    </td>

                    {hasAnyLiveEs && (
                      <td className="px-4 py-4">
                        {showPrice && live ? (
                          <div className="space-y-1">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-mono text-base font-black text-[#100d0c]">
                                {live.price_display}
                              </span>
                              {live.list_price_display &&
                                live.list_price_display !== live.price_display && (
                                  <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                                    {live.list_price_display}
                                  </span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {live.savings_percentage && live.savings_percentage > 0 && (
                                <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                  -{live.savings_percentage}%
                                </span>
                              )}
                              {live.in_stock && (
                                <span className="rounded-full bg-emerald-600/12 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                                  ✓ En stock
                                </span>
                              )}
                            </div>
                          </div>
                        ) : live?.is_out_of_stock ? (
                          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                            Sin stock
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-[#100d0c]/55">
                            Ver en Amazon.es
                          </span>
                        )}
                      </td>
                    )}

                    <td className="px-4 py-4">
                      <AmazonButton
                        queryES={prod.queryES}
                        queryUS={prod.queryUS}
                        asinES={live?.asin || prod.asinES}
                        asinUS={prod.asinUS}
                        liveUrl={live?.detail_page_url || null}
                        regionOverride={region}
                        label="Ver oferta"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-all hover:bg-[#a90c15]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {formattedUpdated && (
        <p className="font-mono text-[11px] text-[#100d0c]/60">
          Precios y disponibilidad verificados en Amazon.es el {formattedUpdated}. Los precios y el
          stock están sujetos a cambios en Amazon.
        </p>
      )}
    </section>
  );
}
