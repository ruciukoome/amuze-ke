-- READ-ONLY. Paste into the SQL editor and run; it changes nothing.
-- Lists every live access rule on booking and finance tables.
-- Safe result: only rules named public_insert, staff_all, parent_read_own or parent_read_own_payments,
-- or rules whose "who_can" column mentions is_approved_staff / has_role.
-- Problem: any row where needs_attention is true (anyone signed in, or the public, can read or change rows).
SELECT tablename AS table_name,
       policyname AS rule_name,
       cmd AS action,
       roles AS applies_to,
       COALESCE(qual, with_check) AS who_can,
       (cmd <> 'INSERT' AND COALESCE(btrim(qual), 'true') IN ('true', '(true)')) AS needs_attention
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'camp_registrations','homeschooling_registrations','kenyan_experiences_registrations',
    'school_experience_registrations','team_building_registrations','parties_registrations',
    'camp_attendance','payments','invoices','invoice_items','accounts_action_items','bills','vendors',
    'bill_payments','receipt_uploads','till_reconciliations','till_transactions','expenses','budgets',
    'quotations','user_roles','profiles','leads')
ORDER BY needs_attention DESC, tablename, policyname;
