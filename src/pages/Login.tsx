
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from "@/components/ui/use-toast";

const Login = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const success = await login(username, password);
      
      if (success) {
        toast({
          title: "Login successful",
          description: "You have been successfully logged in.",
          variant: "default",
        });
        navigate('/admin');
      } else {
        toast({
          title: "Login failed",
          description: "Invalid username or password. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login error",
        description: "An error occurred during login. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  // For demo purposes, initialize the local storage with an admin user if it doesn't exist
  React.useEffect(() => {
    const adminUsers = localStorage.getItem('adminUsersData');
    if (!adminUsers) {
      const initialAdmins = [
        {
          id: '1',
          username: 'admin',
          password: 'password', 
          email: 'admin@example.com',
          isSuperAdmin: true,
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem('adminUsersData', JSON.stringify(initialAdmins));
      console.log('Demo admin account created');
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-forest-50 px-4 relative">
      <Button 
        variant="ghost"
        size="icon"
        onClick={handleBackToHome}
        className="absolute top-4 left-4 z-10 rounded-full"
        aria-label="Back to home"
      >
        <Home size={24} className="text-gray-700" />
      </Button>
      
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">
        <h2 className="text-2xl font-bold text-center mb-6">Admin Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="username">Username</Label>
            <Input 
              type="text" 
              id="username" 
              placeholder="Enter your username" 
              required 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input 
              type="password" 
              id="password" 
              placeholder="Enter your password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Log In'}
          </Button>
          <p className="text-center text-sm text-gray-600 mt-2">
            For demo: username = 'admin', password = 'password'
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
