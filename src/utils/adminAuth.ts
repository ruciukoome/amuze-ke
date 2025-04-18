
import { v4 as uuidv4 } from 'uuid';

export interface AdminUser {
  id: string;
  username: string;
  password: string;
  email?: string;
  isSuperAdmin?: boolean;
  createdAt: string;
}

export const createAdminUser = (username: string, password: string, email?: string, isSuperAdmin: boolean = false): AdminUser => {
  return {
    id: uuidv4(),
    username,
    password, // TODO: In production, always hash passwords
    email,
    isSuperAdmin,
    createdAt: new Date().toISOString()
  };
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
