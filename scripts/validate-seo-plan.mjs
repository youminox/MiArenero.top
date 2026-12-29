#!/usr/bin/env node
/**
 * Deep Anti-Cannibalization, Subtype, Image Cap & Drip Calendar Audit for MiArenero.top (280 articles)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

const EXPECTED_TOTAL = 280;
const EXPECTED_TX = 150;
const EXPECTED_INFO = 130;
const EXPECTED_INDEXED = 56;
const EXPECTED_VAULT = 224;
const EXPECTED_IMAGES = 20;
const VALID_SUBTYPES = new Set(["single-product", "brand", "product-type", "top-ranking", "vs-comparison"]);
const CLUSTERS = new Set([
  "areneros-madera-jardin",
  "areneros-plastico-conchas",
  "mesas-sensoriales-agua-arena",
  "cocinitas-barro-zonas-juego",
  "arena-infantil-silice-cinetica",
  "cubiertas-fundas-proteccion-arenero",
  "juguetes-excavadoras-accesorios-arena",
]);

const errors = [];
const slugs = new Set();
const keywords = new Set();
const titles = new Set();
const metas = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

const txItems = plan.filter((p) => p.type === "transactional");
const infoItems = plan.filter((p) => p.type === "informational");
const indexedItems = plan.filter((p) => p.seoStatus === "indexed");
const vaultItems = plan.filter((p) => p.seoStatus === "vault");
const imageItems = plan.filter((p) => p.requiresImage === true);

if (plan.length !== EXPECTED_TOTAL) errors.push(`Expected ${EXPECTED_TOTAL} total entries, found ${plan.length}`);
if (txItems.length !== EXPECTED_TX) errors.push(`Expected ${EXPECTED_TX} transactional, found ${txItems.length}`);
if (infoItems.length !== EXPECTED_INFO) errors.push(`Expected ${EXPECTED_INFO} informational, found ${infoItems.length}`);
if (indexedItems.length !== EXPECTED_INDEXED) errors.push(`Expected ${EXPECTED_INDEXED} indexed (20%), found ${indexedItems.length}`);
if (vaultItems.length !== EXPECTED_VAULT) errors.push(`Expected ${EXPECTED_VAULT} vault (80%), found ${vaultItems.length}`);
if (imageItems.length !== EXPECTED_IMAGES) errors.push(`Expected ${EXPECTED_IMAGES} requiresImage, found ${imageItems.length}`);

const indexedPerCluster = new Map();
const dailyCount = new Map();

for (const item of plan) {
  if (!CLUSTERS.has(item.cluster)) errors.push(`Invalid cluster ${item.cluster} in ${item.slug}`);
  if (!/^[a-z0-9-]+$/.test(item.slug)) errors.push(`Invalid slug format: ${item.slug}`);
  if (/(202[4-9]|203\d)/.test(item.slug)) errors.push(`Slug must be evergreen (no year): ${item.slug}`);

  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kw = String(item.primaryKeyword || "").trim().toLowerCase();
  if (!kw || keywords.has(kw)) errors.push(`Duplicate or empty primaryKeyword: "${kw}" (${item.slug})`);
  keywords.add(kw);

  const t = String(item.title || "").trim().toLowerCase();
  if (!t || titles.has(t)) errors.push(`Duplicate or empty title: "${item.title}"`);
  titles.add(t);

  const m = String(item.metaDescription || "").trim().toLowerCase();
  if (!m || metas.has(m)) errors.push(`Duplicate or empty metaDescription in ${item.slug}`);
  metas.add(m);

  if (item.type === "transactional") {
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype "${item.transactionalSubtype}" in ${item.slug}`);
    }
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 1) {
      errors.push(`Missing amazonBrandsModels in transactional ${item.slug}`);
    }
    if (item.minWords !== 1100) errors.push(`Expected minWords=1100 for TX ${item.slug}`);
  } else {
    if (item.transactionalSubtype !== null) errors.push(`INFO ${item.slug} must have transactionalSubtype=null`);
    if (item.requiresImage !== false) errors.push(`INFO ${item.slug} must have requiresImage=false`);
    if (item.uniqueVisualBrief !== null) errors.push(`INFO ${item.slug} must have uniqueVisualBrief=null`);
    if (item.minWords !== 850) errors.push(`Expected minWords=850 for INFO ${item.slug}`);
  }

  if (item.requiresImage) {
    if (item.type !== "transactional") errors.push(`requiresImage=true on non-TX ${item.slug}`);
    if (item.seoStatus !== "indexed") errors.push(`requiresImage=true must be Day-1 indexed: ${item.slug}`);
    if (!item.uniqueVisualBrief) errors.push(`Missing uniqueVisualBrief on ${item.slug}`);
  }

  if (item.seoStatus === "indexed") {
    indexedPerCluster.set(item.cluster, (indexedPerCluster.get(item.cluster) || 0) + 1);
  } else {
    dailyCount.set(item.releaseAt, (dailyCount.get(item.releaseAt) || 0) + 1);
  }

  for (const rel of item.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`${item.slug} references unknown relatedClusterSlug "${rel}"`);
    } else if (target.releaseAt > item.releaseAt) {
      errors.push(`${item.slug} (${item.releaseAt}) links to future vault ${rel} (${target.releaseAt})`);
    }
  }
}

for (const c of CLUSTERS) {
  const cnt = indexedPerCluster.get(c) || 0;
  if (cnt < 3) errors.push(`Cluster ${c} has only ${cnt} Day-1 indexed articles (< 3 min)`);
}

for (const [day, cnt] of dailyCount.entries()) {
  if (cnt > 3) errors.push(`Drip spike on ${day}: ${cnt} vault articles (max 3/day)`);
}

console.log("=== SEO PLAN VALIDATION (MiArenero.top) ===");
console.log(
  `Total: ${plan.length} | TX: ${txItems.length} | INFO: ${infoItems.length} | Indexed: ${indexedItems.length} | Vault: ${vaultItems.length} | Images: ${imageItems.length}`
);
console.log("Day-1 indexed per cluster:", Object.fromEntries(indexedPerCluster));
if (errors.length > 0) {
  console.error(`\nSEO PLAN VALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN VALIDATION PASSED (0 errors).");
