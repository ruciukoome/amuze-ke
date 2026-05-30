## Goal

1. Give the **Accounts** team access to attendance data — without a new sidebar entry. Add it as a sub‑tab inside the existing **Reports** page in the Accounts portal.
2. Make sure **Camp Type** appears in the attendance PDF/CSV downloads on either side (admin and accounts).

---

## 1. Add an "Attendance" sub‑tab to Accounts → Reports

The Accounts portal already has a `reports` route that renders `FinancialReports`, which is a `Tabs` component with 6 triggers (Profit & Loss, Activity P&L, AR Aging, Daily Sales, Revenue, Expenses).

**`src/components/portals/accounts/FinancialReports.tsx`**
- Import `CampRegistrationsManager` from `../admin/CampRegistrationsManager`.
- Import an icon (`ClipboardList` from lucide-react) for the new trigger.
- Change `TabsList` from `grid-cols-6` to `grid-cols-7`.
- Add a 7th `TabsTrigger` with value `attendance`, label "Attendance".
- Add a matching `TabsContent value="attendance"` that renders:
  ```tsx
  <CampRegistrationsManager visibleTabs={['daily','attendance','history']} />
  ```
  That re‑uses the existing Daily Ops + Attendance Marking + History tabs the admin/coach portals already render — accounts gets the same components, filters, and PDF/CSV download buttons, with no divergence.
- The date‑range and activity filter controls above the `TabsList` are financial‑only; leave them as they are (they'll simply be ignored by the attendance sub‑view, which has its own filters).

No sidebar changes. No `AccountsPortal.tsx` changes. No new routes.

## 2. Add Camp Type to the Attendance exports

The All‑Registrations PDF already shows Camp Type (via `src/services/exportService.ts → exportToPDF` / `exportDetailedPDF`), so no change there. The Attendance Marking export does not.

**`src/components/portals/admin/camp/AttendanceMarkingTab.tsx`**
- `exportCSV` (lines ~313–347): add `'Camp Type'` to the `headers` array (after `'Reg #'`) and insert `item.registration.camp_type` in the matching row position.
- `exportPDF` (lines ~349–397): add `'Camp'` to the `autoTable` `head` (after `'Reg #'`) and insert `item.registration.camp_type` in the matching cell of each row.

Because this is the same component now shown to admins, coaches, and (after change #1) accounts, the camp type appears in every PDF/CSV downloaded "from either side".

## Out of scope

- No DB, RLS, types, or business‑logic changes.
- No edits to `AttendanceHistoryTab` UI (it already displays the camp type column and has no PDF export today).
- No changes to permissions on registration mutations — accounts retains the same edit capabilities granted by existing service guards.
