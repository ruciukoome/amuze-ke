import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  getPrograms, 
  getRegistrations, 
  getAnnouncements, 
  getAdminUserById,
  saveAnnouncement, 
  saveProgram, 
  deleteProgram, 
  deleteAnnouncement,
  saveToLocalStorage
} from "@/services/dataService";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PlusCircle, Trash2, Edit, LogOut, AlertTriangle } from "lucide-react";
import AdminUsers from "@/components/AdminUsers";

interface Program {
  id: string;
  title: string;
  ageRange: string;
  description: string;
  iconType: string;
  colorAccent: string;
  startDate: string;
  duration: string;
  rates: {
    halfDayMorning: number;
    halfDayAfternoon: number;
    fullDay: number;
  };
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'low' | 'medium' | 'high';
}

interface Registration {
  id: string;
  parentName: string;
  email: string;
  phone: string;
  childName: string;
  childAge: string;
  programId: string;
  timeSlot: 'morning' | 'afternoon' | 'fullDay';
  paymentMethod: 'card' | 'mpesa';
  paymentStatus: 'pending' | 'completed';
  createdAt: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentAdminUsername, setCurrentAdminUsername] = useState<string>('');
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);

  const [programDialogOpen, setProgramDialogOpen] = useState(false);
  const [currentProgram, setCurrentProgram] = useState<Partial<Program> | null>(null);

  const [announcementDialogOpen, setAnnouncementDialogOpen] = useState(false);
  const [currentAnnouncement, setCurrentAnnouncement] = useState<Partial<Announcement> | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useSessionTimeout({
    timeoutDuration: 3 * 60 * 1000,
    warningDuration: 30 * 1000,
    redirectPath: '/',
    onTimeout: () => {
      localStorage.removeItem('isAuthorized');
    }
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (username === 'admin' && password === 'password') {
      localStorage.setItem('isAuthorized', 'true');
      localStorage.setItem('adminUsername', username);
      setCurrentAdminUsername(username);
      setIsAuthorized(true);
      setLoginError('');
      setIsSuperAdmin(true);
      
      toast({
        title: "Welcome Admin",
        description: "You have successfully logged in.",
        duration: 3000,
      });
    } else {
      const adminUsers = getAdminUserById(username, password);
      if (adminUsers) {
        localStorage.setItem('isAuthorized', 'true');
        localStorage.setItem('adminUsername', username);
        setCurrentAdminUsername(username);
        setIsAuthorized(true);
        setLoginError('');
        setIsSuperAdmin(!!adminUsers.isSuperAdmin);
        
        toast({
          title: `Welcome ${username}`,
          description: "You have successfully logged in.",
          duration: 3000,
        });
      } else {
        setLoginError('Invalid username or password');
        
        toast({
          title: "Login Failed",
          description: "Invalid username or password.",
          variant: "destructive",
          duration: 3000,
        });
      }
    }
  };

  useEffect(() => {
    const checkAuth = () => {
      const authorized = localStorage.getItem('isAuthorized') === 'true';
      setIsAuthorized(authorized);
      
      if (!authorized) {
        setIsLoading(false);
      } else {
        const username = localStorage.getItem('adminUsername') || 'admin';
        setCurrentAdminUsername(username);
        
        const adminUser = getAdminUserById(username);
        setIsSuperAdmin(!!adminUser?.isSuperAdmin);
        
        loadData();
      }
    };
    
    checkAuth();
  }, [navigate]);

  const loadData = () => {
    setIsLoading(true);
    
    try {
      setPrograms(getPrograms());
      setRegistrations(getRegistrations());
      setAnnouncements(getAnnouncements());
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthorized');
    localStorage.removeItem('adminUsername');
    setIsAuthorized(false);
    setCurrentAdminUsername('');
    setIsSuperAdmin(false);
    
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
      duration: 3000,
    });
  };

  const handleEditProgram = (program: Program) => {
    setCurrentProgram({...program});
    setProgramDialogOpen(true);
  };

  const handleNewProgram = () => {
    setCurrentProgram({
      title: '',
      ageRange: '',
      description: '',
      iconType: 'TreePine',
      colorAccent: 'accent-forest',
      startDate: '',
      duration: '',
      rates: {
        halfDayMorning: 1500,
        halfDayAfternoon: 1500,
        fullDay: 2500
      }
    });
    setProgramDialogOpen(true);
  };

  const handleSaveProgram = () => {
    if (!currentProgram) return;
    
    try {
      const savedProgram = saveProgram(currentProgram, currentAdminUsername);
      
      setPrograms(prevPrograms => {
        if (currentProgram.id) {
          return prevPrograms.map(p => p.id === savedProgram.id ? savedProgram : p);
        } else {
          return [...prevPrograms, savedProgram];
        }
      });
      
      saveToLocalStorage();
      setProgramDialogOpen(false);
      
      toast({
        title: "Success",
        description: `Program ${currentProgram.id ? 'updated' : 'created'} successfully.`,
        duration: 3000,
      });
    } catch (error) {
      console.error('Error saving program:', error);
      toast({
        title: "Error",
        description: "Failed to save program. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProgram = (id: string) => {
    if (window.confirm('Are you sure you want to delete this program?')) {
      try {
        const adminUsername = localStorage.getItem('adminUsername') || 'admin';
        const success = deleteProgram(id, adminUsername);
        
        if (success) {
          setPrograms(prevPrograms => prevPrograms.filter(p => p.id !== id));
          saveToLocalStorage();
          
          toast({
            title: "Success",
            description: "Program deleted successfully.",
            duration: 3000,
          });
        }
      } catch (error) {
        console.error('Error deleting program:', error);
        toast({
          title: "Error",
          description: "Failed to delete program. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleEditAnnouncement = (announcement: Announcement) => {
    setCurrentAnnouncement({...announcement});
    setAnnouncementDialogOpen(true);
  };

  const handleNewAnnouncement = () => {
    setCurrentAnnouncement({
      title: '',
      content: '',
      date: new Date().toISOString().split('T')[0],
      priority: 'medium'
    });
    setAnnouncementDialogOpen(true);
  };

  const handleSaveAnnouncement = () => {
    if (!currentAnnouncement) return;
    
    try {
      const savedAnnouncement = saveAnnouncement(currentAnnouncement, currentAdminUsername);
      
      setAnnouncements(prevAnnouncements => {
        if (currentAnnouncement.id) {
          return prevAnnouncements.map(a => a.id === savedAnnouncement.id ? savedAnnouncement : a);
        } else {
          return [...prevAnnouncements, savedAnnouncement];
        }
      });
      
      saveToLocalStorage();
      setAnnouncementDialogOpen(false);
      
      toast({
        title: "Success",
        description: `Announcement ${currentAnnouncement.id ? 'updated' : 'created'} successfully.`,
        duration: 3000,
      });
    } catch (error) {
      console.error('Error saving announcement:', error);
      toast({
        title: "Error",
        description: "Failed to save announcement. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAnnouncement = (id: string) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        const adminUsername = localStorage.getItem('adminUsername') || 'admin';
        const success = deleteAnnouncement(id, adminUsername);
        
        if (success) {
          setAnnouncements(prevAnnouncements => prevAnnouncements.filter(a => a.id !== id));
          saveToLocalStorage();
          
          toast({
            title: "Success",
            description: "Announcement deleted successfully.",
            duration: 3000,
          });
        }
      } catch (error) {
        console.error('Error deleting announcement:', error);
        toast({
          title: "Error",
          description: "Failed to delete announcement. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Admin Login</CardTitle>
            <CardDescription>
              Please login to access the admin dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{loginError}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input 
                  id="username" 
                  type="text" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Login
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-sm text-gray-500">
              For demo: username = 'admin', password = 'password'
            </p>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-lg text-gray-700">Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-2 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-8 gap-2">
          <h1 className="text-xl md:text-3xl font-bold">Admin Dashboard</h1>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4 w-full md:w-auto">
            <p className="text-xs md:text-sm text-muted-foreground">
              Logged in as: <span className="font-semibold">{currentAdminUsername}</span>
              {isSuperAdmin && <span className="ml-1 text-amber-600">(Super Admin)</span>}
            </p>
            <p className="text-xs md:text-sm text-muted-foreground">
              Session expires after 3 minutes
            </p>
            <Button variant="outline" size={isMobile ? "sm" : "default"} onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
        
        <Card className="mb-4 md:mb-8">
          <CardHeader className="pb-2">
            <CardTitle>Admin Controls</CardTitle>
            <CardDescription>
              Manage your camp programs, registrations, and announcements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="programs" className="space-y-4">
              <ScrollArea className="w-full whitespace-nowrap rounded-md p-1">
                <TabsList className="mb-2 w-full md:w-auto">
                  <TabsTrigger value="programs" className="text-xs md:text-sm px-2 md:px-4">Programs</TabsTrigger>
                  <TabsTrigger value="registrations" className="text-xs md:text-sm px-2 md:px-4">Registrations</TabsTrigger>
                  <TabsTrigger value="announcements" className="text-xs md:text-sm px-2 md:px-4">Announcements</TabsTrigger>
                  <TabsTrigger value="admins" className="text-xs md:text-sm px-2 md:px-4">Admins</TabsTrigger>
                  <TabsTrigger value="gallery" className="text-xs md:text-sm px-2 md:px-4">Gallery</TabsTrigger>
                </TabsList>
              </ScrollArea>
              
              <TabsContent value="programs">
                <div className="p-2 md:p-4 border rounded-md">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Program Management</h3>
                    <Button onClick={handleNewProgram} size={isMobile ? "sm" : "default"}>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Program
                    </Button>
                  </div>
                  
                  <ScrollArea className="h-[300px] md:h-[400px] rounded-md border p-2 md:p-4">
                    <div className="space-y-4">
                      {programs.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">No programs found</p>
                      ) : (
                        programs.map((program) => (
                          <div key={program.id} className="p-2 md:p-4 border rounded-md">
                            <div className="flex flex-col md:flex-row justify-between items-start gap-2">
                              <div>
                                <h4 className="font-medium">{program.title}</h4>
                                <p className="text-sm text-gray-600">{program.ageRange}</p>
                                <p className="text-sm mt-1">{program.description.length > 100 && isMobile ? 
                                  program.description.substring(0, 100) + '...' : 
                                  program.description}</p>
                                <div className="mt-2 text-sm">
                                  <span className="font-medium">Starts:</span> {program.startDate} | 
                                  <span className="font-medium ml-2">Duration:</span> {program.duration}
                                </div>
                              </div>
                              <div className="flex space-x-2 mt-2 md:mt-0">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => handleEditProgram(program)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  size="sm" 
                                  onClick={() => handleDeleteProgram(program.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </TabsContent>
              
              <TabsContent value="registrations">
                <div className="p-2 md:p-4 border rounded-md">
                  <h3 className="font-semibold mb-4">Registration Management</h3>
                  
                  <ScrollArea className="h-[300px] md:h-[400px] rounded-md border p-2 md:p-4">
                    {registrations.length === 0 ? (
                      <p className="text-center text-gray-500 py-4">No registrations found</p>
                    ) : (
                      <div className="space-y-4">
                        {registrations.map((registration) => {
                          const program = programs.find(p => p.id === registration.programId);
                          
                          return (
                            <div key={registration.id} className="p-2 md:p-4 border rounded-md">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
                                <div>
                                  <h4 className="font-medium">{registration.childName}</h4>
                                  <p className="text-sm text-gray-600">Age: {registration.childAge}</p>
                                  <p className="text-sm">Program: {program?.title || 'Unknown program'}</p>
                                  <p className="text-sm">Time Slot: {registration.timeSlot}</p>
                                </div>
                                <div>
                                  <p className="text-sm">Parent: {registration.parentName}</p>
                                  <p className="text-sm">Email: {registration.email}</p>
                                  <p className="text-sm">Phone: {registration.phone}</p>
                                  <p className="text-sm">
                                    Payment: {registration.paymentMethod} ({registration.paymentStatus})
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </TabsContent>
              
              <TabsContent value="announcements">
                <div className="p-2 md:p-4 border rounded-md">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold">Announcement Management</h3>
                    <Button onClick={handleNewAnnouncement} size={isMobile ? "sm" : "default"}>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Announcement
                    </Button>
                  </div>
                  
                  <ScrollArea className="h-[300px] md:h-[400px] rounded-md border p-2 md:p-4">
                    <div className="space-y-4">
                      {announcements.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">No announcements found</p>
                      ) : (
                        announcements.map((announcement) => (
                          <div key={announcement.id} className="p-2 md:p-4 border rounded-md">
                            <div className="flex flex-col md:flex-row justify-between items-start gap-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span 
                                    className={`inline-block w-2 h-2 rounded-full ${
                                      announcement.priority === 'high' ? 'bg-red-500' : 
                                      announcement.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                    }`} 
                                  />
                                  <h4 className="font-medium">{announcement.title}</h4>
                                </div>
                                <p className="text-sm text-gray-600">{new Date(announcement.date).toLocaleDateString()}</p>
                                <p className="text-sm mt-1">{announcement.content.length > 100 && isMobile ? 
                                  announcement.content.substring(0, 100) + '...' : 
                                  announcement.content}</p>
                              </div>
                              <div className="flex space-x-2 mt-2 md:mt-0">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => handleEditAnnouncement(announcement)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  size="sm" 
                                  onClick={() => handleDeleteAnnouncement(announcement.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </TabsContent>
              
              <TabsContent value="admins">
                {isSuperAdmin ? (
                  <AdminUsers currentAdminUsername={currentAdminUsername} />
                ) : (
                  <div className="p-4 border rounded-md">
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Access Restricted</AlertTitle>
                      <AlertDescription>
                        Only super admins can manage administrator accounts.
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="gallery">
                <div className="p-2 md:p-4 border rounded-md">
                  <h3 className="font-semibold mb-2">Gallery Management</h3>
                  <p className="text-muted-foreground mb-4">Upload and manage gallery images</p>
                  <div className="text-center p-8 text-muted-foreground">
                    Gallery management interface to be implemented
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="border-t pt-4">
            <p className="text-xs md:text-sm text-muted-foreground">
              All changes are logged for accountability
            </p>
          </CardFooter>
        </Card>
      </div>
      
      <Dialog open={programDialogOpen} onOpenChange={setProgramDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {currentProgram?.id ? 'Edit Program' : 'Create New Program'}
            </DialogTitle>
            <DialogDescription>
              Fill in the program details below
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={currentProgram?.title || ''}
                onChange={(e) => setCurrentProgram(prev => ({...prev!, title: e.target.value}))}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="ageRange" className="text-right">
                Age Range
              </Label>
              <Input
                id="ageRange"
                value={currentProgram?.ageRange || ''}
                onChange={(e) => setCurrentProgram(prev => ({...prev!, ageRange: e.target.value}))}
                className="col-span-3"
                placeholder="e.g. Ages 8-11"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Input
                id="description"
                value={currentProgram?.description || ''}
                onChange={(e) => setCurrentProgram(prev => ({...prev!, description: e.target.value}))}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="startDate" className="text-right">
                Start Date
              </Label>
              <Input
                id="startDate"
                value={currentProgram?.startDate || ''}
                onChange={(e) => setCurrentProgram(prev => ({...prev!, startDate: e.target.value}))}
                className="col-span-3"
                placeholder="e.g. June 15, 2024"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="duration" className="text-right">
                Duration
              </Label>
              <Input
                id="duration"
                value={currentProgram?.duration || ''}
                onChange={(e) => setCurrentProgram(prev => ({...prev!, duration: e.target.value}))}
                className="col-span-3"
                placeholder="e.g. 2 Weeks"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="halfDayMorning" className="text-right">
                Morning Rate
              </Label>
              <Input
                id="halfDayMorning"
                type="number"
                value={currentProgram?.rates?.halfDayMorning || 0}
                onChange={(e) => setCurrentProgram(prev => {
                  if (!prev) return prev;
                  const currentRates = prev.rates || { halfDayMorning: 0, halfDayAfternoon: 0, fullDay: 0 };
                  return {
                    ...prev,
                    rates: {
                      ...currentRates,
                      halfDayMorning: Number(e.target.value)
                    }
                  };
                })}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="halfDayAfternoon" className="text-right">
                Afternoon Rate
              </Label>
              <Input
                id="halfDayAfternoon"
                type="number"
                value={currentProgram?.rates?.halfDayAfternoon || 0}
                onChange={(e) => setCurrentProgram(prev => {
                  if (!prev) return prev;
                  const currentRates = prev.rates || { halfDayMorning: 0, halfDayAfternoon: 0, fullDay: 0 };
                  return {
                    ...prev,
                    rates: {
                      ...currentRates,
                      halfDayAfternoon: Number(e.target.value)
                    }
                  };
                })}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fullDay" className="text-right">
                Full Day Rate
              </Label>
              <Input
                id="fullDay"
                type="number"
                value={currentProgram?.rates?.fullDay || 0}
                onChange={(e) => setCurrentProgram(prev => {
                  if (!prev) return prev;
                  const currentRates = prev.rates || { halfDayMorning: 0, halfDayAfternoon: 0, fullDay: 0 };
                  return {
                    ...prev,
                    rates: {
                      ...currentRates,
                      fullDay: Number(e.target.value)
                    }
                  };
                })}
                className="col-span-3"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setProgramDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveProgram}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={announcementDialogOpen} onOpenChange={setAnnouncementDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {currentAnnouncement?.id ? 'Edit Announcement' : 'Create New Announcement'}
            </DialogTitle>
            <DialogDescription>
              Fill in the announcement details below
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={currentAnnouncement?.title || ''}
                onChange={(e) => setCurrentAnnouncement(prev => ({...prev!, title: e.target.value}))}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={currentAnnouncement?.date || ''}
                onChange={(e) => setCurrentAnnouncement(prev => ({...prev!, date: e.target.value}))}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="priority" className="text-right">
                Priority
              </Label>
              <select
                id="priority"
                value={currentAnnouncement?.priority || 'medium'}
                onChange={(e) => setCurrentAnnouncement(prev => ({
                  ...prev!, 
                  priority: e.target.value as 'low' | 'medium' | 'high'
                }))}
                className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="content" className="text-right">
                Content
              </Label>
              <Input
                id="content"
                value={currentAnnouncement?.content || ''}
                onChange={(e) => setCurrentAnnouncement(prev => ({...prev!, content: e.target.value}))}
                className="col-span-3"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setAnnouncementDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAnnouncement}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
