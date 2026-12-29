#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const existing = new Set(
  fs.existsSync(ARTICLES_DIR)
    ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
    : []
);

let completed = 0;
let pending = 0;
for (const item of plan) {
  if (existing.has(item.slug)) {
    item.status = "completed";
    completed++;
  } else {
    item.status = "pending";
    pending++;
  }
}

fs.writeFileSync(
  PLAN_PATH,
  "[\n" + plan.map((o) => JSON.stringify(o)).join(",\n") + "\n]\n",
  "utf8"
);
console.log(`Synced data/seo-plan.json -> completed: ${completed}/${plan.length} | pending: ${pending}`);
