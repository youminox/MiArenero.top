#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_FILE = path.join(ROOT, "data", "article-index.json");

fs.mkdirSync(path.dirname(INDEX_FILE), { recursive: true });
if (!fs.existsSync(ARTICLES_DIR)) {
  fs.writeFileSync(INDEX_FILE, "[]\n", "utf8");
  console.log("Rebuilt empty article-index.json (0 articles).");
  process.exit(0);
}

const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
const rows = [];

for (const f of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
  rows.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.transactionalSubtype ?? null,
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: art.wordCount || 0,
    requiresImage: Boolean(art.requiresImage),
    image: art.image || null,
    imageWidth: art.image ? art.imageWidth || 840 : null,
    imageHeight: art.image ? art.imageHeight || 560 : null,
    imageAlt: art.image ? art.imageAlt || art.title : null,
    readTime: art.readTime || `${Math.max(4, Math.ceil((art.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: art.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt: art.releaseAt || art.publishedAt || "2026-12-29",
    publishedAt: art.publishedAt || art.releaseAt || "2026-12-29",
    updatedAt: art.updatedAt || art.releaseAt || "2026-12-29",
  });
}

fs.writeFileSync(INDEX_FILE, JSON.stringify(rows) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${rows.length} articles.`);
