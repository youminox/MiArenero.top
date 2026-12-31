"use client";

import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  partnerTag?: string;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  country: "ES";
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MEMORY_TTL_MS = 10 * 60 * 1000;
const NEGATIVE_TTL_MS = 3 * 60 * 1000;
const MAX_SEARCH_CHUNK = 6;
const MAX_ASIN_CHUNK = 10;

const itemCache = new Map<string, CacheEntry<AmazonLiveItem | null>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inflightRequests = new Map<string, Promise<void>>();

let globalUnavailableUntil = 0;

function readCache<T>(map: Map<string, CacheEntry<T>>, key: string): { hit: boolean; value?: T } {
  const entry = map.get(key);
  if (!entry) return { hit: false };
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return { hit: false };
  }
  return { hit: true, value: entry.value };
}

function normalizeQueryKey(q: string): string {
  return q.trim().replace(/\s+/g, " ").toLowerCase();
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function postBundleChunk(payload: {
  asins: string[];
  searchQueries: string[];
  variationAsin?: string;
  partnerTag: string;
}): Promise<void> {
  if (globalUnavailableUntil > Date.now()) return;

  const dedupeKey = JSON.stringify({
    a: [...payload.asins].sort(),
    q: [...payload.searchQueries].map(normalizeQueryKey).sort(),
    v: payload.variationAsin || "",
    t: payload.partnerTag,
  });

  const existing = inflightRequests.get(dedupeKey);
  if (existing) {
    await existing;
    return;
  }

  const reqPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6500);

      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: payload.partnerTag,
          asins: payload.asins,
          search_queries: payload.searchQueries,
          variation_asin: payload.variationAsin || undefined,
        }),
      });
      clearTimeout(timeoutId);

      if (!res.ok) return;
      const data = (await res.json().catch(() => null)) as
        | {
            ok?: boolean;
            live?: boolean;
            reason?: string;
            items?: Record<string, AmazonLiveItem>;
            searches?: Record<string, AmazonLiveItem[]>;
            dimensions?: string[];
            variations?: AmazonLiveVariation[];
          }
        | null;

      if (!data?.ok) return;

      if (data.reason === "AssociateNotEligible" || data.reason === "credentials_not_configured") {
        globalUnavailableUntil = Date.now() + NEGATIVE_TTL_MS;
      }

      const now = Date.now();
      const returnedItems = data.items || {};
      for (const asin of payload.asins) {
        const found = returnedItems[asin] || null;
        itemCache.set(`ES:${payload.partnerTag}:${asin}`, {
          value: found,
          expiresAt: now + (found ? MEMORY_TTL_MS : NEGATIVE_TTL_MS),
        });
      }

      const returnedSearches = data.searches || {};
      for (const q of payload.searchQueries) {
        const list = Array.isArray(returnedSearches[q]) ? returnedSearches[q] : [];
        searchCache.set(`ES:${payload.partnerTag}:${normalizeQueryKey(q)}`, {
          value: list,
          expiresAt: now + (list.length > 0 ? MEMORY_TTL_MS : NEGATIVE_TTL_MS),
        });
        for (const it of list) {
          if (it?.asin) {
            itemCache.set(`ES:${payload.partnerTag}:${it.asin}`, {
              value: it,
              expiresAt: now + MEMORY_TTL_MS,
            });
          }
        }
      }

      if (payload.variationAsin) {
        const vars = Array.isArray(data.variations) ? data.variations : [];
        const dims = Array.isArray(data.dimensions) ? data.dimensions : [];
        variationCache.set(`ES:${payload.partnerTag}:${payload.variationAsin}`, {
          value: { dimensions: dims, variations: vars },
          expiresAt: now + (vars.length > 0 ? MEMORY_TTL_MS : NEGATIVE_TTL_MS),
        });
      }
    } catch {
      // Fail silently — Strict Hybrid Mode falls back cleanly to non-price editorial cards
    } finally {
      inflightRequests.delete(dedupeKey);
    }
  })();

  inflightRequests.set(dedupeKey, reqPromise);
  await reqPromise;
}

export async function fetchAmazonBundle(
  request: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const partnerTag = (request.partnerTag || AMAZON_TAG_ES).trim().toLowerCase();

  const cleanAsins = Array.from(
    new Set(
      (request.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );

  const uniqueQueriesMap = new Map<string, string>();
  for (const rawQ of request.searchQueries || []) {
    const trimmed = String(rawQ || "").trim();
    if (!trimmed) continue;
    const norm = normalizeQueryKey(trimmed);
    if (!uniqueQueriesMap.has(norm)) uniqueQueriesMap.set(norm, trimmed);
  }
  const cleanQueries = Array.from(uniqueQueriesMap.values());

  const cleanVarAsin =
    request.variationAsin && ASIN_RE.test(request.variationAsin.trim().toUpperCase())
      ? request.variationAsin.trim().toUpperCase()
      : undefined;

  const missingAsins = cleanAsins.filter(
    (asin) => !readCache(itemCache, `ES:${partnerTag}:${asin}`).hit
  );
  const missingQueries = cleanQueries.filter(
    (q) => !readCache(searchCache, `ES:${partnerTag}:${normalizeQueryKey(q)}`).hit
  );
  const needVariations = Boolean(
    cleanVarAsin && !readCache(variationCache, `ES:${partnerTag}:${cleanVarAsin}`).hit
  );

  if (
    globalUnavailableUntil <= Date.now() &&
    (missingAsins.length > 0 || missingQueries.length > 0 || needVariations)
  ) {
    const asinChunks = chunkArray(missingAsins, MAX_ASIN_CHUNK);
    const queryChunks = chunkArray(missingQueries, MAX_SEARCH_CHUNK);
    const chunkCount = Math.max(asinChunks.length, queryChunks.length, needVariations ? 1 : 0);

    const tasks: Promise<void>[] = [];
    for (let i = 0; i < chunkCount; i++) {
      tasks.push(
        postBundleChunk({
          asins: asinChunks[i] || [],
          searchQueries: queryChunks[i] || [],
          variationAsin: i === 0 && needVariations ? cleanVarAsin : undefined,
          partnerTag,
        })
      );
    }
    await Promise.all(tasks);
  }

  const items: Record<string, AmazonLiveItem> = {};
  for (const asin of cleanAsins) {
    const cached = readCache(itemCache, `ES:${partnerTag}:${asin}`);
    if (cached.hit && cached.value) {
      items[asin] = cached.value;
    }
  }

  const searches: Record<string, AmazonLiveItem[]> = {};
  for (const q of cleanQueries) {
    const cached = readCache(searchCache, `ES:${partnerTag}:${normalizeQueryKey(q)}`);
    searches[q] = cached.hit && cached.value ? cached.value : [];
  }

  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];
  if (cleanVarAsin) {
    const cachedVar = readCache(variationCache, `ES:${partnerTag}:${cleanVarAsin}`);
    if (cachedVar.hit && cachedVar.value) {
      dimensions = cachedVar.value.dimensions;
      variations = cachedVar.value.variations;
    }
  }

  const live =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live,
    country: "ES",
    partner_tag: partnerTag,
    items,
    searches,
    dimensions,
    variations,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  const cleanAsin = asin.trim().toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) {
    return { dimensions: [], variations: [] };
  }
  const bundle = await fetchAmazonBundle({
    variationAsin: cleanAsin,
    partnerTag,
  });
  return {
    dimensions: bundle.dimensions,
    variations: bundle.variations,
  };
}

export function formatAmazonTimestampEs(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(d);
  } catch {
    return null;
  }
}
