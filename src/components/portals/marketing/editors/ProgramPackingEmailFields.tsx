import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2 } from 'lucide-react';
import { LinesField, SendingTimesFields, WeekdayPicker } from './PackingEmailFields';
import { EXPERIENCE_TRIPS } from '../../../../../supabase/functions/send-confirmation-email/packingList';
import type { ProgramPackingConfig } from '../../../../../supabase/functions/send-confirmation-email/packingList';

interface ProgramPackingEmailFieldsProps {
  /** 'homeschooling' | 'weekend-tamasha' | 'little-forest' | 'kenyan-experiences' */
  program: string;
  value: ProgramPackingConfig;
  onChange: (value: ProgramPackingConfig) => void;
}

/** The "What to Pack & Prepare" email for a programme page, with a switch for each sending time. */
export const ProgramPackingEmailFields: React.FC<ProgramPackingEmailFieldsProps> = ({ program, value, onChange }) => {
  const set = (patch: Partial<ProgramPackingConfig>) => onChange({ ...value, ...patch });
  const isTrip = program === 'kenyan-experiences';
  const isTamasha = program === 'weekend-tamasha';
  const id = `packing-${program}`;
  const setSection = (index: number, patch: Partial<ProgramPackingConfig['sections'][number]>) =>
    set({ sections: value.sections.map((section, i) => (i === index ? { ...section, ...patch } : section)) });

  return (
    <div className="border rounded-lg p-4 space-y-4">
      <div>
        <h4 className="font-medium text-primary">Packing List Email</h4>
        <p className="text-sm text-muted-foreground">
          A second email sent right after the booking confirmation{isTrip ? '' : ', for booked days still to come. It is not sent for walk-ins on the same day'}.
          {value.sections.every((section) => section.items.length === 0) ? ' Nothing is sent until the list below has items.' : ''}
        </p>
      </div>

      <SendingTimesFields
        idPrefix={id}
        onBooking={value.enabled}
        onBookingChange={(enabled) => set({ enabled })}
        reminders={value.reminders}
        onRemindersChange={(reminders) => set({ reminders })}
        hint={isTrip
          ? 'Reminders count from the first preferred date; the feedback message goes the day after the last one. They can use {parent_name}, {date} and {feedback_link}.'
          : undefined}
      />

      <div>
        <Label htmlFor={`${id}-subject`}>Packing email subject</Label>
        <Input id={`${id}-subject`} value={value.subject} onChange={(e) => set({ subject: e.target.value })} />
      </div>
      <div>
        <Label htmlFor={`${id}-intro`}>Opening line</Label>
        <Textarea id={`${id}-intro`} value={value.intro} rows={2} onChange={(e) => set({ intro: e.target.value })} />
      </div>

      <div className="space-y-3">
        <h5 className="font-medium">Packing list</h5>
        {value.sections.length === 0 && <p className="text-sm text-muted-foreground">No list yet. Add one to start.</p>}
        {value.sections.map((section, index) => (
          <div key={index} className="border rounded-lg p-3 space-y-3">
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Label htmlFor={`${id}-section-${index}`}>Heading</Label>
                <Input id={`${id}-section-${index}`} value={section.title} onChange={(e) => setSection(index, { title: e.target.value })} />
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`Remove list ${index + 1}`}
                className="shrink-0"
                onClick={() => set({ sections: value.sections.filter((_, i) => i !== index) })}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <LinesField label="Items (one per line)" items={section.items} rows={5} onChange={(items) => setSection(index, { items })} />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => set({ sections: [...value.sections, { title: 'What to carry', items: [] }] })}>
          <Plus className="h-4 w-4 mr-1" /> Add list
        </Button>
      </div>

      {!isTrip && (
        <div>
          <Label htmlFor={`${id}-note`}>Note shown under the list (for example the rain note)</Label>
          <Textarea id={`${id}-note`} value={value.note} rows={2} onChange={(e) => set({ note: e.target.value })} />
        </div>
      )}

      {!isTrip && (
        <div className="space-y-3">
          <h5 className="font-medium">Biking</h5>
          <p className="text-sm text-muted-foreground">
            {isTamasha
              ? 'Shown only to families who booked Bike training.'
              : 'Shown only to families booked on a bike day.'}
          </p>
          {!isTamasha && (
            <WeekdayPicker label="Bike days" idPrefix={`${id}-bike`} days={value.bikeWeekdays} onChange={(bikeWeekdays) => set({ bikeWeekdays })} />
          )}
          <div>
            <Label htmlFor={`${id}-bike-title`}>Heading</Label>
            <Input id={`${id}-bike-title`} value={value.bikeTitle} onChange={(e) => set({ bikeTitle: e.target.value })} />
          </div>
          <LinesField label="Biking items (one per line)" items={value.bikeItems} rows={4} onChange={(bikeItems) => set({ bikeItems })} />
          <div>
            <Label htmlFor={`${id}-bike-reminder`}>Bike line added to the evening-before reminder</Label>
            <Textarea id={`${id}-bike-reminder`} value={value.reminderBikeLine} rows={2} onChange={(e) => set({ reminderBikeLine: e.target.value })} />
          </div>
        </div>
      )}

      {isTrip && (
        <div className="space-y-3">
          <LinesField label="Please complete before departure (one per line)" items={value.beforeDeparture} rows={3} onChange={(beforeDeparture) => set({ beforeDeparture })} />
          <h5 className="font-medium">Extra items by trip</h5>
          <p className="text-sm text-muted-foreground">Added only for families who chose that experience.</p>
          {EXPERIENCE_TRIPS.map((trip) => (
            <LinesField
              key={trip.id}
              label={`${trip.label} (one per line)`}
              items={value.tripExtras[trip.id] || []}
              rows={2}
              onChange={(items) => set({ tripExtras: { ...value.tripExtras, [trip.id]: items } })}
            />
          ))}
          <div>
            <Label htmlFor={`${id}-feedback`}>Feedback link (used by {'{feedback_link}'} in the day-after message)</Label>
            <Input id={`${id}-feedback`} value={value.feedbackLink} placeholder="https://" onChange={(e) => set({ feedbackLink: e.target.value })} />
          </div>
        </div>
      )}

      <LinesField label="Closing reminders (one per line)" items={value.closing} rows={2} onChange={(closing) => set({ closing })} />
    </div>
  );
};
