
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
  const adminUsers = JSON.parse(localStorage.getItem('adminUsersData') || '[]');
  const admin = adminUsers.find((user: AdminUser) => 
    user.username === username && user.password === password
  );
  return !!admin;
};

export const getAdminByUsername = (username: string): AdminUser | null => {
  const adminUsers = JSON.parse(localStorage.getItem('adminUsersData') || '[]');
  return adminUsers.find((user: AdminUser) => user.username === username) || null;
};
