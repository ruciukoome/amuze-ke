import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SetupMarketingSystem from '@/components/admin/SetupMarketingSystem';
import SeedCMSButton from '@/components/admin/SeedCMSButton';
import DatabaseFix from '@/components/admin/DatabaseFix';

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
          
          <SeedCMSButton />

          <DatabaseFix />

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">Setup Process (2 Steps)</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>
                <strong className="text-foreground">Step 1: Run SQL Migration</strong>
                <p className="mt-1">
                  The database schema needs to be set up first. You'll need to run a SQL migration 
                  file in your Supabase dashboard. The setup wizard will guide you with a link.
                </p>
                <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
                  <li>Creates tables for leads, content, campaigns, user roles, and profiles</li>
                  <li>Sets up Row Level Security (RLS) policies</li>
                  <li>Creates helper functions and triggers</li>
                </ul>
              </div>
              <div>
                <strong className="text-foreground">Step 2: Create Marketing User</strong>
                <p className="mt-1">
                  Once the database is set up, click "Run Setup" to automatically create 
                  the marketing user account and assign the marketing role.
                </p>
              </div>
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
