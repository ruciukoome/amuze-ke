
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { ROLES } from '@/services/roleService';
import CEODashboard from './portals/CEODashboard';
import MarketingPortal from './portals/MarketingPortal';
import HRPortal from './portals/HRPortal';
import AccountsPortal from './portals/AccountsPortal';
import CoachPortal from './portals/CoachPortal';
import AdminDashboard from './AdminDashboard';

const RoleBasedPortal = () => {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading...</div>;
  }

  // Map roles to their respective portal components
  const rolePortalMap = {
    [ROLES.CEO]: <CEODashboard />,
    [ROLES.MARKETING]: <MarketingPortal />,
    [ROLES.HR]: <HRPortal />,
    [ROLES.ACCOUNTS]: <AccountsPortal />,
    [ROLES.COACH]: <CoachPortal />,
    [ROLES.ADMIN]: <AdminDashboard />
  };

  // Get the appropriate portal component based on user role
  const PortalComponent = rolePortalMap[user.role as keyof typeof rolePortalMap] || <AdminDashboard />;

  return (
    <div className="min-h-screen bg-gray-50">
      {PortalComponent}
    </div>
  );
};

export default RoleBasedPortal;
