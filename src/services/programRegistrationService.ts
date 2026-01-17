import { supabase } from '@/integrations/supabase/client';

const CREATE_FN = 'create-program-registration';

function isFailedToFetchError(err: unknown): boolean {
  const name = (err as any)?.name;
  const msg = String((err as any)?.message ?? '').toLowerCase();
  const nestedMsg = String((err as any)?.context?.value?.message ?? '').toLowerCase();

  return (
    name === 'FunctionsFetchError' ||
    msg.includes('failed to fetch') ||
    msg.includes('failed to send a request') ||
    nestedMsg.includes('failed to fetch')
  );
}

async function createRegistrationWithFallback(params: {
  type: string;
  table: string;
  row: Record<string, any>;
}) {
  // Preferred path: Edge Function (when deployed)
  const { data: fnData, error: fnError } = await supabase.functions.invoke(CREATE_FN, {
    body: { type: params.type, row: params.row },
  });

  if (!fnError) return fnData?.data;

  // If the function isn't deployed / CORS blocks / network error, fall back to direct insert.
  if (isFailedToFetchError(fnError)) {
    const { data, error } = await supabase
      .from(params.table as any)
      .insert([params.row] as any)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

  throw fnError;
}

// Kenyan Experiences Service
export const kenyanExperiencesService = {
  async create(data: any) {
    const row = {
      parent_leader: data.parentLeader,
      participants: data.participants,
      circuit: data.circuit,
      preferred_dates: data.preferredDates,
      transport: data.transport || false,
      special_medical_needs: data.specialMedicalNeeds || null,
      email: data.email,
      phone: data.phone,
      consent_given: data.consent,
    };

    return createRegistrationWithFallback({
      type: 'kenyan-experiences',
      table: 'kenyan_experiences_registrations',
      row,
    });
  },

  async getAll(filters?: { status?: string }) {
    let query = supabase
      .from('kenyan_experiences_registrations' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('kenyan_experiences_registrations' as any)
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: any) {
    const { data, error } = await supabase
      .from('kenyan_experiences_registrations' as any)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

// Homeschooling Service
export const homeschoolingService = {
  async create(data: any) {
    const row = {
      parent_name: data.parentName,
      children: data.children,
      package: data.package,
      focus: data.focus,
      transport: data.transport || false,
      meal: data.meal || false,
      allergies: data.allergies || null,
      email: data.email,
      phone: data.phone,
      consent_given: data.consent,
    };

    return createRegistrationWithFallback({
      type: 'homeschooling',
      table: 'homeschooling_registrations',
      row,
    });
  },

  async getAll(filters?: { status?: string }) {
    let query = supabase
      .from('homeschooling_registrations' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('homeschooling_registrations' as any)
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: any) {
    const { data, error } = await supabase
      .from('homeschooling_registrations' as any)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

// School Experience Service
export const schoolExperienceService = {
  async create(data: any) {
    const row = {
      school_name: data.schoolName,
      number_of_kids: data.numberOfKids,
      number_of_adults: data.numberOfAdults,
      age_ranges: data.ageRanges,
      package: data.package,
      preferred_dates: data.preferredDates,
      location: data.location,
      number_of_students: data.numberOfStudents,
      number_of_teachers: data.numberOfTeachers,
      transport: data.transport || false,
      catering: data.catering || false,
      special_needs: data.specialNeeds || null,
      email: data.email,
      phone: data.phone,
      consent_given: data.consent,
    };

    return createRegistrationWithFallback({
      type: 'school-experience',
      table: 'school_experience_registrations',
      row,
    });
  },

  async getAll(filters?: { status?: string }) {
    let query = supabase
      .from('school_experience_registrations' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('school_experience_registrations' as any)
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: any) {
    const { data, error } = await supabase
      .from('school_experience_registrations' as any)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

// Team Building Service
export const teamBuildingService = {
  async create(data: any) {
    const row = {
      occasion: data.occasion,
      adults_number: data.adultsNumber,
      children_number: data.childrenNumber,
      age_range: data.ageRange,
      package: data.package,
      event_date: data.eventDate instanceof Date ? data.eventDate.toISOString() : data.eventDate,
      location: data.location,
      decor: data.decor || false,
      catering: data.catering || false,
      email: data.email,
      phone: data.phone,
      consent_given: data.consent,
    };

    return createRegistrationWithFallback({
      type: 'team-building',
      table: 'team_building_registrations',
      row,
    });
  },

  async getAll(filters?: { status?: string }) {
    let query = supabase
      .from('team_building_registrations' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('team_building_registrations' as any)
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: any) {
    const { data, error } = await supabase
      .from('team_building_registrations' as any)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

// Parties Service
export const partiesService = {
  async create(data: any) {
    const row = {
      occasion: data.occasion,
      parent_name: data.parentName,
      children: data.children,
      guests_number: data.guestsNumber,
      package_type: data.packageType,
      event_date: data.eventDate instanceof Date ? data.eventDate.toISOString() : data.eventDate,
      location: data.location,
      decor: data.decor || false,
      catering: data.catering || false,
      photography: data.photography || false,
      activities: data.activities || false,
      email: data.email,
      phone: data.phone,
      consent_given: data.consent,
    };

    return createRegistrationWithFallback({
      type: 'parties',
      table: 'parties_registrations',
      row,
    });
  },

  async getAll(filters?: { status?: string }) {
    let query = supabase
      .from('parties_registrations' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('parties_registrations' as any)
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: any) {
    const { data, error } = await supabase
      .from('parties_registrations' as any)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};
