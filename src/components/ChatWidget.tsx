"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatRecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  highlight?: string | null;
  image_url?: string | null;
  url: string;
  region?: AmazonRegion;
  live?: boolean;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  fetched_at?: string | null;
}

interface ChatRecommendedArticle {
  slug: string;
  title: string;
  url?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
  recommended_articles?: ChatRecommendedArticle[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor especializado en areneros infantiles y zonas de juego exterior de MiArenero.top. Cuéntame si vas a instalarlo en jardín, patio o terraza, qué edad tienen tus peques o las medidas del espacio, y te ayudo a calcular kilos de arena, evitar gatos y elegir el mejor modelo en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Cuántos sacos de 25 kg necesito para un arenero de 120x120 cm?",
  "¿Arenero de madera con toldo o mesa sensorial para una terraza pequeña?",
  "¿Cómo evito que los gatos entren en el arenero infantil del jardín?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("miarenero-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [failedProductImgs, setFailedProductImgs] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("miarenero_visitor_id");
      if (!vid) {
        vid = `ma-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("miarenero_visitor_id", vid);
      }
      setVisitorId(vid);
      const savedSess = localStorage.getItem("miarenero_chat_session_id");
      if (savedSess) setSessionId(savedSess);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const currentRegion = detectUserAmazonRegion();
    setRegion(currentRegion);
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) {
          setSessionId(data.session_id);
          try {
            localStorage.setItem("miarenero_chat_session_id", data.session_id);
          } catch {
            // ignore
          }
        }
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        const recArticles = Array.isArray(data.recommended_articles)
          ? (data.recommended_articles as ChatRecommendedArticle[])
          : [];

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
            recommended_articles: recArticles,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestra Calculadora de Arena en MiArenero.top/calculadora-arena/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, prueba nuestra Calculadora de Arena en MiArenero.top/calculadora-arena/ para estimar sacos, kilos y presupuesto.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor experto de areneros infantiles y mesas sensoriales"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiArenero IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor Experto · MiArenero.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Areneros, mesas sensoriales e higiene ·{" "}
                {region === "ES" ? "Amazon España" : "Amazon USA/Latam"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#c8101a] text-white"
                        : "border border-[#100d0c]/10 bg-white text-[#100d0c]"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>

                {/* Visual Amazon Product Cards (Strict Hybrid Mode) */}
                {m.role === "assistant" &&
                  Array.isArray(m.recommended_products) &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pl-1 pr-2">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/60">
                        Productos recomendados en Amazon
                      </p>
                      {m.recommended_products.slice(0, 3).map((prod, pIdx) => {
                        const prodKey = `${idx}-${prod.id || prod.asin || pIdx}`;
                        const prodRegion = prod.region || region;
                        const isLiveEs =
                          prodRegion === "ES" &&
                          prod.live === true &&
                          Boolean(prod.price_display) &&
                          !prod.is_out_of_stock;
                        const showImage = Boolean(
                          prod.image_url && !failedProductImgs[prodKey]
                        );
                        const storeLabel =
                          prodRegion === "ES" ? "Ver en Amazon.es" : "Ver en Amazon.com";

                        return (
                          <div
                            key={prodKey}
                            className="flex items-start gap-3 rounded-2xl border border-[#100d0c]/12 bg-white p-3 shadow-xs transition-colors hover:border-[#c8101a]/50"
                          >
                            {showImage && prod.image_url && (
                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5"
                              >
                                <img
                                  src={prod.image_url}
                                  alt={prod.title}
                                  loading="lazy"
                                  onError={() =>
                                    setFailedProductImgs((prev) => ({
                                      ...prev,
                                      [prodKey]: true,
                                    }))
                                  }
                                  className="max-h-full max-w-full object-contain"
                                />
                              </a>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1">
                                {prod.badge && (
                                  <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                                    {prod.badge}
                                  </span>
                                )}
                                {isLiveEs && prod.in_stock && (
                                  <span className="rounded-full bg-emerald-600/12 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-800">
                                    ✓ En stock
                                  </span>
                                )}
                                {isLiveEs &&
                                  prod.savings_percentage &&
                                  prod.savings_percentage > 0 && (
                                    <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                      -{prod.savings_percentage}%
                                    </span>
                                  )}
                                {prodRegion === "ES" &&
                                  prod.live === true &&
                                  prod.is_out_of_stock && (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                                      Sin stock
                                    </span>
                                  )}
                              </div>

                              <p className="mt-1 line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                {prod.title}
                              </p>

                              {prod.highlight && (
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#100d0c]/65">
                                  {prod.highlight}
                                </p>
                              )}

                              {isLiveEs && prod.price_display && (
                                <div className="mt-1 flex items-baseline gap-1.5">
                                  <span className="font-mono text-sm font-black text-[#100d0c]">
                                    {prod.price_display}
                                  </span>
                                  {prod.list_price_display &&
                                    prod.list_price_display !== prod.price_display && (
                                      <span className="font-mono text-[10px] text-[#100d0c]/45 line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                </div>
                              )}

                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                              >
                                {storeLabel} →
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                {m.role === "assistant" &&
                  Array.isArray(m.recommended_articles) &&
                  m.recommended_articles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-1">
                      {m.recommended_articles.slice(0, 2).map((art) => (
                        <a
                          key={art.slug}
                          href={art.url || `/${art.slug}/`}
                          className="rounded-full border border-[#0a2a9c]/25 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0a2a9c] hover:bg-[#0a2a9c] hover:text-white"
                        >
                          📖 {art.title}
                        </a>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2 text-xs font-bold text-[#100d0c]/60">
                  Calculando kilos de arena y comparando modelos en Amazon...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Consulta medidas, sacos, gatos o modelos..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
