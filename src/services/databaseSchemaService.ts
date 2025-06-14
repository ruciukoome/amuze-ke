import { supabase, isSupabaseAvailable } from './supabaseService';

export class DatabaseSchemaService {
  private static instance: DatabaseSchemaService;

  static getInstance(): DatabaseSchemaService {
    if (!DatabaseSchemaService.instance) {
      DatabaseSchemaService.instance = new DatabaseSchemaService();
    }
    return DatabaseSchemaService.instance;
  }

  private checkSupabaseAvailable() {
    if (!isSupabaseAvailable() || !supabase) {
      throw new Error('Supabase is not configured. Please set up your Supabase connection first.');
    }
  }

  async createAdminUsersTable(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Creating admin_users table...');
    
    const { error } = await supabase!.rpc('create_admin_users_table');
    if (error && !error.message.includes('already exists')) {
      console.error('Error creating admin_users table:', error);
      throw error;
    }
    
    console.log('admin_users table created successfully');
  }

  async createCustomersTable(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Creating customers table...');
    
    const { error } = await supabase!.rpc('create_customers_table');
    if (error && !error.message.includes('already exists')) {
      console.error('Error creating customers table:', error);
      throw error;
    }
    
    console.log('customers table created successfully');
  }

  async createProgramsTable(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Creating programs table...');
    
    const { error } = await supabase!.rpc('create_programs_table');
    if (error && !error.message.includes('already exists')) {
      console.error('Error creating programs table:', error);
      throw error;
    }
    
    console.log('programs table created successfully');
  }

  async createAnnouncementsTable(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Creating announcements table...');
    
    const { error } = await supabase!.rpc('create_announcements_table');
    if (error && !error.message.includes('already exists')) {
      console.error('Error creating announcements table:', error);
      throw error;
    }
    
    console.log('announcements table created successfully');
  }

  async createAuditLogsTable(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Creating audit_logs table...');
    
    const { error } = await supabase!.rpc('create_audit_logs_table');
    if (error && !error.message.includes('already exists')) {
      console.error('Error creating audit_logs table:', error);
      throw error;
    }
    
    console.log('audit_logs table created successfully');
  }

  async createSystemSettingsTable(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Creating system_settings table...');
    
    const { error } = await supabase!.rpc('create_system_settings_table');
    if (error && !error.message.includes('already exists')) {
      console.error('Error creating system_settings table:', error);
      throw error;
    }
    
    console.log('system_settings table created successfully');
  }

  async createGovernanceTables(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Creating governance tables...');
    
    const { error } = await supabase!.rpc('create_governance_tables');
    if (error && !error.message.includes('already exists')) {
      console.error('Error creating governance tables:', error);
      throw error;
    }
    
    console.log('governance tables created successfully');
  }

  async setupRowLevelSecurity(): Promise<void> {
    this.checkSupabaseAvailable();
    console.log('Setting up Row Level Security policies...');
    
    const { error } = await supabase!.rpc('setup_rls_policies');
    if (error) {
      console.error('Error setting up RLS policies:', error);
      throw error;
    }
    
    console.log('RLS policies set up successfully');
  }

  async createAllTables(): Promise<void> {
    this.checkSupabaseAvailable();
    
    try {
      console.log('Starting database schema creation...');
      
      await this.createSystemSettingsTable();
      await this.createAdminUsersTable();
      await this.createCustomersTable();
      await this.createProgramsTable();
      await this.createAnnouncementsTable();
      await this.createAuditLogsTable();
      await this.createGovernanceTables();
      await this.setupRowLevelSecurity();
      
      console.log('Database schema creation completed successfully');
    } catch (error) {
      console.error('Database schema creation failed:', error);
      throw error;
    }
  }

  async checkTableExists(tableName: string): Promise<boolean> {
    if (!isSupabaseAvailable() || !supabase) {
      return false;
    }

    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(1);
      
      return !error;
    } catch (error) {
      return false;
    }
  }

  async getSchemaStatus(): Promise<Record<string, boolean>> {
    if (!isSupabaseAvailable()) {
      return {
        system_settings: false,
        admin_users: false,
        customers: false,
        programs: false,
        announcements: false,
        audit_logs: false,
        policies: false,
        risk_assessments: false,
        compliance_records: false,
        governance_documents: false,
        workflow_tasks: false
      };
    }

    const tables = [
      'system_settings',
      'admin_users', 
      'customers',
      'programs',
      'announcements',
      'audit_logs',
      'policies',
      'risk_assessments',
      'compliance_records',
      'governance_documents',
      'workflow_tasks'
    ];
    
    const status: Record<string, boolean> = {};
    
    for (const table of tables) {
      status[table] = await this.checkTableExists(table);
    }
    
    return status;
  }
}

export const databaseSchemaService = DatabaseSchemaService.getInstance();
