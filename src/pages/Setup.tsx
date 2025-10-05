import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SetupMarketingSystem from '@/components/admin/SetupMarketingSystem';

const Setup = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium">
            <ArrowLeft size={20} />
            Back to Home
          </Link>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">System Setup</h1>
            <p className="text-muted-foreground">
              Run this setup wizard to initialize the marketing portal with CRM and CMS functionality.
            </p>
          </div>

          <SetupMarketingSystem />

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">What happens during setup?</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>1. Database Tables:</strong> Creates tables for leads (CRM), content items (CMS), 
                campaigns, user roles, and profiles.
              </p>
              <p>
                <strong>2. Security:</strong> Sets up Row Level Security (RLS) policies to ensure data 
                is only accessible by authorized users.
              </p>
              <p>
                <strong>3. Automation:</strong> Creates triggers and functions to automatically manage 
                user profiles and track updates.
              </p>
              <p>
                <strong>4. Marketing User:</strong> Creates a marketing user account with full access 
                to CRM and CMS features.
              </p>
              <p>
                <strong>5. Form Integration:</strong> All website forms will automatically capture leads 
                in the CRM system.
              </p>
            </div>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">After Setup</h3>
            <p className="text-sm text-blue-800">
              Once setup is complete, you can login with the provided credentials and access:
            </p>
            <ul className="mt-2 space-y-1 text-sm text-blue-800 list-disc list-inside ml-2">
              <li>Leads Management (CRM) - Track all form submissions</li>
              <li>Content Management (CMS) - Create and publish content</li>
              <li>Campaign Management - Plan and track marketing campaigns</li>
              <li>Analytics Dashboard - View performance metrics</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Setup;
