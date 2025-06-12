
import { v4 as uuidv4 } from 'uuid';

export interface AdminUser {
  id: string;
  username: string;
  password: string;
  email?: string;
  role: 'CEO' | 'ADMIN' | 'HR' | 'MARKETING' | 'ACCOUNTS' | 'COACH';
  companyId: string;
  department: string;
  permissions: string[];
  reportingTo?: string;
  isSuperAdmin?: boolean; // Keep for backward compatibility
  createdAt: string;
}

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
    COACH: 'Programs'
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
    COACH: ['manage_programs', 'view_student_data', 'manage_schedules']
  };
  return permissionMap[role as keyof typeof permissionMap] || [];
};

export const authenticateAdmin = (username: string, password: string): boolean => {
  try {
    const adminUsersData = localStorage.getItem('adminUsersData');
    if (!adminUsersData) {
      console.error('No admin users found in localStorage');
      return false;
    }
    
    const adminUsers = JSON.parse(adminUsersData);
    console.log('Available admins:', adminUsers);
    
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
    const adminUsersData = localStorage.getItem('adminUsersData');
    if (!adminUsersData) {
      return null;
    }
    
    const adminUsers = JSON.parse(adminUsersData);
    return adminUsers.find((user: AdminUser) => user.username === username) || null;
  } catch (error) {
    console.error('Error getting admin by username:', error);
    return null;
  }
};
