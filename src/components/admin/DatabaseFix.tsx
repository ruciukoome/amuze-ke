import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@supabase/supabase-js';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

const SUPABASE_URL = "https://aoabmibxidpowfltjvvt.supabase.co";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvYWJtaWJ4aWRwb3dmbHRqdnZ0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTM1NTUwNCwiZXhwIjoyMDc0OTMxNTA0fQ.MIcJwaC2dBQYaR8o7R_ZBVrr1PB87wcURl8PAtou81Q";

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

export default function DatabaseFix() {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<boolean | null>(null);
  const [roleData, setRoleData] = useState<any>(null);

  const testHasRoleFunction = async () => {
    setTesting(true);
    setTestResult(null);
    
    try {
      const testUserId = 'db8ee881-76a9-4455-83cb-219285b0e360';
      
      // First, verify the role exists in user_roles
      const { data: roles, error: rolesError } = await supabaseAdmin
        .from('user_roles')
        .select('*')
        .eq('user_id', testUserId);

      setRoleData(roles);

      if (rolesError) {
        toast.error('Error fetching roles: ' + rolesError.message);
        setTesting(false);
        return;
      }

      console.log('User roles in database:', roles);

      // Now test the has_role function
      const { data, error } = await supabaseAdmin
        .rpc('has_role', {
          _user_id: testUserId,
          _role: 'marketing'
        });

      if (error) {
        toast.error('Error testing function: ' + error.message);
        setTestResult(false);
      } else {
        setTestResult(data);
        if (data === true) {
          toast.success('✅ has_role function is working correctly!');
        } else {
          toast.error('⚠️ has_role function returned false - needs SQL fix');
        }
      }
    } catch (error: any) {
      toast.error('Error: ' + error.message);
      setTestResult(false);
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Database Function Test</CardTitle>
        <CardDescription>
          Test the has_role() function with service role access
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={testHasRoleFunction} 
          disabled={testing}
          className="w-full"
        >
          {testing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Test has_role Function
        </Button>

        {roleData && (
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-semibold mb-2">User Roles in Database:</h4>
            <pre className="text-xs overflow-auto">
              {JSON.stringify(roleData, null, 2)}
            </pre>
          </div>
        )}

        {testResult !== null && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-muted">
            {testResult ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="font-semibold">Function returns TRUE - Working!</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-red-500" />
                <span className="font-semibold">Function returns FALSE - Run SQL fix</span>
              </>
            )}
          </div>
        )}

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-semibold mb-2">If function returns FALSE:</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Go to Supabase SQL Editor</li>
            <li>Open: <code className="text-xs bg-white px-1 py-0.5 rounded">public/supabase/fix-has-role-final.sql</code></li>
            <li>Copy and run the entire SQL script</li>
            <li>Test again using button above</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
