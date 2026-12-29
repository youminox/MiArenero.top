#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiArenero.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `miarenero-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miarenero-images";
const TOKEN = process.env.MIARENERO_IMG_TOKEN || "miarenero-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level garden editorial framing showing complete wooden structure and lush lawn backdrop",
  "50mm three-quarter elevated patio perspective capturing shaded canopy and crisp wood grain",
  "85mm shallow depth-of-field close-up emphasizing clean rounded washed silica grains and colorful sand molds",
  "45-degree corner terrace angle displaying water-and-sand sensory table on porcelain outdoor tiles",
  "wide horizontal golden-hour backyard framing with stone pathway and warm garden border",
  "clean side-profile lifestyle composition emphasizing waterproof fabric tension and buckle fasteners",
  "tight editorial still life on cedar decking showing miniature excavator, metal buckets, and ergonomic scoops",
  "overhead 60-degree top-down flat-lay revealing dual water canals, locks, and bright floating boats",
  "low-angle kid-height view highlighting pirate ship wooden bow, steering wheel, and shaded awning",
  "soft morning architectural backyard framing featuring mud kitchen with stainless sink bowl and wooden shelves",
];

const LIGHTINGS = [
  "crisp early morning Mediterranean garden sunlight with gentle leaf shadows",
  "warm late-afternoon golden-hour sunbeams highlighting cedar wood and golden silica sand",
  "bright overcast spring daylight providing even clean colors without harsh glare",
  "soft dappled shade beneath a garden pergola with warm bounced light",
  "high-key coastal terrace morning light accentuating cobalt blue water reflections",
  "warm late-summer amber sun glazing natural wood and stone patio pavers",
  "diffused clear midday patio shade with crisp natural texture contrast",
];

const SETTINGS = [
  "sunlit Mediterranean family garden with trimmed green grass, lavender bushes, and wooden fence",
  "modern Spanish apartment terrace with warm terracotta tiles, potted olive tree, and shade sail",
  "cozy suburban stone courtyard patio bordered by wooden planters and climbing jasmine",
  "bright Nordic-inspired backyard play corner on smooth cedar decking next to stepping stones",
  "tidy grass backyard lawn beside a whitewashed stucco garden wall and citrus tree",
  "sun-dappled country house garden with gravel path, herbs, and low timber edging",
  "bright minimalist urban balcony corner with wood-slat privacy screen and soft outdoor rug",
  "spacious family lawn under a leafy pergola with wooden garden bench in soft bokeh",
  "clean stone-paved patio next to a wooden shed and neatly stacked terracotta pots",
  "cheerful backyard Montessori play zone with stepping logs and small vegetable raised bed",
];

const PALETTES = [
  "natural honey cedar wood, cream-and-cobalt striped canopy, warm ivory sand, fresh garden green",
  "terracotta patio tones, deep cobalt blue water tray, sunlit ochre sand, crisp white accents",
  "weathered gray Nordic pine, soft sage foliage, bright crimson bucket accent, pale quartz sand",
  "matte charcoal waterproof Oxford cover, warm oak wood trim, sandstone pavers, soft morning sky",
  "vibrant marine turquoise shell plastic, golden washed sand, sunlit grass green, cream backdrop",
  "warm birch wood Montessori table, pastel translucent sensory bins, natural linen and ivory sand",
  "classic forest green molded turtle shell, warm beige silica sand, bright red spade, sunlit lawn",
  "heavy-duty construction yellow excavator, rugged matte black tracks, golden sand mound, timber wall",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-miarenero-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Image API error for ${item.slug} (HTTP ${res.status}): ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const compressed = await compressUnderLimit(rawBuf, outPath);
  if (compressed.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${compressed.bytes} B)`);
  }

  const entry = {
    slug: item.slug,
    cluster: item.cluster,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    outputFormat: "webp",
    width: compressed.width,
    height: compressed.height,
    bytes: compressed.bytes,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedList.findIndex((u) => u.slug === item.slug);
  if (existingIdx >= 0) usedList[existingIdx] = entry;
  else usedList.push(entry);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp -> ${(compressed.bytes / 1024).toFixed(1)} KB (${compressed.width}x${compressed.height}, q=${compressed.quality})`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const slugFlag = args.indexOf("--slug");
  const allFlag = args.includes("--all-required");

  if (slugFlag === -1 && !allFlag) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
    process.exit(1);
  }

  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${required.length} requiresImage items (> ${MAX_TOTAL_IMAGES} cap).`);
  }

  const usedList = loadUsedPrompts();

  if (slugFlag >= 0) {
    const targetSlug = args[slugFlag + 1];
    const idx = required.findIndex((r) => r.slug === targetSlug);
    if (idx === -1) {
      throw new Error(`Slug "${targetSlug}" is not in the 20 requiresImage transactional items.`);
    }
    await generateOne(required[idx], idx, usedList);
    return;
  }

  for (let i = 0; i < required.length; i++) {
    await generateOne(required[i], i, usedList);
  }
  console.log(`ALL REQUIRED IMAGES COMPLETE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP < 100 KB.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
