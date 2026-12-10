/** Reads the live CMS entries and writes the seed SQL file. Run with `bun run seed:cms`. */
import { readFileSync, writeFileSync } from "node:fs";
import { buildSeedSql, SavedRow, SEED_PAGES } from "./cms-seed";

const OUT = "supabase/legacy-sql/20261211_seed_cms_pages.sql";
const client = readFileSync("src/integrations/supabase/client.ts", "utf8");
const url = client.match(/https:\/\/[a-z0-9]+\.supabase\.co/)?.[0];
const key = client.match(/eyJ[\w.-]+/)?.[0];
if (!url || !key) throw new Error("Could not find the project address or public key in the database client file.");

const slugs = SEED_PAGES.map((p) => p.slug).join(",");
const response = await fetch(
  `${url}/rest/v1/content_items?select=slug,updated_at,metadata&content_type=eq.experience_page&slug=in.(${slugs})`,
  { headers: { apikey: key, Authorization: `Bearer ${key}` } },
);
if (!response.ok) throw new Error(`Could not read the saved pages (${response.status}). Nothing was written.`);
const rows = (await response.json()) as SavedRow[];

writeFileSync(OUT, buildSeedSql(rows, new Date().toISOString()));
for (const page of SEED_PAGES) {
  const row = rows.find((r) => r.slug === page.slug);
  console.log(`${page.slug}: ${row ? `update (last saved ${row.updated_at})` : "insert (no saved entry)"}`);
}
console.log(`Wrote ${OUT}`);
