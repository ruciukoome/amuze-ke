# Architecture rules

- Camp registration loading uses a shared status component and request-scoped progress hook; completion is reported only after registrations and required attendance data finish, so partial totals are never labelled complete.- Portal tab delegation lives in the staff_tab_access table (staff rule > department rule > role defaults); tabs from another portal use the id "PORTAL:tabId" and RoleBasedPortal renders the owning portal, so delegation reuses existing screens instead of duplicating them.
- Camp form CMS entries use `${campType}-form` slugs; missing seasonal entries remain editable from defaults and persist through the existing content_items upsert so public routes retain their camp-type mapping.
- Parent corrections and child splits use approved-staff, transactional SQL functions with stale-record checks; match finance snapshots by registration links, never shared contacts, to prevent cross-family changes.
- Child splits preserve attendance and require explicit staff-receipt allocation; reject gateway payments, linked invoices and ambiguous child names rather than guessing financial ownership.
- Bulk parent corrections support staff-reviewed sibling bookings, explicit selection and snapshot checks in one transaction; phone, parent name and overlapping child names only identify candidates and never authorize automatic family merging.
