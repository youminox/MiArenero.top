"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { scrollToCalculator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelSandboxShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(
          1
        )}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="areneros" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Sand Trail Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="showcase-inner">
        <h2 className="ravel-h" style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}>
          Dos mundos.
          <br />
          Un jardín real.
        </h2>

        {/* Row 1: Wooden Sandbox with UV Canopy */}
        <article id="madera" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 640 520"
              role="img"
              aria-label="Ilustración editorial de arenero infantil de madera con toldo UV y bancos abatibles"
              className="rounded-[2.2rem] bg-white/80 p-6 shadow-xl ring-1 ring-[#100d0c]/10"
            >
              <rect width="640" height="520" rx="32" fill="#f7efe9" />
              {/* Posts */}
              <rect x="128" y="128" width="20" height="260" rx="6" fill="#7a4a00" />
              <rect x="492" y="128" width="20" height="260" rx="6" fill="#7a4a00" />
              {/* Striped UV Canopy */}
              <polygon points="88,162 320,66 552,162" fill="#0a2a9c" />
              <polygon points="154,162 320,72 232,162" fill="#ece0d8" />
              <polygon points="310,162 320,72 388,162" fill="#ece0d8" />
              <polygon points="454,162 320,72 510,162" fill="#ece0d8" />
              <line x1="88" y1="162" x2="552" y2="162" stroke="#c8101a" strokeWidth="8" />
              {/* Golden Silica Sand Mound */}
              <ellipse cx="320" cy="340" rx="188" ry="44" fill="#d9a94e" />
              <path d="M242 332 L262 288 L286 332 Z" fill="#c48a2b" />
              <rect x="258" y="264" width="4" height="26" fill="#100d0c" />
              <polygon points="262,264 286,272 262,280" fill="#c8101a" />
              {/* Cedar Box & Convertible Benches */}
              <rect x="108" y="336" width="424" height="106" rx="10" fill="#b0733b" />
              <rect x="94" y="324" width="452" height="22" rx="6" fill="#8a562b" />
              <line x1="108" y1="376" x2="532" y2="376" stroke="#7a4a00" strokeWidth="3" />
              <line x1="108" y1="410" x2="532" y2="410" stroke="#7a4a00" strokeWidth="3" />
              {/* Spec pill */}
              <rect x="176" y="458" width="288" height="36" rx="18" fill="#100d0c" />
              <text
                x="320"
                y="481"
                textAnchor="middle"
                fill="#ece0d8"
                fontSize="14"
                fontWeight="900"
                fontFamily="monospace"
              >
                120×120 CM · TOLDO UV50+ · 180–240 KG
              </text>
            </svg>
          </div>

          <div className="row-copy">
            <h3>Madera FSC.</h3>
            <p>
              Areneros de abeto y cedro con toldo abatible UV50+, bancos que se pliegan como tapa
              hermética antigatos y drenaje geotextil para jardines y patios.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() =>
                  scrollToCalculator({ shape: "rect", lengthCm: 120, widthCm: 120, depthCm: 18 })
                }
                className="btn"
              >
                Calcular 120×120 cm
              </button>
              <Link href="/categoria/areneros-madera-jardin/" className="more">
                Ver comparativas de madera
              </Link>
            </div>
          </div>
        </article>

        {/* Row 2: Sensory Water & Sand Table */}
        <article id="sensorial" className="row">
          <div
            className="row-copy row-second-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>Sensorial.</h3>
            <p>
              Mesas elevadas de agua y arena, circuitos AquaPlay y estaciones Montessori con cubetas
              extraíbles para balcones y terrazas sin sobrecargar el forjado.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() =>
                  scrollToCalculator({ shape: "table", lengthCm: 80, widthCm: 55, depthCm: 10 })
                }
                className="btn"
              >
                Calcular mesa sensorial
              </button>
              <Link href="/categoria/mesas-sensoriales-agua-arena/" className="more">
                Explorar mesas sensoriales
              </Link>
            </div>
          </div>

          <div ref={visual2Ref} className="row-visual row-second-visual" style={{ order: 2 }}>
            <svg
              viewBox="0 0 640 520"
              role="img"
              aria-label="Ilustración editorial de mesa sensorial de agua y arena con sombrilla y canales"
              className="rounded-[2.2rem] bg-white/80 p-6 shadow-xl ring-1 ring-[#100d0c]/10"
            >
              <rect width="640" height="520" rx="32" fill="#f7efe9" />
              {/* Umbrella */}
              <rect x="314" y="96" width="12" height="190" fill="#100d0c" />
              <path d="M150 132 Q320 40 490 132 Z" fill="#c8101a" />
              <path d="M235 132 Q320 52 405 132 Z" fill="#ece0d8" />
              {/* Table Legs */}
              <rect x="148" y="300" width="24" height="142" rx="10" fill="#8a562b" />
              <rect x="468" y="300" width="24" height="142" rx="10" fill="#8a562b" />
              {/* Dual Basin Body */}
              <rect x="112" y="236" width="416" height="92" rx="22" fill="#100d0c" />
              {/* Left Water Basin */}
              <rect x="132" y="250" width="178" height="60" rx="14" fill="#0a2a9c" />
              <path
                d="M148 278 Q185 262 222 278 T296 278"
                fill="none"
                stroke="#ece0d8"
                strokeWidth="4"
              />
              {/* Right Sand Basin */}
              <rect x="330" y="250" width="178" height="60" rx="14" fill="#d9a94e" />
              <path d="M376 302 L404 264 L432 302 Z" fill="#7a4a00" />
              {/* Spec pill */}
              <rect x="166" y="458" width="308" height="36" rx="18" fill="#0a2a9c" />
              <text
                x="320"
                y="481"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="14"
                fontWeight="900"
                fontFamily="monospace"
              >
                AGUA + ARENA · 15–35 KG · APTO TERRAZA
              </text>
            </svg>
          </div>
        </article>
      </div>
    </section>
  );
}
