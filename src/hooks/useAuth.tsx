
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authenticateAdmin, getAdminByUsername } from '@/utils/adminAuth';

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
    const storedUser = localStorage.getItem('currentAdmin');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsSuperAdmin(!!parsedUser.isSuperAdmin);
      } catch (error) {
        console.error('Failed to parse stored user data:', error);
        localStorage.removeItem('currentAdmin');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      if (authenticateAdmin(username, password)) {
        const adminUser = getAdminByUsername(username);
        if (adminUser) {
          localStorage.setItem('currentAdmin', JSON.stringify(adminUser));
          setUser(adminUser);
          setIsSuperAdmin(!!adminUser.isSuperAdmin);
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
