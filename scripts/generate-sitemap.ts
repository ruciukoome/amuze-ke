// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
//
// Entries are derived from the real route map in src/App.tsx. Navbar labels are
// CMS-managed and never affect URLs, so renaming a nav item cannot desync this
// file. Only canonical, indexable routes belong here — redirect routes
// (/about/team, /services, legacy WordPress paths), admin/test/account routes
// and parameterised routes without a fixed public URL are excluded.

import { readdirSync, rmSync, writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://amusekenya.co.ke";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

// lastmod values carried over from the previously hand-maintained sitemap.
// Only add a value here when there is a real content-change date for the page.
const LASTMOD: Record<string, string> = {
  "/": "2026-04-12",
  "/programs": "2026-04-12",
  "/contact": "2026-04-12",
  "/gallery": "2026-04-12",
  "/announcements": "2026-04-12",
  "/about": "2026-04-12",
  "/camps/day-camps": "2026-04-12",
  "/camps/summer": "2026-04-12",
  "/camps/easter": "2026-04-12",
  "/camps/end-year": "2026-04-12",
  "/group-activities/parties": "2026-04-12",
  "/group-activities/team-building": "2026-04-12",
  "/programs/homeschooling": "2026-04-12",
  "/programs/school-experience": "2026-04-12",
  "/experiences/kenyan-experiences": "2026-04-12",
  "/blog": "2026-04-12",
  "/terms-and-conditions": "2026-04-12",
  "/privacy-policy": "2026-04-12",
};

const routes: SitemapEntry[] = [
  // Core pages
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/programs", changefreq: "weekly", priority: "0.9" },
  { path: "/camp", changefreq: "weekly", priority: "0.9" },
  { path: "/contact", changefreq: "monthly", priority: "0.8" },
  { path: "/gallery", changefreq: "weekly", priority: "0.7" },
  { path: "/announcements", changefreq: "daily", priority: "0.7" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },

  // Camps (/camps/mid-term/:period is expanded to its fixed periods)
  { path: "/camps/day-camps", changefreq: "weekly", priority: "0.9" },
  { path: "/camps/summer", changefreq: "weekly", priority: "0.9" },
  { path: "/camps/easter", changefreq: "weekly", priority: "0.8" },
  { path: "/camps/end-year", changefreq: "weekly", priority: "0.8" },
  { path: "/camps/mid-term/feb-march", changefreq: "weekly", priority: "0.7" },
  { path: "/camps/mid-term/may-june", changefreq: "weekly", priority: "0.7" },
  { path: "/camps/mid-term/october", changefreq: "weekly", priority: "0.7" },

  // Group activities
  { path: "/group-activities/parties", changefreq: "weekly", priority: "0.8" },
  { path: "/group-activities/team-building", changefreq: "weekly", priority: "0.8" },

  // Programmes & experiences (/programs/:programId — published detail pages)
  { path: "/programs/homeschooling", changefreq: "monthly", priority: "0.8" },
  { path: "/programs/school-experience", changefreq: "monthly", priority: "0.8" },
  { path: "/programs/little-forest", changefreq: "monthly", priority: "0.7" },
  { path: "/experiences/kenyan-experiences", changefreq: "monthly", priority: "0.7" },

  // Legal
  { path: "/terms-and-conditions", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
];

const entries: SitemapEntry[] = routes.map((e) => ({
  ...e,
  lastmod: LASTMOD[e.path],
}));

// Sitemap protocol caps a single file at 50,000 URLs (and 50MB uncompressed).
// We use a safer chunk size and emit a sitemap index once we exceed it.
const MAX_URLS_PER_SITEMAP = 45000;

function renderUrlset(items: SitemapEntry[]) {
  const urls = items.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

function renderIndex(files: string[]) {
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...files.map((f) => [`  <sitemap>`, `    <loc>${BASE_URL}/${f}</loc>`, `  </sitemap>`].join("\n")),
    `</sitemapindex>`,
  ].join("\n");
}

// Remove any chunk files from a previous run so stale URLs never linger.
for (const file of readdirSync(resolve("public"))) {
  if (/^sitemap-\d+\.xml$/.test(file)) rmSync(resolve("public", file));
}

if (entries.length <= MAX_URLS_PER_SITEMAP) {
  writeFileSync(resolve("public/sitemap.xml"), renderUrlset(entries) + "\n");
  console.log(`sitemap.xml written (${entries.length} entries)`);
} else {
  const chunks: SitemapEntry[][] = [];
  for (let i = 0; i < entries.length; i += MAX_URLS_PER_SITEMAP) {
    chunks.push(entries.slice(i, i + MAX_URLS_PER_SITEMAP));
  }

  const files = chunks.map((chunk, i) => {
    const name = `sitemap-${i + 1}.xml`;
    writeFileSync(resolve("public", name), renderUrlset(chunk) + "\n");
    return name;
  });

  // sitemap.xml stays the single entry point — now a sitemap index.
  writeFileSync(resolve("public/sitemap.xml"), renderIndex(files) + "\n");
  console.log(
    `sitemap.xml written as sitemap index (${files.length} sitemaps, ${entries.length} entries)`,
  );
}

