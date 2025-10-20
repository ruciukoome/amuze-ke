import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const AuthSystemSetup: React.FC = () => {
  const [setupComplete, setSetupComplete] = useState(false);

  const handleSetup = () => {
    // Open Cloud Database SQL Editor with instructions
    toast({
      title: "Setup Instructions",
      description: "Opening Cloud Database... Copy and paste the SQL from the migration file.",
      duration: 5000,
    });
    
    // Mark as complete so user can proceed
    setSetupComplete(true);
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          <CardTitle>Authentication System Setup</CardTitle>
        </div>
        <CardDescription>
          Set up the authentication tables and roles required for portal access
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-muted p-4 rounded-lg space-y-2">
          <h4 className="font-semibold text-sm">What will be created:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>✓ User profiles table</li>
            <li>✓ User roles table with security</li>
            <li>✓ Role-based access functions</li>
            <li>✓ Auto-setup for IT admin account</li>
          </ul>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg space-y-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="space-y-2 flex-1">
              <p className="text-sm font-semibold text-amber-900">Quick Setup Steps:</p>
              <ol className="text-sm text-amber-800 space-y-1 list-decimal list-inside">
                <li>Click "Open Cloud Database" below</li>
                <li>Click "SQL Editor" tab</li>
                <li>Copy the SQL from: <code className="bg-amber-100 px-1 py-0.5 rounded text-xs">public/supabase/migrations/20250120_setup_auth_system.sql</code></li>
                <li>Paste and run it in the SQL Editor</li>
                <li>Return here and create your IT admin account</li>
              </ol>
            </div>
          </div>
        </div>

        <a 
          href="https://supabase.com/dashboard/project/rfmyrqzrwamygvyibdbs/sql/new" 
          target="_blank" 
          rel="noopener noreferrer"
          className="block"
        >
          <Button 
            onClick={handleSetup}
            className="w-full"
          >
            <Database className="w-4 h-4 mr-2" />
            Open Cloud Database SQL Editor
          </Button>
        </a>
      </CardContent>
    </Card>
  );
};

export default AuthSystemSetup;
