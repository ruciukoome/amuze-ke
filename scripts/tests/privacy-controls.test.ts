import { describe, expect, test } from 'bun:test';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import {
  COOKIE_CONSENT_KEY, LEGACY_COOKIE_CONSENT_KEY, VISITOR_ID_KEY,
  getCookieChoice, hasTrackingConsent, setCookieChoice,
} from '../../src/lib/cookieConsent';
import { DEFAULT_PRIVACY_SECTIONS, addMissingPolicyTopics, missingPolicyTopics } from '../../src/lib/privacyPolicySections';

const memoryStore = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

describe('cookie choice', () => {
  test('tracking is off until the visitor accepts', () => {
    const store = memoryStore();
    expect(hasTrackingConsent(store)).toBe(false);
    setCookieChoice('accepted', store, memoryStore());
    expect(hasTrackingConsent(store)).toBe(true);
  });

  test('the banner and page tracking read the same saved choice', () => {
    const store = memoryStore({ [COOKIE_CONSENT_KEY]: 'accepted' });
    expect(hasTrackingConsent(store)).toBe(true);
    expect(hasTrackingConsent(memoryStore({ [COOKIE_CONSENT_KEY]: 'declined' }))).toBe(false);
  });

  test('a choice saved under the older name is honoured, and the newer one wins', () => {
    expect(getCookieChoice(memoryStore({ [LEGACY_COOKIE_CONSENT_KEY]: 'accepted' }))).toBe('accepted');
    expect(getCookieChoice(memoryStore({ [LEGACY_COOKIE_CONSENT_KEY]: 'accepted', [COOKIE_CONSENT_KEY]: 'declined' }))).toBe('declined');
    expect(getCookieChoice(memoryStore({ [COOKIE_CONSENT_KEY]: 'maybe' }))).toBeNull();
  });

  test('declining removes the stored visitor reference and stops tracking', () => {
    const store = memoryStore({ [LEGACY_COOKIE_CONSENT_KEY]: 'accepted', [VISITOR_ID_KEY]: 'abc' });
    const session = memoryStore({ amuse_session_id: 's', amuse_session_timestamp: '1' });
    setCookieChoice('declined', store, session);
    expect(hasTrackingConsent(store)).toBe(false);
    expect(store.data.has(VISITOR_ID_KEY)).toBe(false);
    expect(session.data.size).toBe(0);
  });
});

describe('privacy policy topics', () => {
  const old = [
    { id: '1', title: 'Introduction', content: 'We protect your privacy.' },
    { id: '6', title: 'Data Retention', content: 'Kept as long as necessary.' },
    { id: '9', title: 'Cookies', content: 'Our website uses cookies.' },
    { id: '12', title: 'Contact Us', content: 'info@amusekenya.co.ke' },
  ];

  test('the starting policy covers every required topic', () => {
    expect(missingPolicyTopics(DEFAULT_PRIVACY_SECTIONS)).toEqual([]);
  });

  test('an older saved policy is told which topics it lacks', () => {
    expect(missingPolicyTopics(old).map((t) => t.key).sort())
      .toEqual(['cookies', 'lawful-basis', 'object-portability', 'odpc', 'retention', 'transfers']);
    expect(missingPolicyTopics(null).length).toBe(6);
  });

  test('adding them rewrites retention and cookies in place and keeps Contact last', () => {
    const next = addMissingPolicyTopics(old);
    expect(missingPolicyTopics(next)).toEqual([]);
    expect(next.filter((s) => /retention/i.test(s.title))).toHaveLength(1);
    expect(next.filter((s) => /cookie/i.test(s.title))).toHaveLength(1);
    expect(next[next.length - 1].title).toBe('Contact Us');
    expect(new Set(next.map((s) => s.id)).size).toBe(next.length);
    expect(old[1].content).toBe('Kept as long as necessary.'); // input untouched
    expect(addMissingPolicyTopics(next)).toEqual(next); // nothing added twice
  });
});

describe('retention', () => {
  const admin = '10000000-0000-4000-8000-000000000001';
  const staff = '10000000-0000-4000-8000-000000000002';
  const as = (db: PGlite, id: string) => db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [id]);

  async function setup() {
    const db = new PGlite();
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
      CREATE TABLE public.user_roles(user_id uuid, role text);
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid$$;
      CREATE FUNCTION public.has_role(u uuid, r text) RETURNS boolean LANGUAGE sql STABLE AS $$SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = u AND role = r)$$;
      CREATE TABLE public.camp_registrations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), parent_name text NOT NULL, email text NOT NULL,
        phone text NOT NULL, emergency_contact text, admin_notes text, children jsonb NOT NULL, qr_code_data text NOT NULL,
        payment_status text NOT NULL, total_amount numeric NOT NULL, created_at timestamptz, updated_at timestamptz);
      CREATE TABLE public.camp_attendance(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), registration_id uuid, child_name text, notes text);
      CREATE TABLE public.team_building_registrations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), occasion text, email text NOT NULL,
        phone text NOT NULL, created_at timestamptz, updated_at timestamptz);
      INSERT INTO public.user_roles VALUES ('${admin}', 'admin'), ('${staff}', 'coach');`);
    await db.exec(readFileSync('supabase/legacy-sql/20261222_retention.sql', 'utf8'));
    const child = JSON.stringify([{ childName: 'Amani Otieno', dateOfBirth: '2012-01-01', specialNeeds: 'asthma', price: 2500, selectedDates: ['2018-04-02'] }]);
    const row = (name: string, status: string, created: string) => db.query(
      `INSERT INTO public.camp_registrations(parent_name,email,phone,emergency_contact,admin_notes,children,qr_code_data,payment_status,total_amount,created_at,updated_at)
       VALUES ($1,$2,'0700000000','Aunt 0711','note',$3::jsonb,$1,$4,2500,$5::timestamptz,$5::timestamptz) RETURNING id`,
      [name, `${name}@example.com`, child, status, created]);
    const oldPaid = (await row('oldpaid', 'paid', '2018-04-01')).rows[0] as { id: string };
    await row('oldunpaid', 'unpaid', '2018-05-01');
    await row('recent', 'paid', new Date(Date.now() - 86400000 * 365).toISOString());
    await db.query(`INSERT INTO public.camp_attendance(registration_id, child_name, notes) VALUES ($1, 'Amani Otieno', 'late')`, [oldPaid.id]);
    await db.query(`INSERT INTO public.team_building_registrations(occasion,email,phone,created_at,updated_at) VALUES ('Offsite','hr@example.com','0722','2017-01-01','2017-01-01')`);
    return { db, oldPaid };
  }

  test('only an administrator can review or anonymise', async () => {
    const { db } = await setup();
    await as(db, staff);
    await expect(db.query('select * from retention_candidates()')).rejects.toThrow(/administrator/);
    await expect(db.query(`select anonymise_old_registrations('camp_registrations', 2018)`)).rejects.toThrow(/administrator/);
    await as(db, '');
    await expect(db.query('select * from retention_candidates()')).rejects.toThrow(/administrator/);
  });

  test('only bookings older than 7 years are listed, with unpaid ones held back', async () => {
    const { db } = await setup();
    await as(db, admin);
    const rows = (await db.query('select program, booking_year, bookings::int, held_back::int from retention_candidates() order by 1')).rows;
    expect(rows).toEqual([
      { program: 'camp_registrations', booking_year: 2018, bookings: 1, held_back: 1 },
      { program: 'team_building_registrations', booking_year: 2017, bookings: 1, held_back: 0 },
    ]);
  });

  test('anonymising removes personal details, keeps amounts, deletes nothing and is logged', async () => {
    const { db, oldPaid } = await setup();
    await as(db, admin);
    const done = (await db.query<{ n: number }>(`select anonymise_old_registrations('camp_registrations', 2018) as n`)).rows[0].n;
    expect(done).toBe(1);
    const all = (await db.query<any>('select * from camp_registrations order by created_at')).rows;
    expect(all).toHaveLength(3);
    const [scrubbed, unpaid, recent] = all;
    expect(scrubbed.id).toBe(oldPaid.id);
    expect(scrubbed.parent_name).toBe('Removed');
    expect(scrubbed.email).toBe(`removed-${oldPaid.id}@anonymised.invalid`);
    expect(scrubbed.phone).toBe(`removed-${oldPaid.id}`);
    expect(scrubbed.emergency_contact).toBeNull();
    expect(scrubbed.admin_notes).toBeNull();
    expect(scrubbed.children).toEqual([{ childName: 'Child 1', price: 2500, selectedDates: ['2018-04-02'] }]);
    expect(Number(scrubbed.total_amount)).toBe(2500);
    expect(scrubbed.payment_status).toBe('paid');
    expect(unpaid.parent_name).toBe('oldunpaid');
    expect(recent.parent_name).toBe('recent');
    expect((await db.query<any>('select child_name, notes from camp_attendance')).rows).toEqual([{ child_name: 'Removed', notes: null }]);
    expect((await db.query<any>('select program, booking_year, bookings, run_by from retention_log')).rows)
      .toEqual([{ program: 'camp_registrations', booking_year: 2018, bookings: 1, run_by: admin }]);
    // a second run finds nothing left and writes no second log line
    expect((await db.query<{ n: number }>(`select anonymise_old_registrations('camp_registrations', 2018) as n`)).rows[0].n).toBe(0);
    expect((await db.query('select 1 from retention_log')).rows).toHaveLength(1);
    await expect(db.query(`select anonymise_old_registrations('profiles', 2018)`)).rejects.toThrow(/Unknown programme/);
  });
});
