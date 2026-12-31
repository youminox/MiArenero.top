"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  formatAmazonTimestampEs,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rankIndex?: number;
  compact?: boolean;
  region?: AmazonRegion;
  liveItem?: AmazonLiveItem | null;
  liveAlternatives?: AmazonLiveItem[];
  variations?: AmazonLiveVariation[];
  variationDimensions?: string[];
}

export default function AmazonProductCard({
  product,
  rankIndex,
  compact = false,
  region: regionProp,
  liveItem = null,
  liveAlternatives = [],
  variations = [],
  variationDimensions = [],
}: AmazonProductCardProps) {
  const [internalRegion, setInternalRegion] = useState<AmazonRegion>(regionProp || "ES");
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (regionProp) {
      setInternalRegion(regionProp);
      return;
    }
    setInternalRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setInternalRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionProp]);

  const region = regionProp || internalRegion;
  const isEsLive = region === "ES" && Boolean(liveItem);

  const selectedVariation = useMemo(() => {
    if (!isEsLive || !selectedVariationAsin || variations.length <= 1) return null;
    return variations.find((v) => v.asin === selectedVariationAsin) || null;
  }, [isEsLive, selectedVariationAsin, variations]);

  const activeImageUrl = isEsLive
    ? selectedVariation?.image_url ||
      liveItem?.image_large_url ||
      liveItem?.image_medium_url ||
      null
    : null;

  useEffect(() => {
    setImgFailed(false);
  }, [activeImageUrl]);

  const activeAsin = selectedVariation?.asin || liveItem?.asin || product.asinES;
  const activeLiveUrl = isEsLive
    ? selectedVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;
  const activePriceDisplay = isEsLive
    ? selectedVariation?.price_display ?? liveItem?.price_display ?? null
    : null;
  const activeListPriceDisplay = isEsLive
    ? selectedVariation?.list_price_display ?? liveItem?.list_price_display ?? null
    : null;
  const activeSavingsPct = isEsLive
    ? selectedVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;
  const activeInStock = isEsLive
    ? selectedVariation
      ? selectedVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;
  const activeOutOfStock = isEsLive
    ? selectedVariation
      ? selectedVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const showLivePriceBlock = Boolean(isEsLive && activePriceDisplay && !activeOutOfStock);
  const formattedUpdated = showLivePriceBlock
    ? formatAmazonTimestampEs(liveItem?.fetched_at)
    : null;

  const inStockAlternatives = useMemo(() => {
    if (!isEsLive || !activeOutOfStock) return [];
    return liveAlternatives
      .filter((alt) => alt.in_stock && alt.asin !== activeAsin)
      .slice(0, 2);
  }, [isEsLive, activeOutOfStock, liveAlternatives, activeAsin]);

  return (
    <article
      data-reveal=""
      className="group rounded-3xl border border-[#100d0c]/15 bg-white/90 p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/45 hover:shadow-xl sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* Live HD Amazon Product Image in Clean White Frame */}
        {activeImageUrl && !imgFailed && (
          <a
            href={activeLiveUrl || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/12 bg-white p-3 transition-transform duration-300 hover:scale-[1.02] sm:h-36 sm:w-36"
            aria-label={`Ver ${product.name} en Amazon.es`}
          >
            <img
              src={activeImageUrl}
              alt={liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rankIndex === "number" && (
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
                    #{rankIndex + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {showLivePriceBlock && activeInStock && (
                  <span className="inline-flex rounded-full bg-emerald-600/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
                {showLivePriceBlock && activeSavingsPct && activeSavingsPct > 0 && (
                  <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    -{activeSavingsPct}%
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c] sm:text-[26px]">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#0a2a9c]">
                Ideal para: {product.bestFor}
              </p>

              {/* Strict Hybrid Mode: Live Price ONLY in ES with live verified price_display */}
              {showLivePriceBlock && (
                <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                  <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                    {activePriceDisplay}
                  </span>
                  {activeListPriceDisplay && activeListPriceDisplay !== activePriceDisplay && (
                    <span className="text-sm font-semibold text-[#100d0c]/45 line-through">
                      {activeListPriceDisplay}
                    </span>
                  )}
                </div>
              )}
            </div>

            <AmazonButton
              queryES={product.queryES}
              queryUS={product.queryUS}
              asinES={activeAsin || product.asinES}
              asinUS={product.asinUS}
              liveUrl={activeLiveUrl}
              regionOverride={region}
              label="Ver en Amazon"
            />
          </div>
        </div>
      </div>

      {/* Out of Stock Amber Alert + Automatic In-Stock Alternatives */}
      {isEsLive && activeOutOfStock && (
        <div className="mt-4 rounded-2xl border border-amber-400/50 bg-amber-50 p-4">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-amber-900">
            ⚠ Temporalmente sin stock en Amazon.es
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-950/80">
            Este modelo aparece agotado ahora mismo en Amazon España. Puedes comprobar vendedores
            externos en el botón principal o valorar estas alternativas similares disponibles en stock:
          </p>

          {inStockAlternatives.length > 0 && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {inStockAlternatives.map((alt) => (
                <a
                  key={alt.asin}
                  href={alt.detail_page_url || undefined}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-amber-300/60 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                >
                  {(alt.image_medium_url || alt.image_large_url) && (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-[#100d0c]/10">
                      <img
                        src={alt.image_medium_url || alt.image_large_url || ""}
                        alt={alt.title || "Alternativa en stock"}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-black text-[#100d0c]">
                      {alt.title || alt.asin}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      {alt.price_display && (
                        <span className="font-mono text-xs font-bold text-[#c8101a]">
                          {alt.price_display}
                        </span>
                      )}
                      <span className="rounded-full bg-emerald-600/12 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Interactive GetVariations Selector (ES Live only when > 1 variation) */}
      {isEsLive && variations.length > 1 && (
        <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#faf6f3] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
            Opciones disponibles en Amazon.es
            {variationDimensions.length > 0 ? ` (${variationDimensions.join(" / ")})` : ""}:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {variations.slice(0, 6).map((v) => {
              const isSelected = (selectedVariation?.asin || activeAsin) === v.asin;
              return (
                <button
                  key={v.asin}
                  type="button"
                  onClick={() => setSelectedVariationAsin(v.asin)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                    isSelected
                      ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                      : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      v.is_out_of_stock ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                  />
                  <span>{v.label}</span>
                  {v.price_display && !v.is_out_of_stock && (
                    <span className="font-mono text-[11px] opacity-80">{v.price_display}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(product.dimensions || product.material || product.sandCapacity || product.ageRange) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.material && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Material: {product.material}
            </span>
          )}
          {product.dimensions && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Medidas: {product.dimensions}
            </span>
          )}
          {product.sandCapacity && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Arena: {product.sandCapacity}
            </span>
          )}
          {product.ageRange && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Edad: {product.ageRange}
            </span>
          )}
        </div>
      )}

      <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#100d0c]/12 bg-[#faf6f3] px-3 py-1 text-xs font-semibold text-[#100d0c]/80"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid gap-4 border-t border-[#100d0c]/10 pt-5 sm:grid-cols-2">
          {product.pros?.length > 0 && (
            <div className="rounded-2xl bg-[#0a2a9c]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                Puntos fuertes
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex gap-2">
                    <span className="font-black text-[#0a2a9c]">✓</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.cons?.length > 0 && (
            <div className="rounded-2xl bg-[#c8101a]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Aspectos a valorar
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.cons.map((con) => (
                  <li key={con} className="flex gap-2">
                    <span className="font-black text-[#c8101a]">–</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs text-[#100d0c]/60">
          {formattedUpdated
            ? `Precio y disponibilidad en Amazon.es actualizados el ${formattedUpdated} (sujeto a cambios).`
            : "Enlace directo geolocalizado · Consulta precio y disponibilidad actualizados en Amazon."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeAsin || product.asinES}
          asinUS={product.asinUS}
          liveUrl={activeLiveUrl}
          regionOverride={region}
          label="Comprobar oferta"
        />
      </div>
    </article>
  );
}
