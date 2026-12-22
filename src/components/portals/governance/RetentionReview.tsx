import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface RetentionRow {
  program: string;
  booking_year: number;
  bookings: number;
  held_back: number;
}

const PROGRAM_LABELS: Record<string, string> = {
  camp_registrations: 'Camps, Weekend Tamasha and Little Forest',
  homeschooling_registrations: 'Homeschooling',
  kenyan_experiences_registrations: 'Kenyan Experiences',
  school_experience_registrations: 'School Adventures',
  team_building_registrations: 'Team Building',
  parties_registrations: 'Parties',
};

/** Bookings older than 7 years, which an administrator may anonymise. Nothing is removed automatically. */
const RetentionReview: React.FC = () => {
  const [rows, setRows] = useState<RetentionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<RetentionRow | null>(null);
  const [working, setWorking] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: failure } = await (supabase as any).rpc('retention_candidates');
    if (failure) {
      setRows([]);
      setError(
        /administrator/i.test(failure.message)
          ? 'Only an administrator can review records past retention.'
          : 'This list is not available yet. The retention setup script has to be run once on the database.',
      );
    } else {
      setError(null);
      setRows(((data as RetentionRow[]) || [])
        .map(r => ({ ...r, bookings: Number(r.bookings), held_back: Number(r.held_back) }))
        .sort((a, b) => a.booking_year - b.booking_year || a.program.localeCompare(b.program)));
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const anonymise = async () => {
    if (!pending) return;
    setWorking(true);
    const { data, error: failure } = await (supabase as any).rpc('anonymise_old_registrations', {
      _program: pending.program,
      _year: pending.booking_year,
    });
    setWorking(false);
    setPending(null);
    if (failure) {
      toast({ title: 'Nothing was changed', description: failure.message, variant: 'destructive' });
      return;
    }
    toast({ title: `${Number(data) || 0} bookings anonymised` });
    load();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Records past retention</CardTitle>
        <CardDescription>
          Bookings older than 7 years. Anonymising removes names, phone numbers, emails, children's details and
          medical notes, and keeps amounts and dates for the accounts. It cannot be undone, and nothing is removed automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking records…
          </div>
        ) : error ? (
          <p className="text-sm text-destructive" role="alert">{error}</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bookings are older than 7 years.</p>
        ) : (
          <div className="space-y-3">
            {rows.map(row => (
              <div key={`${row.program}-${row.booking_year}`} className="p-4 border rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h4 className="font-medium">{PROGRAM_LABELS[row.program] || row.program} · {row.booking_year}</h4>
                  <p className="text-sm text-muted-foreground">
                    {row.bookings} {row.bookings === 1 ? 'booking' : 'bookings'} ready
                    {row.held_back > 0 && ` · ${row.held_back} held back because money is still owed`}
                  </p>
                </div>
                <Button variant="outline" size="sm" disabled={row.bookings === 0} onClick={() => setPending(row)}>
                  Anonymise
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <AlertDialog open={!!pending} onOpenChange={open => { if (!open && !working) setPending(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anonymise {pending?.bookings} bookings?</AlertDialogTitle>
            <AlertDialogDescription>
              {pending && `${PROGRAM_LABELS[pending.program] || pending.program}, ${pending.booking_year}. `}
              Names, contacts, children's details and medical notes will be removed for good. Amounts and dates stay.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={working}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={working} onClick={event => { event.preventDefault(); anonymise(); }}>
              {working && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Anonymise
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default RetentionReview;
