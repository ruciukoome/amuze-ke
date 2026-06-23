
# Staying on Resend — Marketing Portal Gap Analysis

The Brevo comparison highlights features Amuse needs (segmentation, automation, lead nurturing, forms, CRM, richer analytics). Most of those can be replicated inside our own Marketing Portal on top of Resend, because Resend gives us the sending/deliverability layer and we already own the data layer (Supabase + portal UI). Below is what we already have, what we can build, and what genuinely cannot be matched with Resend alone.

---

## 1. What we already have

Based on the existing marketing portal modules:

- **Transactional + campaign sending** via Resend (`EmailCampaignsTab`, `send-marketing-campaign`, `handle-resend-webhooks`).
- **Open / click / bounce / complaint tracking** through Resend webhooks → `email_send_log` + `suppressed_emails`.
- **Suppression list management** (`EmailSuppressionsTab`) — hard/soft bounce handling.
- **Delivery monitoring** (`EmailDeliveriesTab`, `EmailHealthDashboard`).
- **Basic segments** (`EmailSegmentsTab`).
- **Lead capture + CRM-lite** (`LeadsManagement`, with raw form → label mapping).
- **Customer database** (`CustomerManagement`, client profiles in Supabase).
- **Site + engagement analytics** (`SiteAnalyticsTab`, `UserEngagementTab`, `RealTimeAnalytics`).
- **Unsubscribe flow** (`/Unsubscribe` + `email_unsubscribe_tokens`).
- **Custom domain sending** on `amusekenya.co.ke` (verified Resend domain).

This already covers Brevo's "School Outreach Campaigns", "Reporting basics", "Transactional", and "Contact database" boxes — just less polished UI.

---

## 2. Enhancements we *can* build on top of Resend

These close most of the Brevo gap without changing provider:

### A. Advanced segmentation
- Saved segment builder in `EmailSegmentsTab`: combine filters across `leads`, `client_profiles`, `camp_registrations`, `program_registrations` (e.g. "parents who attended Easter 2025 but not Aug 2025", "schools in Nairobi with no booking in 12 months").
- Tag system on leads/clients (manual + auto-tags from registration events).

### B. Marketing automation (lightweight workflows)
- New `email_automations` table + a pg_cron worker edge function that runs every 5 min.
- Triggers: lead created, registration created, attendance marked, X days since last booking, birthday, abandoned registration.
- Actions: send template (via existing `send-transactional-email`), add tag, wait N days, branch on opened/clicked.
- Visual builder is out of scope v1 — start with a form-based "If trigger → wait → send" rule editor.

### C. Email sequences / drip campaigns
- "Welcome new parent" 3-email series, "School outreach" 5-touch sequence, "Re-engagement" after 6 months inactive. Implemented as a sequence of automation steps above.

### D. A/B testing for campaigns
- Add `variant_a` / `variant_b` to `email_campaigns`, split recipients 50/50, pick winner by open or click rate after N hours, send winner to remainder. Resend supports the sends; logic lives in our edge function.

### E. Richer analytics dashboard
- Per-campaign: opens, clicks, CTR, bounce rate, unsubscribe rate, device, geo (we already get UA + IP from `handle-resend-webhooks`).
- Engagement score per contact; "most engaged schools/parents" leaderboard.
- Cohort + trend charts in `EmailHealthDashboard`.

### F. Lead capture forms + embeddable signup
- Form builder in marketing portal that emits a public route (`/forms/:slug`) and an embed snippet. Submissions write to `leads` and can trigger an automation.

### G. Landing pages (lightweight)
- Reuse the existing CMS (`content_items`) to ship a "landing_page" type rendered at `/lp/:slug`, with form block + tracking pixel.

### H. CRM-lite improvements
- Pipeline stages on `leads` (New → Contacted → Quoted → Booked → Lost), activity timeline (emails opened, pages visited, registrations), assigned owner, follow-up tasks.
- Merge duplicates by phone/email (we already aggregate by family in Accounts).

### I. Send-time + throttling controls
- Per-campaign scheduled send, time-zone aware send window (e.g. weekdays 9am EAT), per-domain throttle to protect deliverability.

### J. Template library + brand kit
- Reusable React Email templates with a brand-kit (logo, colors, footer) stored in DB so non-devs can pick a template, fill the slots, and send.

---

## 3. What is NOT possible (or not worth) on Resend

These Brevo features have no Resend equivalent and would need a separate tool or major custom build:

- **SMS marketing** — Resend is email-only. Would need Twilio/Africa's Talking integration (separate project).
- **WhatsApp / Web Push notifications** — separate providers.
- **Webinar hosting & course creation** (GetResponse-only anyway) — out of scope.
- **Native visual drag-and-drop automation builder** — possible but very large engineering investment; v1 should stay form-based.
- **Built-in pre-baked CRM with deals/pipelines/quotes UX** matching Brevo/HubSpot polish — we can build "CRM-lite" but not feature parity.
- **Pre-warmed shared IP reputation tooling** beyond what Resend already provides — we rely on Resend's deliverability stack as-is.
- **Native popup / exit-intent widgets with templates library** — buildable but low ROI; recommend skipping.
- **AI content generation inside the composer** — possible via Lovable AI Gateway, but is a separate feature decision.

---

## 4. Recommended phased roadmap (if approved)

1. **Phase 1 (high value, low effort):** Advanced segments, tags, campaign A/B test, richer per-campaign analytics, scheduled send.
2. **Phase 2:** Automation engine (triggers + steps), drip sequences, lead pipeline stages + activity timeline.
3. **Phase 3:** Form builder + landing pages, template/brand-kit library.
4. **Deferred / external:** SMS, WhatsApp, visual automation canvas, AI composer.

---

## Bottom line

Staying on Resend is viable. Brevo's edge is bundled CRM + automation + forms in one UI — all of which we can replicate inside the existing Marketing Portal because we already own the database and the delivery pipeline. The only hard limits are SMS, WhatsApp, push, and webinars, which Resend was never meant to do.

Approve this and I'll start with **Phase 1** (segments, tags, A/B test, scheduled send, richer analytics). Let me know if you'd rather sequence it differently.
