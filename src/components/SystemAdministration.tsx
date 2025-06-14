import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Database, 
  Users, 
  Settings, 
  Shield, 
  BarChart3, 
  FileText,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Table
} from "lucide-react";
import { migrationService } from '@/services/migrationService';
import { databaseSchemaService } from '@/services/databaseSchemaService';
import { supabase, isSupabaseAvailable } from '@/services/supabaseService';
import { toast } from "@/hooks/use-toast";

const SystemAdministration: React.FC = () => {
  const [migrationStatus, setMigrationStatus] = useState<'checking' | 'needed' | 'completed' | 'running'>('checking');
  const [migrationProgress, setMigrationProgress] = useState(0);
  const [systemHealth, setSystemHealth] = useState<'healthy' | 'warning' | 'error'>('healthy');
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected'>('disconnected');
  const [schemaStatus, setSchemaStatus] = useState<Record<string, boolean>>({});
  const [schemaSetupStatus, setSchemaSetupStatus] = useState<'checking' | 'needed' | 'completed' | 'running'>('checking');

  useEffect(() => {
    checkSystemStatus();
    checkSchemaStatus();
  }, []);

  const checkSystemStatus = async () => {
    try {
      // Check if Supabase is configured
      if (!isSupabaseAvailable()) {
        setConnectionStatus('disconnected');
        setSystemHealth('error');
        setMigrationStatus('needed');
        return;
      }

      // Check Supabase connection
      const { data, error } = await supabase!.from('system_settings').select('*').limit(1);
      if (error) {
        setConnectionStatus('disconnected');
        setSystemHealth('error');
      } else {
        setConnectionStatus('connected');
        setSystemHealth('healthy');
      }

      // Check migration status
      const isMigrated = await migrationService.checkMigrationStatus();
      setMigrationStatus(isMigrated ? 'completed' : 'needed');
    } catch (error) {
      console.error('System status check failed:', error);
      setConnectionStatus('disconnected');
      setSystemHealth('error');
    }
  };

  const checkSchemaStatus = async () => {
    try {
      if (!isSupabaseAvailable()) {
        setSchemaSetupStatus('needed');
        return;
      }

      const status = await databaseSchemaService.getSchemaStatus();
      setSchemaStatus(status);
      
      const allTablesExist = Object.values(status).every(exists => exists);
      setSchemaSetupStatus(allTablesExist ? 'completed' : 'needed');
    } catch (error) {
      console.error('Schema status check failed:', error);
      setSchemaSetupStatus('needed');
    }
  };

  const setupDatabaseSchema = async () => {
    if (!isSupabaseAvailable()) {
      toast({
        title: "Supabase Not Configured",
        description: "Please configure your Supabase connection before setting up the database schema.",
        variant: "destructive",
        duration: 5000,
      });
      return;
    }

    setSchemaSetupStatus('running');
    
    try {
      await databaseSchemaService.createAllTables();
      await checkSchemaStatus();
      
      toast({
        title: "Database Schema Created",
        description: "All database tables and policies have been set up successfully.",
        duration: 5000,
      });
    } catch (error) {
      console.error('Schema setup failed:', error);
      setSchemaSetupStatus('needed');
      
      toast({
        title: "Schema Setup Failed",
        description: "Failed to create database schema. Please check logs and try again.",
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  const runMigration = async () => {
    if (!isSupabaseAvailable()) {
      toast({
        title: "Supabase Not Configured",
        description: "Please configure your Supabase connection before running migration.",
        variant: "destructive",
        duration: 5000,
      });
      return;
    }

    setMigrationStatus('running');
    setMigrationProgress(0);
    
    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setMigrationProgress(prev => Math.min(prev + 20, 90));
      }, 500);

      await migrationService.runFullMigration();
      
      clearInterval(progressInterval);
      setMigrationProgress(100);
      setMigrationStatus('completed');
      
      toast({
        title: "Migration Completed",
        description: "All data has been successfully migrated to Supabase.",
        duration: 5000,
      });
    } catch (error) {
      console.error('Migration failed:', error);
      setMigrationStatus('needed');
      
      toast({
        title: "Migration Failed",
        description: "Failed to migrate data. Please check logs and try again.",
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  const getSystemHealthColor = () => {
    switch (systemHealth) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getConnectionStatusBadge = () => {
    return connectionStatus === 'connected' ? (
      <Badge variant="default" className="bg-green-100 text-green-800">
        <CheckCircle className="h-3 w-3 mr-1" />
        Connected
      </Badge>
    ) : (
      <Badge variant="destructive">
        <AlertTriangle className="h-3 w-3 mr-1" />
        Disconnected
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">System Administration</h2>
        <p className="text-gray-600">Manage foundational systems and data migration</p>
      </div>

      {/* Supabase Configuration Alert */}
      {!isSupabaseAvailable() && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Supabase is not configured. Please set up your Supabase connection by clicking the green Supabase button in the top right corner and configure your environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).
          </AlertDescription>
        </Alert>
      )}

      {/* System Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Database Connection</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className={`text-2xl font-bold ${getSystemHealthColor()}`}>
                {connectionStatus === 'connected' ? 'Active' : 'Offline'}
              </div>
              {getConnectionStatusBadge()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Schema Status</CardTitle>
            <Table className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">
                {schemaSetupStatus === 'completed' ? 'Ready' : 
                 schemaSetupStatus === 'running' ? 'Setting up' : 'Needs Setup'}
              </div>
              <Badge variant={schemaSetupStatus === 'completed' ? 'default' : 'secondary'}>
                {schemaSetupStatus === 'completed' ? 'Complete' : 'Pending'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Migration Status</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">
                {migrationStatus === 'completed' ? 'Complete' : 
                 migrationStatus === 'running' ? 'Running' : 'Pending'}
              </div>
              <Badge variant={migrationStatus === 'completed' ? 'default' : 'secondary'}>
                {migrationStatus === 'completed' ? 'Done' : 'Needed'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className={`text-2xl font-bold ${getSystemHealthColor()}`}>
                {systemHealth === 'healthy' ? 'Healthy' : 
                 systemHealth === 'warning' ? 'Warning' : 'Error'}
              </div>
              <Badge variant={systemHealth === 'healthy' ? 'default' : 'destructive'}>
                {systemHealth.toUpperCase()}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Database Schema Setup */}
      <Card>
        <CardHeader>
          <CardTitle>Database Schema Setup</CardTitle>
          <CardDescription>
            Create and configure the required database tables with proper relationships and security policies
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {schemaSetupStatus === 'needed' && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Database schema setup is required. This will create all necessary tables and security policies.
              </AlertDescription>
            </Alert>
          )}

          {schemaSetupStatus === 'completed' && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Database schema is properly configured with all required tables and security policies.
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(schemaStatus).map(([table, exists]) => (
              <div key={table} className="flex items-center justify-between p-2 border rounded">
                <span className="text-sm font-medium">{table}</span>
                <Badge variant={exists ? 'default' : 'secondary'}>
                  {exists ? 'Ready' : 'Missing'}
                </Badge>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button 
              onClick={setupDatabaseSchema}
              disabled={schemaSetupStatus === 'running' || schemaSetupStatus === 'completed' || !isSupabaseAvailable()}
            >
              {schemaSetupStatus === 'running' ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Setting up...
                </>
              ) : (
                'Setup Database Schema'
              )}
            </Button>
            
            <Button variant="outline" onClick={checkSchemaStatus} disabled={!isSupabaseAvailable()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Check Schema
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Migration */}
      <Card>
        <CardHeader>
          <CardTitle>Data Migration</CardTitle>
          <CardDescription>
            Migrate data from localStorage to Supabase database
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {migrationStatus === 'needed' && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Data migration is required to enable full system functionality. 
                This will move all localStorage data to Supabase.
              </AlertDescription>
            </Alert>
          )}

          {migrationStatus === 'running' && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Migration Progress</span>
                <span>{migrationProgress}%</span>
              </div>
              <Progress value={migrationProgress} className="w-full" />
            </div>
          )}

          {migrationStatus === 'completed' && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Data migration completed successfully. All systems are ready to use.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button 
              onClick={runMigration}
              disabled={migrationStatus === 'running' || migrationStatus === 'completed' || schemaSetupStatus !== 'completed' || !isSupabaseAvailable()}
            >
              {migrationStatus === 'running' ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Migrating...
                </>
              ) : (
                'Start Migration'
              )}
            </Button>
            
            <Button variant="outline" onClick={checkSystemStatus} disabled={!isSupabaseAvailable()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Status
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* System Components Status */}
      <Card>
        <CardHeader>
          <CardTitle>Foundational Systems</CardTitle>
          <CardDescription>Status of core system components</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 border rounded">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <h4 className="font-medium">Authentication System</h4>
                  <p className="text-sm text-muted-foreground">Supabase Auth integration</p>
                </div>
              </div>
              <Badge variant={isSupabaseAvailable() ? 'default' : 'secondary'}>
                {isSupabaseAvailable() ? 'Active' : 'Pending'}
              </Badge>
            </div>

            <div className="flex justify-between items-center p-3 border rounded">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-green-600" />
                <div>
                  <h4 className="font-medium">Database Services</h4>
                  <p className="text-sm text-muted-foreground">CRUD operations for all entities</p>
                </div>
              </div>
              <Badge variant={isSupabaseAvailable() ? 'default' : 'secondary'}>
                {isSupabaseAvailable() ? 'Ready' : 'Pending'}
              </Badge>
            </div>

            <div className="flex justify-between items-center p-3 border rounded">
              <div className="flex items-center gap-3">
                <BarChart3 className="h-5 w-5 text-purple-600" />
                <div>
                  <h4 className="font-medium">Audit Logging</h4>
                  <p className="text-sm text-muted-foreground">Action tracking and compliance</p>
                </div>
              </div>
              <Badge variant={isSupabaseAvailable() ? 'default' : 'secondary'}>
                {isSupabaseAvailable() ? 'Enabled' : 'Pending'}
              </Badge>
            </div>

            <div className="flex justify-between items-center p-3 border rounded">
              <div className="flex items-center gap-3">
                <Settings className="h-5 w-5 text-orange-600" />
                <div>
                  <h4 className="font-medium">System Configuration</h4>
                  <p className="text-sm text-muted-foreground">Global settings management</p>
                </div>
              </div>
              <Badge variant={schemaSetupStatus === 'completed' ? 'default' : 'secondary'}>
                {schemaSetupStatus === 'completed' ? 'Ready' : 'Pending'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SystemAdministration;
