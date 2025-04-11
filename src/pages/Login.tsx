
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement actual login logic
    console.log('Login attempted');
    // For now, just navigate to admin as a placeholder
    navigate('/admin');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-forest-50 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md relative">
        <Button 
          variant="ghost"
          size="icon"
          onClick={handleBackToHome}
          className="absolute top-4 left-4 rounded-full"
          aria-label="Back to home"
        >
          <Home size={24} className="text-gray-700" /> {/* Increased size for better visibility */}
        </Button>
        
        <h2 className="text-2xl font-bold text-center mb-6">Login to Amuse.Ke</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input 
              type="email" 
              id="email" 
              placeholder="Enter your email" 
              required 
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input 
              type="password" 
              id="password" 
              placeholder="Enter your password" 
              required 
            />
          </div>
          <Button type="submit" className="w-full">
            Log In
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;
