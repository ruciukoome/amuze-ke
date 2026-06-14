# Align Ngong Sanctuary timings & pricing with Karura

## Goal
Make Ngong Sanctuary use the same Half Day / Full Day session structure and pricing as Kurura Gate F (Karura), while:
- Keeping the standalone Archery option (Ngong-only).
- Keeping Ngong's separate calendar dates intact (no changes to Karura's dates or behaviour).

## Current behaviour
In `src/components/forms/HolidayCampForm.tsx`:
- When location = `Ngong Sanctuary`, the form forces a flat day rate (`config.pricing.ngongDayRate`) and hides the Half/Full Day session picker (`isNgongSanctuary ? {} : ...`, `flatRate={...}`).
- Karura uses `halfDayRate` / `fullDayRate` with per-date session-type selection.
- Dates are already scoped per location via `useCampDatesForLocation` (calendar events) — this stays.

## Changes (frontend only)

### 1. `src/components/forms/HolidayCampForm.tsx`
- In `calculatePrice`, remove the `if (location === 'Ngong Sanctuary')` flat-rate branch so Ngong falls through to the same half/full per-date calculation as Karura. Leave the `activityType === 'archery'` branch untouched.
- Stop treating Ngong as flat-rate for the date/session picker:
  - Pass `sessionTypes={watchedChildren[index]?.sessionTypes || {}}` regardless of location (no `isNgongSanctuary ? {} : ...`).
  - Remove the `flatRate={isNgongSanctuary ? ... : undefined}` override so the picker shows Half/Full Day controls for Ngong too.
  - Allow session-type updates for Ngong (drop the `if (!isNgongSanctuary)` guard around the session-type setter).
- Keep `isNgongSanctuary` only for what still depends on it:
  - Rendering the `ActivityTypeSelector` (camp vs archery) — Ngong-only.
  - The archery reset effect when leaving Ngong.
  - Archery pricing/labels.
- No changes to date selection — `useCampDatesForLocation` already returns Ngong's own dates.

### 2. (Optional, cosmetic) `src/utils/defaultCampConfigs.ts`
- Leave `ngongDayRate` in the type/defaults so existing CMS records don't error, but it becomes unused by the form. No edits required unless we want to clean it up later — out of scope for this change.

## Out of scope
- Karura form logic, prices, or dates.
- Calendar event data for either location (dates remain CMS/calendar-driven).
- Backend, schema, receipts, admin views.
- Archery pricing — unchanged (`config.archeryRate`).

## Verification
- Select Ngong Sanctuary on a camp form → Half Day / Full Day picker appears per selected date, totals match Karura's per-day math for the same selections.
- Switch to Archery on Ngong → archery-only pricing still applies, session picker hidden.
- Select Karura → behaviour unchanged (no archery option, same half/full pricing as before).
- Ngong's available dates differ from Karura's (driven by calendar events) — confirm both lists are independent.
