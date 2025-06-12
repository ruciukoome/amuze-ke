
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authenticateAdmin, getAdminByUsername } from '@/utils/adminAuth';
import { ROLE_PERMISSIONS } from '@/services/roleService';

interface AuthContextType {
  user: any | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    // Check if user is already logged in from localStorage
    try {
      const storedUser = localStorage.getItem('currentAdmin');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsSuperAdmin(!!parsedUser.isSuperAdmin || parsedUser.role === 'CEO');
        console.log('Auth restored for:', parsedUser.username, 'Role:', parsedUser.role);
      }
    } catch (error) {
      console.error('Failed to parse stored user data:', error);
      localStorage.removeItem('currentAdmin');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      console.log('Login attempt for:', username);
      // Ensure we have admin users in localStorage for demo purposes
      const adminUsers = localStorage.getItem('adminUsersData');
      if (!adminUsers) {
        const initialAdmins = [
          {
            id: '1',
            username: 'admin',
            password: 'password', 
            email: 'admin@example.com',
            role: 'ADMIN',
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
            role: 'COACH',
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
            role: 'CEO',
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
            role: 'MARKETING',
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
            role: 'HR',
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
            role: 'ACCOUNTS',
            companyId: 'company-1',
            department: 'Finance',
            permissions: ROLE_PERMISSIONS.ACCOUNTS,
            isSuperAdmin: false,
            createdAt: new Date().toISOString()
          }
        ];
        localStorage.setItem('adminUsersData', JSON.stringify(initialAdmins));
        console.log('Created demo admin accounts during login attempt');
      }

      const isAuthenticated = authenticateAdmin(username, password);
      console.log('Authentication result:', isAuthenticated);
      
      if (isAuthenticated) {
        const adminUser = getAdminByUsername(username);
        console.log('Admin user found:', adminUser);
        
        if (adminUser) {
          const userToStore = {
            id: adminUser.id,
            username: adminUser.username,
            email: adminUser.email,
            role: adminUser.role,
            department: adminUser.department,
            permissions: adminUser.permissions,
            companyId: adminUser.companyId,
            isSuperAdmin: adminUser.isSuperAdmin || adminUser.role === 'CEO'
          };
          
          localStorage.setItem('currentAdmin', JSON.stringify(userToStore));
          setUser(userToStore);
          setIsSuperAdmin(!!userToStore.isSuperAdmin);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('currentAdmin');
    setUser(null);
    setIsSuperAdmin(false);
  };

  // Create the context value object
  const contextValue: AuthContextType = {
    user,
    isLoading,
    login,
    logout,
    isAuthenticated: !!user,
    isSuperAdmin
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default useAuth;
