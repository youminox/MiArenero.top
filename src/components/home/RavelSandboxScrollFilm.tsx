"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator } from "@/lib/chat-constants";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a 16:9 tactile outdoor sandbox scroll film frame (1600x900 virtual coords)
 * adapted from the 5-act Ravel specification to MiArenero.top:
 * 0-3.5s: Cream sand hills, wooden scoop & rolling crimson beach ball trailing a red groove
 * 3.5-6.2s: Deep cobalt sensory water-table waves (#0a2a9c) with floating boats ("Cobalto.")
 * 6.2-9.2s: Warm ochre golden washed-silica dunes (#7a4a00) with castles & mini excavator ("Arena.")
 * 9.2-12.2s: Rapid camera pullback revealing FSC cedar planks, folding benches & UV canopy ("Espera.")
 * 12.2-15.0s: Warm family garden reveal with wooden sandbox, canopy & three kids playing ("Un rincón / vivo.")
 */
function renderSandboxSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // Soft sunlit clouds & warm horizon glow
  ctx.save();
  ctx.globalAlpha = 0.28 * (1 - pPullback * 0.65);
  const sunX = 1180 - t * 24;
  const sunY = 175 + Math.sin(t * 0.35) * 18;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 260);
  sunGrad.addColorStop(0, "rgba(255, 244, 214, 0.95)");
  sunGrad.addColorStop(1, "rgba(255, 244, 214, 0)");
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 260, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.45)";
  for (let c = 0; c < 4; c++) {
    const cx = ((c * 430 + 220 - t * 18) % 1900) - 150;
    const cy = 120 + (c % 2) * 58;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 115, 28, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 68, cy - 10, 74, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ACT 1: Cream sculptured sand hills with tactile rake grooves
  const hillsAlpha = 1 - seg(t, 3.0, 5.0);
  if (hillsAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha;

    // Back hill
    ctx.fillStyle = "#dfd0c5";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 535);
    ctx.bezierCurveTo(360, 410, 690, 595, 1080, 465);
    ctx.bezierCurveTo(1320, 390, 1480, 470, W, 440);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Front sculptural sand dune
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 625);
    ctx.bezierCurveTo(340, 500, 740, 725, 1150, 575);
    ctx.bezierCurveTo(1380, 495, 1510, 585, W, 550);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Tactile sand-rake grooves
    ctx.strokeStyle = "rgba(122, 74, 0, 0.14)";
    ctx.lineWidth = 3;
    for (let k = 0; k < 6; k++) {
      const yOff = 640 + k * 42;
      ctx.beginPath();
      ctx.moveTo(0, yOff);
      ctx.bezierCurveTo(390, yOff - 55, 810, yOff + 65, W, yOff - 25);
      ctx.stroke();
    }

    // Small wooden bucket & scoop silhouette on left hill
    const bx = 290 - t * 25;
    const by = 548;
    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(bx - 28, by);
    ctx.lineTo(bx + 28, by);
    ctx.lineTo(bx + 21, by + 48);
    ctx.lineTo(bx - 21, by + 48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bx, by + 2, 24, Math.PI, 0);
    ctx.stroke();

    ctx.restore();
  }

  // ACT 2: Cobalt Sensory Water Table Waves (#0a2a9c)
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveShift = (t - 2.2) * 105;

    // Deep wave layer
    ctx.fillStyle = "#081f75";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 40) {
      const y = 515 + Math.sin((x + waveShift) * 0.0085) * 52 + Math.cos(x * 0.003) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Bright cobalt crest
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 36) {
      const y = 585 + Math.sin((x - waveShift * 1.25) * 0.011) * 58;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Water ripples & floating toy boat
    ctx.strokeStyle = "rgba(236, 224, 216, 0.35)";
    ctx.lineWidth = 4;
    for (let r = 0; r < 5; r++) {
      const ry = 630 + r * 52;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 50) {
        const y = ry + Math.sin((x + waveShift * (0.7 + r * 0.15)) * 0.012) * 16;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Toy wooden boat riding wave crest on left
    const boatX = 430 + Math.sin(t * 2.2) * 28;
    const boatY = 548 + Math.sin((boatX - waveShift * 1.25) * 0.011) * 44;
    ctx.save();
    ctx.translate(boatX, boatY);
    ctx.rotate(Math.cos(t * 2.4) * 0.1);
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.lineTo(48, 0);
    ctx.lineTo(32, 24);
    ctx.lineTo(-32, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(38, -4);
    ctx.lineTo(0, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // ACT 3: Ochre / Butter Washed Silica Dunes & Sand Castles (#7a4a00)
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const shift = (t - 5.4) * 65;

    ctx.fillStyle = "#d9a94e";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 490);
    ctx.bezierCurveTo(420, 390 + Math.sin(shift * 0.02) * 20, 920, 620, W, 455);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#c48a2b";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 610);
    ctx.bezierCurveTo(460, 490, 980, 725, W, 565);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Sculpted sandcastle towers on right dune
    const cx = 1120;
    const cy = 585;
    ctx.fillStyle = "#7a4a00";
    ctx.fillRect(cx - 88, cy - 82, 54, 96);
    ctx.fillRect(cx - 26, cy - 118, 64, 132);
    ctx.fillRect(cx + 46, cy - 72, 50, 86);
    // Battlements
    for (let b = 0; b < 3; b++) {
      ctx.fillRect(cx - 26 + b * 24, cy - 132, 14, 14);
    }
    // Red flag on main castle tower
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 6, cy - 132);
    ctx.lineTo(cx + 6, cy - 178);
    ctx.stroke();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.moveTo(cx + 6, cy - 178);
    ctx.lineTo(cx + 44, cy - 165);
    ctx.lineTo(cx + 6, cy - 152);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Rolling Crimson Beach Ball + Continuous Red Groove Trail (Acts 1–3)
  const ballAlpha = 1 - seg(t, 8.6, 10.2);
  if (ballAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = ballAlpha;
    const prog = clamp(t / 9.2, 0, 1);
    const bx = 240 + prog * 1120;
    const by = 605 - Math.sin(prog * Math.PI * 2.5) * 140 - prog * 45;
    const radius = 58 - prog * 16;

    // Trailing red sand groove
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(110, 650);
    ctx.bezierCurveTo(bx * 0.42, 760, bx * 0.72, by + 135, bx, by);
    ctx.stroke();

    // Rolling beach ball
    ctx.translate(bx, by);
    ctx.rotate(prog * Math.PI * 5.2);
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 3.5;
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.arc(s * 9, 0, radius * 0.85, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ACT 4: Pullback into Wooden Sandbox Frame, Benches & Striped UV Canopy ("Espera.")
  if (pPullback > 0.01 && pReveal < 0.96) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal * 0.85);

    // Warm wooden cedar planks close-up background
    ctx.fillStyle = "#6e421f";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(16, 13, 12, 0.25)";
    ctx.lineWidth = 5;
    for (let y = 0; y < H; y += 72) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Layered sandbox cross-section (cream sand, cobalt water tray, golden silica)
    const boxScale = 1.15 - pPullback * 0.35;
    ctx.translate(W / 2, H / 2 + 40);
    ctx.scale(boxScale, boxScale);

    ctx.fillStyle = "#ece0d8";
    ctx.fillRect(-420, -180, 840, 120);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-420, -60, 840, 110);
    ctx.fillStyle = "#d9a94e";
    ctx.fillRect(-420, 50, 840, 130);

    // Outer cedar frame border
    ctx.strokeStyle = "#b0733b";
    ctx.lineWidth = 34;
    ctx.strokeRect(-420, -180, 840, 360);

    // Red ball resting on corner seat
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(385, -175, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ACT 5: Wide Warm Family Garden Reveal ("Un rincón / vivo.")
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    // Soft warm patio & sunlit garden lawn horizon
    ctx.fillStyle = "#dcd0c7";
    ctx.fillRect(0, 610, W, 290);

    // Stylized botanical garden bushes in muted warm tones
    ctx.fillStyle = "#c5baa8";
    ctx.beginPath();
    ctx.arc(210, 625, 135, Math.PI, 0);
    ctx.arc(365, 625, 105, Math.PI, 0);
    ctx.arc(1345, 625, 145, Math.PI, 0);
    ctx.arc(1495, 625, 110, Math.PI, 0);
    ctx.fill();

    // Central Wooden Sandbox with Adjustable Canopy & Benches
    const sx = W / 2;
    const sy = 595;

    // Canopy posts
    ctx.fillStyle = "#8a562b";
    ctx.fillRect(sx - 235, sy - 235, 20, 275);
    ctx.fillRect(sx + 215, sy - 235, 20, 275);

    // Striped UV canopy roof (cream & cobalt with crimson trim)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx - 275, sy - 195);
    ctx.lineTo(sx, sy - 285);
    ctx.lineTo(sx + 275, sy - 195);
    ctx.closePath();
    ctx.fillStyle = "#0a2a9c";
    ctx.fill();
    ctx.fillStyle = "#ece0d8";
    for (let st = -195; st <= 195; st += 78) {
      ctx.beginPath();
      ctx.moveTo(sx + st, sy - 205);
      ctx.lineTo(sx + st * 0.15, sy - 278);
      ctx.lineTo(sx + st + 34, sy - 205);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(sx - 275, sy - 195);
    ctx.lineTo(sx + 275, sy - 195);
    ctx.stroke();
    ctx.restore();

    // Sandbox interior golden silica sand mound
    ctx.fillStyle = "#e3b459";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 20, 220, 52, 0, Math.PI, 0);
    ctx.fill();

    // Wooden box walls & corner bench seats
    ctx.fillStyle = "#b0733b";
    ctx.fillRect(sx - 255, sy + 10, 510, 128);
    ctx.fillStyle = "#8a562b";
    ctx.fillRect(sx - 268, sy - 2, 536, 22);
    ctx.strokeStyle = "rgba(16,13,12,0.18)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx - 255, sy + 54);
    ctx.lineTo(sx + 255, sy + 54);
    ctx.moveTo(sx - 255, sy + 96);
    ctx.lineTo(sx + 255, sy + 96);
    ctx.stroke();

    // Three happy family/children silhouettes in cobalt, patterned sand & ochre around the sandbox
    const figures = [
      { x: sx - 175, y: sy - 12, shirt: "#0a2a9c", r: 28 },
      { x: sx, y: sy - 22, shirt: "#c8101a", r: 30 },
      { x: sx + 175, y: sy - 10, shirt: "#c48a2b", r: 28 },
    ];
    for (const f of figures) {
      ctx.fillStyle = f.shirt;
      ctx.beginPath();
      ctx.roundRect(f.x - 36, f.y + 12, 72, 68, 22);
      ctx.fill();
      ctx.fillStyle = "#100d0c";
      ctx.beginPath();
      ctx.arc(f.x, f.y - 20, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crimson beach ball resting next to the sandbox
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(sx + 335, sy + 115, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx + 335, sy + 115, 24, -0.8, 0.8);
    ctx.stroke();

    ctx.restore();
  }
}

interface OverlaySpec {
  id: string;
  times: [number, number, number, number];
}

const OVERLAYS: OverlaySpec[] = [
  { id: "s0", times: [-1, -0.5, 0.3, 0.55] },
  { id: "s1", times: [1.4, 1.65, 2.05, 2.25] },
  { id: "s2", times: [2.85, 3.1, 3.55, 3.75] },
  { id: "s3", times: [4.2, 4.32, 4.55, 4.68] },
  { id: "s4", times: [5.15, 5.5, 9, 10] },
];

export default function RavelSandboxScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const offscreen = document.createElement("canvas");
    offscreen.width = 1600;
    offscreen.height = 900;
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = Math.max(1, window.innerHeight);
    let cssW = window.innerWidth;
    let cssH = window.innerHeight;
    let isMobile = cssW <= 760 || cssH > cssW;

    let s = 0;
    let lastRenderedS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!canvas) return;
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      stageHeight = Math.max(1, cssH);
      isMobile = cssW <= 760 || cssH > cssW;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      lastRenderedS = -999;
    }

    function updateOverlays(curS: number) {
      for (const spec of OVERLAYS) {
        const el = document.getElementById(spec.id);
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = spec.times;
        const visible = curS >= inFrom && curS <= outTo;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(curS, inFrom + gap, inTo + gap));
          const b = seg(curS, outFrom, outTo);
          const yPct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${yPct.toFixed(2)}%)`;
        });

        const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
        fades.forEach((btn) => {
          const a = easeOutCubic(seg(curS, inFrom + 0.12, inTo + 0.12));
          const b = seg(curS, outFrom, outTo);
          btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        });
      }
    }

    function drawFrame(curS: number) {
      if (!ctx || !offCtx || !canvas) return;
      let filmTime = evalFilmTime(clamp(curS, 0, 6));
      if (reducedMotion) {
        if (curS < 0.9) filmTime = 0;
        else if (curS < 2.5) filmTime = 5.04;
        else if (curS < 4.0) filmTime = 7.62;
        else if (curS < 5.0) filmTime = 11.0;
        else filmTime = 15.0;
      }

      renderSandboxSceneToVirtual(offCtx, filmTime);

      const cw = canvas.width;
      const ch = canvas.height;
      const frameIdx = clamp(Math.round(filmTime * 24), 0, 360);
      const skyHex = getSkyColor(frameIdx);

      ctx.clearRect(0, 0, cw, ch);

      if (isMobile) {
        ctx.fillStyle = skyHex;
        ctx.fillRect(0, 0, cw, ch);
        const z = evalZoom(filmTime);
        const p = evalPan(filmTime);
        const drawW = cw / z;
        const drawH = drawW * (900 / 1600);
        const x = clamp(cw / 2 - p * drawW, cw - drawW, 0);
        const y = ch - drawH;
        ctx.drawImage(offscreen, x, y, drawW, drawH);

        const gradH = drawH * 0.13;
        const g = ctx.createLinearGradient(0, y, 0, y + gradH);
        g.addColorStop(0, skyHex);
        g.addColorStop(1, "rgba(228,217,212,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, y - 2, cw, gradH + 4);
      } else {
        const scale = Math.max(cw / 1600, ch / 900);
        const dw = 1600 * scale;
        const dh = 900 * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.drawImage(offscreen, dx, dy, dw, dh);
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        s = goal;
      } else {
        s += (goal - s) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - s) < 0.0003) s = goal;
      }

      if (Math.abs(s - lastRenderedS) > 0.0002) {
        lastRenderedS = s;

        window.dispatchEvent(new CustomEvent("miarenero-film-scroll", { detail: { s } }));

        if (railRef.current && ballRef.current) {
          const p = clamp(s / 6, 0, 1);
          const railH = Math.max(1, railRef.current.clientHeight - 22);
          ballRef.current.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(
            p * 900
          ).toFixed(1)}deg)`;
          railRef.current.style.opacity = s > 6.3 ? "0" : "1";
        }

        if (s <= 7.15) {
          drawFrame(s);
          updateOverlays(s);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Progress Rail with Rolling Beach Ball SVG */}
      <div className="ravel-rail" ref={railRef} aria-hidden="true">
        <div className="ravel-rail-line" />
        <div className="ravel-rail-ball" ref={ballRef}>
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path d="M5 7 Q12 10 19 7" fill="none" stroke="#7d070d" strokeWidth="1.4" />
            <path d="M3 12 Q12 16 21 12" fill="none" stroke="#7d070d" strokeWidth="1.4" />
            <path d="M5 17 Q12 13 19 17" fill="none" stroke="#7d070d" strokeWidth="1.4" />
            <path d="M9 2.5 Q12 12 9 21.5" fill="none" stroke="#7d070d" strokeWidth="1.4" />
            <path d="M15 2.5 Q12 12 15 21.5" fill="none" stroke="#7d070d" strokeWidth="1.4" />
          </svg>
        </div>
      </div>

      {/* 700svh Pinned Scroll-Scrubbed Sandbox Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Una pelota roja recorre colinas de arena crema, olas de agua cobalto y dunas doradas hasta revelar un jardín familiar con un arenero infantil de madera con toldo"
          />

          {/* s0: Opening */}
          <div id="s0" className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza con</span>
                </span>
                <span className="ln">
                  <span>un grano.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em" }}>
                <span className="ln">
                  <span>Zonas de juego infantil para jardín, patio y terraza.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt Water Beat */}
          <div id="s1" className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Agua fresca y canales en tu terraza.</span>
                </span>
              </p>
              <a href="#sensorial" className="more" data-fade="">
                Ver mesas de agua
              </a>
            </div>
          </div>

          {/* s2: Golden Silica Sand Beat */}
          <div id="s2" className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Arena.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Sílice lavada, limpia y suave al caer.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Pullback Beat */}
          <div id="s3" className="ravel-say">
            <p
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.9,
              }}
            >
              <span className="ln">
                <span>Espera.</span>
              </span>
            </p>
          </div>

          {/* s4: Final Reveal */}
          <div id="s4" className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-baseline justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Un rincón</span>
              </span>
              <span className="ln">
                <span>vivo.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute"
              style={{ left: "var(--pad)", bottom: "36px", maxWidth: "14em" }}
            >
              <span className="ln">
                <span>Todo un mundo sensorial en tu jardín o terraza.</span>
              </span>
            </p>

            <button
              type="button"
              onClick={() => scrollToCalculator()}
              className="ravel-say-s4-btn btn absolute"
              data-fade=""
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              Calcular kilos de arena
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
