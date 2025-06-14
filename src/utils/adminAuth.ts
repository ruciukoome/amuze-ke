import { v4 as uuidv4 } from 'uuid';
import { ROLE_PERMISSIONS } from '@/services/roleService';

export interface AdminUser {
  id: string;
  username: string;
  password: string;
  email?: string;
  role: 'CEO' | 'ADMIN' | 'HR' | 'MARKETING' | 'ACCOUNTS' | 'COACH' | 'GOVERNANCE';
  companyId: string;
  department: string;
  permissions: string[];
  reportingTo?: string;
  isSuperAdmin?: boolean; // Keep for backward compatibility
  createdAt: string;
}

export const initializeAdminUsers = () => {
  const adminUsers = [
    {
      id: '1',
      username: 'admin',
      password: 'password', 
      email: 'admin@example.com',
      role: 'ADMIN' as const,
      companyId: 'company-1',
      department: 'Administration',
      permissions: ROLE_PERMISSIONS.ADMIN,
      isSuperAdmin: true,
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      username: 'user',
      password: 'password', 
      email: 'user@example.com',
      role: 'COACH' as const,
      companyId: 'company-1',
      department: 'Programs',
      permissions: ROLE_PERMISSIONS.COACH,
      isSuperAdmin: false,
      createdAt: new Date().toISOString()
    },
    {
      id: '3',
      username: 'ceo',
      password: 'password', 
      email: 'ceo@example.com',
      role: 'CEO' as const,
      companyId: 'company-1',
      department: 'Executive',
      permissions: ROLE_PERMISSIONS.CEO,
      isSuperAdmin: true,
      createdAt: new Date().toISOString()
    },
    {
      id: '4',
      username: 'marketing',
      password: 'password', 
      email: 'marketing@example.com',
      role: 'MARKETING' as const,
      companyId: 'company-1',
      department: 'Marketing',
      permissions: ROLE_PERMISSIONS.MARKETING,
      isSuperAdmin: false,
      createdAt: new Date().toISOString()
    },
    {
      id: '5',
      username: 'hr',
      password: 'password', 
      email: 'hr@example.com',
      role: 'HR' as const,
      companyId: 'company-1',
      department: 'Human Resources',
      permissions: ROLE_PERMISSIONS.HR,
      isSuperAdmin: false,
      createdAt: new Date().toISOString()
    },
    {
      id: '6',
      username: 'accounts',
      password: 'password', 
      email: 'accounts@example.com',
      role: 'ACCOUNTS' as const,
      companyId: 'company-1',
      department: 'Finance',
      permissions: ROLE_PERMISSIONS.ACCOUNTS,
      isSuperAdmin: false,
      createdAt: new Date().toISOString()
    },
    {
      id: '7',
      username: 'governance',
      password: 'password', 
      email: 'governance@example.com',
      role: 'GOVERNANCE' as const,
      companyId: 'company-1',
      department: 'Risk & Compliance',
      permissions: ROLE_PERMISSIONS.GOVERNANCE,
      isSuperAdmin: false,
      createdAt: new Date().toISOString()
    }
  ];

  localStorage.setItem('adminUsersData', JSON.stringify(adminUsers));
  console.log('Initialized new admin users with roles:', adminUsers);
  return adminUsers;
};

export const createAdminUser = (username: string, password: string, email?: string, role: string = 'ADMIN'): AdminUser => {
  return {
    id: uuidv4(),
    username,
    password, // TODO: In production, always hash passwords
    email,
    role: role as AdminUser['role'],
    companyId: 'company-1', // Default company for demo
    department: getDepartmentByRole(role),
    permissions: getPermissionsByRole(role),
    isSuperAdmin: role === 'CEO' || role === 'ADMIN',
    createdAt: new Date().toISOString()
  };
};

const getDepartmentByRole = (role: string): string => {
  const departmentMap = {
    CEO: 'Executive',
    ADMIN: 'Administration',
    HR: 'Human Resources',
    MARKETING: 'Marketing',
    ACCOUNTS: 'Finance',
    COACH: 'Programs',
    GOVERNANCE: 'Risk & Compliance'
  };
  return departmentMap[role as keyof typeof departmentMap] || 'General';
};

const getPermissionsByRole = (role: string): string[] => {
  const permissionMap = {
    CEO: ['view_all_data', 'approve_expenses', 'view_financial_data'],
    ADMIN: ['manage_users', 'system_config', 'manage_roles'],
    HR: ['manage_employees', 'view_hr_reports', 'manage_recruitment'],
    MARKETING: ['manage_customers', 'view_customer_data', 'manage_campaigns'],
    ACCOUNTS: ['view_financial_data', 'manage_invoices'],
    COACH: ['manage_programs', 'view_student_data', 'manage_schedules'],
    GOVERNANCE: ['manage_policies', 'manage_compliance', 'manage_risk', 'view_audit_trails', 'manage_data_governance']
  };
  return permissionMap[role as keyof typeof permissionMap] || [];
};

export const authenticateAdmin = (username: string, password: string): boolean => {
  try {
    let adminUsersData = localStorage.getItem('adminUsersData');
    let adminUsers;
    
    if (!adminUsersData) {
      console.log('No admin users found, initializing new ones...');
      adminUsers = initializeAdminUsers();
    } else {
      try {
        adminUsers = JSON.parse(adminUsersData);
        // Check if we have the new role structure
        const firstUser = adminUsers[0];
        if (!firstUser.role || !firstUser.permissions) {
          console.log('Old admin structure detected, reinitializing...');
          adminUsers = initializeAdminUsers();
        }
      } catch (parseError) {
        console.log('Error parsing admin data, reinitializing...');
        adminUsers = initializeAdminUsers();
      }
    }
    
    console.log('Available admins for authentication:', adminUsers.map(u => ({ username: u.username, role: u.role })));
    
    // Find matching username and password (case sensitive)
    const admin = adminUsers.find((user: AdminUser) => 
      user.username === username && user.password === password
    );
    
    console.log('Authentication result:', !!admin, 'for username:', username);
    return !!admin;
  } catch (error) {
    console.error('Authentication error:', error);
    return false;
  }
};

export const getAdminByUsername = (username: string): AdminUser | null => {
  try {
    let adminUsersData = localStorage.getItem('adminUsersData');
    let adminUsers;
    
    if (!adminUsersData) {
      adminUsers = initializeAdminUsers();
    } else {
      try {
        adminUsers = JSON.parse(adminUsersData);
        // Check if we have the new role structure
        const firstUser = adminUsers[0];
        if (!firstUser.role || !firstUser.permissions) {
          adminUsers = initializeAdminUsers();
        }
      } catch (parseError) {
        adminUsers = initializeAdminUsers();
      }
    }
    
    return adminUsers.find((user: AdminUser) => user.username === username) || null;
  } catch (error) {
    console.error('Error getting admin by username:', error);
    return null;
  }
};
