## Where "46 children enrolled" comes from

The card lives in the admin **Camp Reports / Analytics** tab (`src/components/portals/admin/camp/CampReportsTab.tsx`, line 405). It counts children from **both** site and walk‑in (ground) registrations — the source is the unified `camp_registrations` table.

The number differs from Attendance because of how each page buckets a registration into a date window:

| Page | Per registration, the "date" used is… |
|------|---------------------------------------|
| Attendance (Expected: 75) | every `children[*].selectedDates` entry — i.e. the day the child is **booked to attend** |
| Camp Analytics (46 children) | only registrations whose **billing event** is in the window: `selectedDates` for quotations, but `converted_to_invoice_at` / `payment_date` for invoiced or paid registrations |

So a parent who paid on May 15 for a child attending May 27 is:
- counted by Attendance on May 27 (correct — the child is expected that day), but
- excluded from Analytics on May 27, because the registration's billing event is May 15.

That gap is the entire 46 vs 75 (and the 64 you counted) difference. Nothing is being filtered by online vs walk‑in.

## Fix 1 — Make "children enrolled" mean exactly what Attendance means

`src/components/portals/admin/camp/CampReportsTab.tsx`

1. Compute `totalChildren` from the **unfiltered** `registrations` list (not `filteredRegistrations`) using the existing `countChildrenInWindow(reg, startDate, endDate)` helper. This way every child whose `selectedDates` falls in the window is counted, regardless of when the parent paid.
2. Same change for the previous‑period comparison.
3. Tweak the card subtitle from "{N} children enrolled" to "{N} children expected (attendance)" so the meaning is unambiguous and clearly tied to the Attendance page.
4. Leave `totalRegistrations`, revenue, paid, outstanding etc. alone — those are correctly bucketed by billing date and you've confirmed they look right.

Result: this number will match Attendance's **Expected** (e.g. 75) for any day, and Total Registrations stays the financial figure (34).

## Fix 2 — Add a camp‑only KPI strip to Daily Sales Summary

`src/components/portals/accounts/reports/DailySalesSummary.tsx` + `src/services/financialReportService.ts`

Goal: on the Sales tab, beside the existing whole‑business cards (Total Billed, Collected, New Registrations, Daily Average Billed), show a second row of 4 cards scoped to **camps only** so the same words ("Total Revenue", "Paid Revenue", "Outstanding") can be compared side by side with the Analytics page.

1. Add a new service method `getCampPeriodTotals(dateRange, activities)` that:
   - Reuses `fetchFinancialData` to get `campRegistrations` already filtered by the same window/activities used elsewhere.
   - Returns `{ totalRevenue, paidRevenue, outstandingRevenue, registrations, children }` using the same `billingEventDate` / `registrationInDateWindow` / `countChildrenInWindow` logic the Analytics page uses, so the numbers line up exactly.
2. In `DailySalesSummary`, fetch this alongside the existing daily series and render a second 4‑card grid titled **"Camp Activity (this period)"**:
   - Camp Total Revenue
   - Camp Paid Revenue (+ "% of total" like the dashboard)
   - Camp Outstanding (+ "Unpaid + Partial")
   - Children Expected (mirrors Attendance)
3. Add a one‑line caption above the new strip explaining the difference, e.g. *"Whole‑business figures above include manual invoices, vendor bills and non‑camp payments. The strip below is camp registrations only — matches the Camp Analytics tab and Attendance."*
4. CSV/PDF exports stay unchanged (still whole‑business). No DB, RLS or schema changes.

### Files touched

```text
src/components/portals/admin/camp/CampReportsTab.tsx     (children count + label)
src/services/financialReportService.ts                   (new getCampPeriodTotals)
src/components/portals/accounts/reports/DailySalesSummary.tsx  (extra KPI strip + caption)
```

No edits to Attendance, no DB migrations, no UI redesign — colors, typography and card styling stay as‑is.
