
# Plan: Fix Google Search Indexing with URL Redirects

## Problem Summary

Google Search is displaying outdated URLs from the old website that no longer exist on the current site. The Google Search Console shows:
- 9 Soft 404 pages
- 7 Pages with redirects
- 3 Not found (404) pages
- 15 Discovered but not indexed pages

The old URLs appearing in search results include:
- `/about-2/` - Old about page
- `/amuse-camp/` - Old camp page
- `/school-holiday-camps/` - Old camps page
- `/schools/` - Old schools page
- `/services/` - Old services page

## Solution Overview

We will implement redirects using two approaches for maximum compatibility:

1. **Netlify `_redirects` file** - For server-level 301 redirects (most effective for SEO)
2. **React Router redirects** - As a fallback for client-side navigation

---

## Implementation Steps

### Step 1: Create Netlify Redirects File

Create `public/_redirects` file with permanent (301) redirects:

```text
# Legacy URL redirects to new site structure
/about-2/           /about/who-we-are       301
/about-2            /about/who-we-are       301
/amuse-camp/        /camps/day-camps        301
/amuse-camp         /camps/day-camps        301
/school-holiday-camps/  /camps/day-camps    301
/school-holiday-camps   /camps/day-camps    301
/schools/           /programs/school-experience  301
/schools            /programs/school-experience  301
/services/          /programs               301
/services           /programs               301

# Handle SPA routing - must be last
/*    /index.html   200
```

This file will be deployed with the site and Netlify will handle these redirects at the server level before the page even loads.

### Step 2: Add React Router Fallback Redirects

Update `App.tsx` to include `<Navigate>` components as a fallback:

```tsx
{/* Legacy URL Redirects */}
<Route path="/about-2" element={<Navigate to="/about/who-we-are" replace />} />
<Route path="/amuse-camp" element={<Navigate to="/camps/day-camps" replace />} />
<Route path="/school-holiday-camps" element={<Navigate to="/camps/day-camps" replace />} />
<Route path="/schools" element={<Navigate to="/programs/school-experience" replace />} />
<Route path="/services" element={<Navigate to="/programs" replace />} />
```

These will handle any client-side navigation to old URLs.

### Step 3: Update Sitemap

Clean up the sitemap to:
- Remove the non-existent `/group-activities/parties/booking` URL
- Add missing pages like `/about/what-we-do`
- Update `lastmod` dates to current date for fresh indexing signals

### Step 4: Update robots.txt

Add explicit disallow rules for old URLs to prevent future crawling:

```text
# Block old/legacy URLs
Disallow: /about-2
Disallow: /amuse-camp
Disallow: /school-holiday-camps
Disallow: /schools
Disallow: /services
```

---

## Technical Details

### Files to Create
| File | Purpose |
|------|---------|
| `public/_redirects` | Netlify server-level redirects |

### Files to Modify
| File | Changes |
|------|---------|
| `src/App.tsx` | Add React Router redirect routes |
| `public/sitemap.xml` | Clean up URLs, update dates |
| `public/robots.txt` | Add disallow rules for legacy URLs |

### Redirect Mapping

| Old URL | New URL | Status |
|---------|---------|--------|
| `/about-2/` | `/about/who-we-are` | 301 Permanent |
| `/amuse-camp/` | `/camps/day-camps` | 301 Permanent |
| `/school-holiday-camps/` | `/camps/day-camps` | 301 Permanent |
| `/schools/` | `/programs/school-experience` | 301 Permanent |
| `/services/` | `/programs` | 301 Permanent |

---

## Post-Implementation Steps

After publishing these changes:

1. **Google Search Console Actions:**
   - Use URL Inspection tool on each old URL to verify redirects work
   - Click "Request Indexing" for the redirected URLs
   - Resubmit the sitemap (`sitemap.xml`)
   - Monitor the "Page indexing" report for improvements

2. **Verification:**
   - Visit each old URL directly to confirm redirect works
   - Check browser Network tab shows 301 status code

3. **Timeline:**
   - Redirects will work immediately after publish
   - Google typically processes 301 redirects within 1-2 weeks
   - Search result updates may take 2-4 weeks to fully propagate

---

## Why 301 Redirects Are Important

- **SEO Value Transfer:** 301 redirects pass link equity from old URLs to new ones
- **User Experience:** Visitors from old links land on correct content
- **Google Cleanup:** Signals to Google that old URLs are permanently moved
- **Soft 404 Resolution:** Properly redirecting resolves soft 404 errors in Search Console
