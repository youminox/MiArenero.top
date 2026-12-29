#!/usr/bin/env node
/**
 * Vault CLI Manager for MiArenero.top (fuxion.site ISR model)
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

const todayIso = new Date().toISOString().slice(0, 10);
const args = process.argv.slice(2);
const cmd = args[0] || "status";

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

function isPublished(item) {
  if (item.seoStatus === "indexed") return true;
  return item.seoStatus === "vault" && item.releaseAt && todayIso >= item.releaseAt;
}

if (cmd === "status") {
  const active = plan.filter(isPublished);
  const vault = plan.filter((p) => !isPublished(p));
  const byMonth = new Map();
  for (const v of vault) {
    const ym = (v.releaseAt || "unknown").slice(0, 7);
    byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
  }
  console.log(`=== VAULT STATUS (MiArenero.top · Today: ${todayIso}) ===`);
  console.log(`Total plan: ${plan.length} | Active now: ${active.length} | In vault: ${vault.length}`);
  console.log("Upcoming monthly releases:");
  for (const [ym, cnt] of Array.from(byMonth.entries()).sort()) {
    console.log(`  - ${ym}: ${cnt} artículos`);
  }
  process.exit(0);
}

if (cmd === "release") {
  const cntIdx = args.indexOf("--count");
  const count = cntIdx >= 0 ? Math.max(1, Number(args[cntIdx + 1]) || 1) : 5;
  const pendingVault = plan
    .filter((p) => !isPublished(p))
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const item of pendingVault) {
    item.seoStatus = "indexed";
    item.releaseAt = todayIso;
    const artFile = path.join(ARTICLES_DIR, `${item.slug}.json`);
    if (fs.existsSync(artFile)) {
      const art = JSON.parse(fs.readFileSync(artFile, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(artFile, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }

  fs.writeFileSync(
    PLAN_PATH,
    "[\n" + plan.map((o) => JSON.stringify(o)).join(",\n") + "\n]\n",
    "utf8"
  );
  if (fs.existsSync(INDEX_PATH)) {
    const idx = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
    const releasedSlugs = new Set(pendingVault.map((p) => p.slug));
    for (const row of idx) {
      if (releasedSlugs.has(row.slug)) {
        row.seoStatus = "indexed";
        row.releaseAt = todayIso;
        row.publishedAt = todayIso;
        row.updatedAt = todayIso;
      }
    }
    fs.writeFileSync(INDEX_PATH, JSON.stringify(idx) + "\n", "utf8");
  }
  console.log(`Released ${pendingVault.length} vault articles to active indexed (${todayIso}).`);
  process.exit(0);
}

console.error("Unknown command. Use: status | release --count N");
process.exit(1);
