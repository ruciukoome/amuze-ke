import { useEffect, useState } from 'react';
import { Pencil, Save, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CampRegistration } from '@/types/campRegistration';
import { parentCorrectionService } from '@/services/parentCorrectionService';
import { parentDetailsSchema } from '@/utils/parentCorrection';
import { ParentContactFields } from './ParentContactFields';
import { toast } from 'sonner';

export function ParentDetailsEditor({ registration, onUpdated, disabled }: {
  registration: CampRegistration; onUpdated: (registration: CampRegistration) => void; disabled: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [details, setDetails] = useState({ parent_name: registration.parent_name, email: registration.email, phone: registration.phone });
  useEffect(() => {
    setDetails({ parent_name: registration.parent_name, email: registration.email, phone: registration.phone });
    setEditing(false); setError('');
  }, [registration]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = parentDetailsSchema.safeParse(details);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message || 'Check the parent details.'); return; }
    if (!registration.id) { setError('Missing registration.'); return; }
    setSaving(true); setError('');
    try {
      const updated = await parentCorrectionService.updateParent(registration.id, { parent_name: parsed.data.parent_name || '', email: parsed.data.email || '', phone: parsed.data.phone || '' }, registration.updated_at || null);
      onUpdated(updated); setEditing(false); toast.success('Parent details and linked accounts records updated');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save parent details.'); }
    finally { setSaving(false); }
  };

  if (editing) return <form onSubmit={save} className="space-y-4">
    <ParentContactFields value={details} onChange={setDetails} disabled={saving} prefix="edit-parent" />
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={saving}><Save className="h-4 w-4 mr-2" />{saving ? 'Saving…' : 'Save Parent Details'}</Button>
      <Button type="button" variant="outline" disabled={saving} onClick={() => { setEditing(false); setError(''); }}>Cancel</Button>
    </div>
  </form>;

  return <div className="space-y-3">
    <div className="grid grid-cols-2 gap-4">
      <div><Label className="text-muted-foreground">Name</Label><p className="font-medium break-words">{registration.parent_name}</p></div>
      <div><Label className="text-muted-foreground">Email</Label><p className="font-medium flex items-center gap-2 break-all"><Mail className="h-4 w-4 shrink-0" />{registration.email}</p></div>
      <div><Label className="text-muted-foreground">Phone</Label><p className="font-medium flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" />{registration.phone}</p></div>
      <div><Label className="text-muted-foreground">Camp Type</Label><p className="font-medium capitalize">{registration.camp_type.replace(/-/g, ' ')}</p></div>
    </div>
    <Button variant="outline" size="sm" disabled={disabled} onClick={() => {
      setDetails({ parent_name: registration.parent_name, email: registration.email, phone: registration.phone }); setEditing(true);
    }}><Pencil className="h-4 w-4 mr-2" />Edit Parent Details</Button>
  </div>;
}