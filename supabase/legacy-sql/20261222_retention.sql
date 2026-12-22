-- RUN ONCE IN THE SQL EDITOR. Safe to run again.
-- Retention: bookings older than 7 years can be anonymised by an administrator.
-- Nothing is deleted and nothing runs automatically. Amounts, dates, statuses and receipts stay;
-- names, phones, emails, child details and medical notes are removed. Every batch is logged.

CREATE TABLE IF NOT EXISTS public.retention_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program text NOT NULL,
  booking_year int NOT NULL,
  bookings int NOT NULL,
  run_by uuid,
  run_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.retention_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.retention_log FROM anon, authenticated;
GRANT SELECT ON public.retention_log TO authenticated;
GRANT ALL ON public.retention_log TO service_role;
DROP POLICY IF EXISTS "retention_log_admin_read" ON public.retention_log;
CREATE POLICY "retention_log_admin_read" ON public.retention_log
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.retention_tables() RETURNS text[]
LANGUAGE sql IMMUTABLE AS $$
  SELECT ARRAY['camp_registrations','homeschooling_registrations','kenyan_experiences_registrations',
               'school_experience_registrations','team_building_registrations','parties_registrations']
$$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY public.retention_tables() LOOP
    IF to_regclass('public.' || t) IS NULL THEN CONTINUE; END IF;
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS anonymised_at timestamptz', t);
  END LOOP;
END $$;

-- Removes identifying details from a list of children or participants, keeping dates, sessions and prices.
CREATE OR REPLACE FUNCTION public.retention_scrub_people(_people jsonb) RETURNS jsonb
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN jsonb_typeof(_people) = 'array' THEN COALESCE((
    SELECT jsonb_agg(
      CASE WHEN jsonb_typeof(e) = 'object'
        THEN (e - ARRAY['childName','name','fullName','dateOfBirth','dob','specialNeeds','allergies',
                        'medicalInfo','medicalConditions','notes','school'])
             || jsonb_build_object('childName', 'Child ' || n)
        ELSE to_jsonb('Removed'::text) END
      ORDER BY n)
    FROM jsonb_array_elements(_people) WITH ORDINALITY AS x(e, n)), '[]'::jsonb)
  ELSE _people END
$$;

-- Which rows of a table are past retention and may be anonymised (returns two SQL conditions).
CREATE OR REPLACE FUNCTION public.retention_conditions(_table text, OUT past text, OUT settled text)
LANGUAGE plpgsql STABLE SET search_path = public AS $$
DECLARE has_updated boolean; has_payment boolean;
BEGIN
  SELECT bool_or(column_name = 'updated_at'), bool_or(column_name = 'payment_status')
    INTO has_updated, has_payment
    FROM information_schema.columns WHERE table_schema = 'public' AND table_name = _table;
  past := 'anonymised_at IS NULL AND '
    || CASE WHEN has_updated THEN 'GREATEST(created_at, COALESCE(updated_at, created_at))' ELSE 'created_at' END
    || ' < now() - interval ''7 years''';
  -- A booking with money still owed is held back until it is settled.
  settled := CASE WHEN has_payment
    THEN 'lower(COALESCE(payment_status, '''')) NOT IN (''unpaid'',''partial'',''pending'')' ELSE 'true' END;
END $$;

CREATE OR REPLACE FUNCTION public.retention_candidates()
RETURNS TABLE(program text, booking_year int, bookings bigint, held_back bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t text; c record;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only an administrator can review records past retention';
  END IF;
  FOREACH t IN ARRAY public.retention_tables() LOOP
    IF to_regclass('public.' || t) IS NULL THEN CONTINUE; END IF;
    SELECT * INTO c FROM public.retention_conditions(t);
    RETURN QUERY EXECUTE format(
      'SELECT %L::text, extract(year FROM created_at)::int, count(*) FILTER (WHERE %s), count(*) FILTER (WHERE NOT (%s))
         FROM public.%I WHERE %s GROUP BY 2', t, c.settled, c.settled, t, c.past);
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.anonymise_old_registrations(_program text, _year int)
RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; col record; sets text[] := ARRAY['anonymised_at = now()']; ids uuid[]; done int;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only an administrator can anonymise records';
  END IF;
  IF NOT (_program = ANY (public.retention_tables())) OR to_regclass('public.' || _program) IS NULL THEN
    RAISE EXCEPTION 'Unknown programme %', _program;
  END IF;
  SELECT * INTO c FROM public.retention_conditions(_program);

  FOR col IN SELECT column_name, is_nullable FROM information_schema.columns
             WHERE table_schema = 'public' AND table_name = _program LOOP
    IF col.column_name IN ('parent_name','parent_leader') THEN
      sets := sets || format('%I = ''Removed''', col.column_name);
    ELSIF col.column_name = 'email' THEN
      -- one placeholder per booking, so removed bookings are never grouped as one family
      sets := sets || 'email = ''removed-'' || id || ''@anonymised.invalid'''::text;
    ELSIF col.column_name IN ('phone','qr_code_data') THEN
      sets := sets || format('%I = ''removed-'' || id', col.column_name);
    ELSIF col.column_name IN ('children','participants') THEN
      sets := sets || format('%I = public.retention_scrub_people(%I::jsonb)', col.column_name, col.column_name);
    ELSIF col.column_name IN ('emergency_contact','special_medical_needs','allergies','special_needs',
                              'admin_notes','custom_location','notes','special_requests')
          AND col.is_nullable = 'YES' THEN
      sets := sets || format('%I = NULL', col.column_name);
    END IF;
  END LOOP;

  EXECUTE format(
    'WITH changed AS (UPDATE public.%I SET %s WHERE %s AND %s AND extract(year FROM created_at)::int = $1 RETURNING id)
     SELECT array_agg(id) FROM changed', _program, array_to_string(sets, ', '), c.past, c.settled)
    INTO ids USING _year;
  done := COALESCE(array_length(ids, 1), 0);

  IF done > 0 AND _program = 'camp_registrations' AND to_regclass('public.camp_attendance') IS NOT NULL THEN
    UPDATE public.camp_attendance SET child_name = 'Removed', notes = NULL
     WHERE registration_id::text = ANY (SELECT unnest(ids)::text);
  END IF;

  IF done > 0 THEN
    INSERT INTO public.retention_log(program, booking_year, bookings, run_by) VALUES (_program, _year, done, auth.uid());
  END IF;
  RETURN done;
END $$;

REVOKE ALL ON FUNCTION public.retention_candidates() FROM public, anon;
REVOKE ALL ON FUNCTION public.anonymise_old_registrations(text, int) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.retention_candidates() TO authenticated;
GRANT EXECUTE ON FUNCTION public.anonymise_old_registrations(text, int) TO authenticated;
