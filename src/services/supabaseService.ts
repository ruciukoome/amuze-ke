// Legacy service - use src/integrations/supabase/client.ts instead
import { supabase } from '@/integrations/supabase/client';

export { supabase };

export const isSupabaseAvailable = (): boolean => {
  return !!supabase;
};

export const initializeDatabase = async (): Promise<void> => {
  // Database initialization handled via Supabase migrations
  console.log('Database initialized via Supabase migrations');
};

// Legacy services removed - use direct Supabase client from @/integrations/supabase/client.ts
