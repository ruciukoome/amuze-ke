import { supabase } from '@/integrations/supabase/client';

export const coachAccessService = {
  async checkAccess(userId: string): Promise<boolean> {
    const { data, error } = await (supabase as any).rpc('has_record_portal_access', {
      _user_id: userId
    });
    if (error) {
      console.error('Error checking coach access:', error);
      return false;
    }
    return !!data;
  },

  async grantAccess(userId: string, grantedBy: string): Promise<boolean> {
    // Upsert: if row exists, clear revoked_at; otherwise insert
    const { error } = await (supabase as any)
      .from('coach_record_access')
      .upsert(
        {
          user_id: userId,
          granted_by: grantedBy,
          granted_at: new Date().toISOString(),
          revoked_at: null
        },
        { onConflict: 'user_id' }
      );
    if (error) {
      console.error('Error granting access:', error);
      return false;
    }
    return true;
  },

  async revokeAccess(userId: string): Promise<boolean> {
    const { error } = await (supabase as any)
      .from('coach_record_access')
      .update({ revoked_at: new Date().toISOString() })
      .eq('user_id', userId);
    if (error) {
      console.error('Error revoking access:', error);
      return false;
    }
    return true;
  },

  async listCoachAccess(): Promise<Record<string, boolean>> {
    const { data, error } = await (supabase as any)
      .from('coach_record_access')
      .select('user_id, revoked_at');
    if (error) {
      console.error('Error listing coach access:', error);
      return {};
    }
    const map: Record<string, boolean> = {};
    (data || []).forEach((row: any) => {
      map[row.user_id] = row.revoked_at === null;
    });
    return map;
  }
};
