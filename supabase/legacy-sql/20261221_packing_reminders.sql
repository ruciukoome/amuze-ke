-- Timed packing reminders (evening before; Experiences: 14 days, 3 days, day after).
-- Run once on the live database, after deploying the send-packing-reminders function.
-- Requires the 'service_role_key' vault secret already used by the campaign scheduler.

-- 1. One row per reminder sent, so a reminder can never go out twice.
CREATE TABLE IF NOT EXISTS public.packing_reminder_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('eveningBefore', 'days14', 'days3', 'dayAfter')),
  session_date date NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (registration_id, kind, session_date)
);

GRANT SELECT ON public.packing_reminder_log TO authenticated;
GRANT ALL ON public.packing_reminder_log TO service_role;

ALTER TABLE public.packing_reminder_log ENABLE ROW LEVEL SECURITY;

-- Staff may read the log; only the reminder function (service role) writes to it.
DROP POLICY IF EXISTS "Staff can view packing reminder log" ON public.packing_reminder_log;
CREATE POLICY "Staff can view packing reminder log"
  ON public.packing_reminder_log FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'ceo')
    OR public.has_role(auth.uid(), 'marketing')
  );

-- 2. Hourly schedule.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.dispatch_packing_reminders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_key text;
  v_url text := 'https://rfmyrqzrwamygvyibdbs.supabase.co/functions/v1/send-packing-reminders';
BEGIN
  SELECT decrypted_secret INTO v_key
  FROM vault.decrypted_secrets
  WHERE name = 'service_role_key'
  LIMIT 1;

  IF v_key IS NULL THEN
    RAISE NOTICE 'service_role_key vault secret missing; skipping packing reminders';
    RETURN;
  END IF;

  PERFORM net.http_post(
    url := v_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_key,
      'X-Internal-Secret', v_key
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
END;
$$;

REVOKE ALL ON FUNCTION public.dispatch_packing_reminders() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'dispatch-packing-reminders') THEN
    PERFORM cron.unschedule('dispatch-packing-reminders');
  END IF;
  PERFORM cron.schedule(
    'dispatch-packing-reminders',
    '5 * * * *',
    $cron$SELECT public.dispatch_packing_reminders();$cron$
  );
END $$;
