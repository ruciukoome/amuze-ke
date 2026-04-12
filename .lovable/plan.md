

# SEO Critical Fix Plan

## The Problem

The audit (31/100 score) identified these issues, in order of severity:

1. **Homepage returns blank HTML (Critical 0/10)** -- Google sees an empty `<div id="root"></div>` because the site is a client-side SPA. No meta title, no description, no content in the initial HTML. This is the root cause of most ranking failures.
2. **Inner pages have weak/missing SEO titles and descriptions (5/10)** -- Same JS-rendering problem; while `react-helmet-async` sets meta tags at runtime, crawlers that don't execute JS see nothing.
3. **No internal linking between pages (0/10)** -- Pages don't cross-link to each other (e.g., camp pages don't link to related programs, blog posts don't link to services).
4. **Content & blog missing (1/10)** -- Blog exists but has no posts targeting search queries like "benefits of outdoor play for children Kenya" or "what to do with kids this holiday Nairobi."
5. **Google Business Profile unverified (4/10)** -- External action, not code-related.

## What We Can Fix in Code

### 1. Server-Side Meta Tags in index.html (Fixes blank homepage for crawlers)

Since we can't add SSR to a Vite SPA, the pragmatic fix is to **bake essential meta tags directly into `index.html`** so crawlers always see them, even without JS execution:

- Add `<title>`, `<meta name="description">`, `<meta name="keywords">`, all Open Graph tags, and Twitter card tags directly in `<head>` of `index.html`
- SEOHead component continues to override these per-page for JS-capable browsers
- This ensures Google's initial crawl of `/` always gets meaningful content

### 2. Add a Noscript Fallback in index.html

Inside `<body>`, add a `<noscript>` block with core textual content:
- Business name, description, location, contact info
- Links to key pages (programs, camps, contact)
- This gives crawlers that don't execute JS actual indexable content

### 3. Fix OG Image URLs to Absolute Paths

Currently `ogImage` defaults to `/og-image.png` (relative). Change to `https://amusekenya.co.ke/og-image.png` in both `index.html` and `SEOHead.tsx`.

### 4. Add Internal Cross-Links Between Pages

Add a "Related Programs" or "You Might Also Like" section to key page components:
- **Each camp page** links to 2-3 other camps/programs
- **Programs overview** already links to individual programs (good)
- **Footer** -- add more structured links (camps section, programs section, experiences)
- **Homepage sections** -- ensure each section links to its detail page

Files to edit: `Footer.tsx`, individual camp/program page components (6-8 files)

### 5. Update Sitemap with Current Dates and Missing Pages

- Update all `<lastmod>` dates to `2026-04-12`
- Add any missing pages (e.g., `/about/team`, `/programs/little-forest`)
- Add blog post URLs dynamically (or at least the `/blog` page with a recent date)

### 6. Add FAQPage Structured Data to Homepage

Add FAQ schema markup in `index.html` targeting the exact search queries from the audit:
- "What ages are Amuse Kenya programs for?"
- "Where is Amuse Kenya located?"
- "What outdoor activities for kids in Nairobi?"
- "Holiday camps for children in Karura Forest"

### 7. Add LocalBusiness Schema

Add `LocalBusiness` structured data alongside the existing `Organization` schema in `index.html` -- this helps with local search ("kids outdoor camps Nairobi") and the Google 3-pack.

## Files Changed

| File | Change |
|------|--------|
| `index.html` | Add static meta tags, noscript fallback, FAQ + LocalBusiness schema |
| `src/components/SEOHead.tsx` | Fix OG image to absolute URL |
| `public/sitemap.xml` | Update dates, add missing pages |
| `src/components/Footer.tsx` | Add structured internal links section |
| 6-8 camp/program pages | Add "Related Programs" cross-links section |

## What We Cannot Fix in Code

- **Google Business Profile verification** -- must be done manually at [business.google.com](https://business.google.com)
- **Backlinks from major Kenyan media** -- requires outreach/PR
- **True SSR** -- would require migrating to Next.js or adding a prerendering service, which is outside the current stack. The noscript + static meta approach is the best available fix.

## Blog Content Strategy (Recommendation Only)

The audit flags missing content for high-value searches. Recommend publishing blog posts targeting:
- "Benefits of outdoor play for children Kenya"
- "What to do with kids this holiday Nairobi"
- "Best holiday camps for kids in Nairobi 2026"
- "Karura Forest kids activities guide"

This is a content/editorial task, not a code change.

