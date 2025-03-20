
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";

const Admin = () => {
  const navigate = useNavigate();
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  
  // Use the session timeout hook with 3 minutes timeout
  useSessionTimeout({
    timeoutDuration: 3 * 60 * 1000, // 3 minutes
    warningDuration: 30 * 1000, // 30 seconds warning
    redirectPath: '/',
    onTimeout: () => {
      // Additional logout logic could go here if needed
      localStorage.removeItem('isAuthorized');
    }
  });
  
  useEffect(() => {
    // Check if user is authorized (this is a simple check, in a real app use proper auth)
    const checkAuth = () => {
      // For demo purposes only - in a real app, use a proper authentication system
      const authorized = localStorage.getItem('isAuthorized') === 'true';
      setIsAuthorized(authorized);
      
      if (!authorized) {
        // Redirect unauthorized access
        toast({
          title: "Unauthorized",
          description: "You don't have permission to access this page.",
          variant: "destructive",
        });
        navigate('/');
      }
    };
    
    checkAuth();
    
    // Set authorized for demo purposes
    // In a real app, this would be handled by proper login flow
    if (!localStorage.getItem('isAuthorized')) {
      localStorage.setItem('isAuthorized', 'true');
      setIsAuthorized(true);
    }
  }, [navigate]);
  
  const handleLogout = () => {
    localStorage.removeItem('isAuthorized');
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
      duration: 3000,
    });
    navigate('/');
  };
  
  if (!isAuthorized) {
    return null; // Don't render anything while checking auth
  }
  
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">
              Session expires after 3 minutes of inactivity
            </p>
            <Button variant="outline" onClick={handleLogout}>Logout</Button>
          </div>
        </div>
        
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Admin Controls</CardTitle>
            <CardDescription>
              Manage your camp programs, registrations, and announcements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="programs">
              <TabsList className="mb-4">
                <TabsTrigger value="programs">Programs</TabsTrigger>
                <TabsTrigger value="registrations">Registrations</TabsTrigger>
                <TabsTrigger value="announcements">Announcements</TabsTrigger>
                <TabsTrigger value="gallery">Gallery</TabsTrigger>
              </TabsList>
              
              <TabsContent value="programs">
                <div className="p-4 border rounded-md">
                  <h3 className="font-semibold mb-2">Program Management</h3>
                  <p className="text-muted-foreground mb-4">Add, edit, or remove camp programs</p>
                  {/* Program management UI would go here */}
                  <div className="text-center p-8 text-muted-foreground">
                    Program management interface to be implemented
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="registrations">
                <div className="p-4 border rounded-md">
                  <h3 className="font-semibold mb-2">Registration Management</h3>
                  <p className="text-muted-foreground mb-4">View and manage program registrations</p>
                  {/* Registration management UI would go here */}
                  <div className="text-center p-8 text-muted-foreground">
                    Registration management interface to be implemented
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="announcements">
                <div className="p-4 border rounded-md">
                  <h3 className="font-semibold mb-2">Announcement Management</h3>
                  <p className="text-muted-foreground mb-4">Create and manage announcements</p>
                  {/* Announcement management UI would go here */}
                  <div className="text-center p-8 text-muted-foreground">
                    Announcement management interface to be implemented
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="gallery">
                <div className="p-4 border rounded-md">
                  <h3 className="font-semibold mb-2">Gallery Management</h3>
                  <p className="text-muted-foreground mb-4">Upload and manage gallery images</p>
                  {/* Gallery management UI would go here */}
                  <div className="text-center p-8 text-muted-foreground">
                    Gallery management interface to be implemented
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="border-t pt-4">
            <p className="text-sm text-muted-foreground">
              Only authorized administrators can access this dashboard
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Admin;
