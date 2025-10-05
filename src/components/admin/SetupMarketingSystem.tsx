import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, AlertCircle, Loader2, Database } from "lucide-react";
import { supabase } from '@/integrations/supabase/client';

const SetupMarketingSystem: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'needsMigration'>('idle');
  const [message, setMessage] = useState('');
  const [credentials, setCredentials] = useState<{
    email: string;
    password: string;
    loginUrl: string;
  } | null>(null);
  const [migrationSql, setMigrationSql] = useState<string>('');

  const runSetup = async () => {
    setIsRunning(true);
    setStatus('idle');
    setMessage('Setting up marketing system...');

    try {
      const { data, error } = await supabase.functions.invoke('setup-marketing-system', {
        body: {}
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        setStatus('success');
        setMessage(data.message);
        setCredentials(data.credentials);
      } else if (data.requiresMigration) {
        setStatus('needsMigration');
        setMessage(data.error);
        // Fetch migration SQL file
        try {
          const response = await fetch('/supabase/migrations/20250105_marketing_system_setup.sql');
          const sql = await response.text();
          setMigrationSql(sql);
        } catch (e) {
          console.error('Could not load migration file:', e);
        }
      } else {
        throw new Error(data.error || 'Setup failed');
      }
    } catch (error) {
      console.error('Setup error:', error);
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Marketing System Setup
        </CardTitle>
        <CardDescription>
          Two-step setup: Run SQL migration in Supabase, then create marketing user
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            This will automatically:
          </p>
          <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1 ml-2">
            <li>Check if database schema is set up (guides you if not)</li>
            <li>Create the marketing user account (marketing@amusekenya.co.ke)</li>
            <li>Assign the marketing role to the user</li>
          </ul>
        </div>

        {(status === 'idle' || status === 'needsMigration') && !isRunning && (
          <Button onClick={runSetup} disabled={isRunning} className="w-full">
            {isRunning ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating user...
              </>
            ) : status === 'needsMigration' ? (
              <>
                <Database className="mr-2 h-4 w-4" />
                Create Marketing User
              </>
            ) : (
              <>
                <Database className="mr-2 h-4 w-4" />
                Run Setup
              </>
            )}
          </Button>
        )}

        {isRunning && (
          <Alert>
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {status === 'success' && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <div className="space-y-2">
                <p className="font-medium">{message}</p>
                {credentials && (
                  <div className="mt-3 p-3 bg-white rounded border border-green-200">
                    <p className="font-semibold text-sm mb-2">Login Credentials:</p>
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Email:</span> {credentials.email}</p>
                      <p><span className="font-medium">Password:</span> {credentials.password}</p>
                      <p className="mt-2">
                        <a 
                          href={credentials.loginUrl} 
                          className="text-green-600 hover:text-green-700 underline"
                        >
                          Go to Login →
                        </a>
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {status === 'needsMigration' && (
          <Alert className="border-blue-200 bg-blue-50">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <div className="space-y-3">
                <p className="font-medium">{message}</p>
                <div className="text-sm space-y-2">
                  <p><strong>Please run the SQL migration first:</strong></p>
                  <ol className="list-decimal list-inside space-y-1 ml-2">
                    <li>Go to your Supabase dashboard</li>
                    <li>Navigate to SQL Editor</li>
                    <li>Copy and paste the SQL from the file below</li>
                    <li>Run the query</li>
                    <li>Come back and click "Create Marketing User"</li>
                  </ol>
                  <p className="mt-2">
                    <strong>Migration file:</strong> <code className="bg-blue-100 px-2 py-1 rounded text-xs">supabase/migrations/20250105_marketing_system_setup.sql</code>
                  </p>
                  <div className="mt-2">
                    <a 
                      href="https://supabase.com/dashboard/project/_/sql/new" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 underline text-sm"
                    >
                      Open Supabase SQL Editor →
                    </a>
                  </div>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {status === 'error' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-3">
                <p className="font-medium">Edge function deployment pending</p>
                <p className="text-sm">The automated user creation isn't available yet. Please create the marketing user manually:</p>
                
                <div className="text-sm space-y-2 bg-white p-3 rounded border">
                  <p className="font-semibold">Manual Setup Steps:</p>
                  <ol className="list-decimal list-inside space-y-1 ml-2">
                    <li>Go to Supabase Dashboard → Authentication → Users</li>
                    <li>Click "Add user" → "Create new user"</li>
                    <li>Email: <code className="bg-gray-100 px-1">marketing@amusekenya.co.ke</code></li>
                    <li>Password: <code className="bg-gray-100 px-1">Marketing2025!</code></li>
                    <li>Check "Auto Confirm User"</li>
                    <li>Click "Create user" and copy the user ID</li>
                    <li>Go to SQL Editor and run:</li>
                  </ol>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto mt-2">
{`INSERT INTO public.user_roles (user_id, role)
VALUES ('PASTE_USER_ID_HERE'::uuid, 'marketing');`}
                  </pre>
                </div>

                <div className="flex gap-2">
                  <a 
                    href="https://supabase.com/dashboard/project/_/auth/users" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm underline text-blue-600 hover:text-blue-700"
                  >
                    Open User Management →
                  </a>
                  <a 
                    href="https://supabase.com/dashboard/project/_/sql/new" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm underline text-blue-600 hover:text-blue-700"
                  >
                    Open SQL Editor →
                  </a>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> This setup can be run multiple times safely. It will skip steps that are already completed.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default SetupMarketingSystem;
