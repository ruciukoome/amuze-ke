
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from '@/components/ui/use-toast';
import { Bell, Edit, Plus, RefreshCw, Save, Trash2, TreePine, TentTree, Bird, Users, UserPlus } from 'lucide-react';
import { 
  getPrograms, 
  saveProgram, 
  deleteProgram, 
  getAnnouncements, 
  saveAnnouncement, 
  deleteAnnouncement,
  getAdminUsers,
  addAdminUser,
  deleteAdminUser,
  saveToLocalStorage
} from '@/services/dataService';

const Admin = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Program state
  const [programs, setPrograms] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);
  const [newProgram, setNewProgram] = useState({
    title: '',
    ageRange: 'Ages 5-7',
    description: '',
    iconType: 'TreePine',
    colorAccent: 'accent-forest',
    startDate: '',
    duration: '1 Week'
  });
  
  // Announcement state
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    date: new Date().toISOString().split('T')[0],
    priority: 'medium'
  });
  
  // Admin users state
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [newAdminUser, setNewAdminUser] = useState({
    username: '',
    password: ''
  });
  const [showAdminUserForm, setShowAdminUserForm] = useState(false);
  
  // Website stats
  const [stats, setStats] = useState({
    visitors: 0,
    pageViews: 0,
    topPages: [],
    registrations: 0
  });
  const [statsLoading, setStatsLoading] = useState(false);
  
  // Check if logged in
  useEffect(() => {
    const checkAuth = async () => {
      // Simplified auth check - in production, use proper authentication
      const token = localStorage.getItem('admin_token');
      if (token) {
        setIsLoggedIn(true);
        await fetchData();
      }
    };
    
    checkAuth();
  }, [isLoggedIn]);
  
  const handleLogin = (e) => {
    e.preventDefault();
    // Simplified auth - in production, use proper authentication
    if (username === 'admin' && password === 'password') {
      localStorage.setItem('admin_token', 'demo_token');
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid username or password');
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setIsLoggedIn(false);
  };
  
  const fetchData = async () => {
    await Promise.all([
      fetchPrograms(),
      fetchAnnouncements(),
      fetchAdminUsers(),
      fetchStats()
    ]);
  };
  
  const fetchPrograms = async () => {
    setProgramsLoading(true);
    try {
      const programsData = getPrograms();
      setPrograms(programsData);
      setProgramsLoading(false);
    } catch (error) {
      console.error('Error fetching programs:', error);
      setProgramsLoading(false);
    }
  };
  
  const fetchAnnouncements = async () => {
    setAnnouncementsLoading(true);
    try {
      const announcementsData = getAnnouncements();
      setAnnouncements(announcementsData);
      setAnnouncementsLoading(false);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      setAnnouncementsLoading(false);
    }
  };
  
  const fetchAdminUsers = async () => {
    setAdminUsersLoading(true);
    try {
      const adminUsersData = getAdminUsers();
      setAdminUsers(adminUsersData);
      setAdminUsersLoading(false);
    } catch (error) {
      console.error('Error fetching admin users:', error);
      setAdminUsersLoading(false);
    }
  };
  
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      // For demo, we'll use mock data
      setTimeout(() => {
        setStats({
          visitors: 1245,
          pageViews: 3789,
          topPages: [
            { page: 'Home', views: 1200 },
            { page: 'Programs', views: 980 },
            { page: 'Contact', views: 750 }
          ],
          registrations: 32
        });
        setStatsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStatsLoading(false);
    }
  };
  
  const handleSaveProgram = async (program) => {
    try {
      const savedProgram = saveProgram(program);
      if (program.id) {
        setPrograms(programs.map(p => p.id === savedProgram.id ? savedProgram : p));
        toast({
          title: "Program updated",
          description: `${savedProgram.title} has been updated.`
        });
      } else {
        setPrograms([...programs, savedProgram]);
        toast({
          title: "Program created",
          description: `${savedProgram.title} has been created.`
        });
      }
      saveToLocalStorage();
      setEditingProgram(null);
    } catch (error) {
      console.error('Error saving program:', error);
      toast({
        title: "Error",
        description: "There was an error saving the program.",
        variant: "destructive"
      });
    }
  };
  
  const handleDeleteProgram = async (id) => {
    try {
      const deleted = deleteProgram(id);
      if (deleted) {
        setPrograms(programs.filter(p => p.id !== id));
        toast({
          title: "Program deleted",
          description: "The program has been removed."
        });
        saveToLocalStorage();
      }
    } catch (error) {
      console.error('Error deleting program:', error);
      toast({
        title: "Error",
        description: "There was an error deleting the program.",
        variant: "destructive"
      });
    }
  };
  
  const handleSaveAnnouncement = async (announcement) => {
    try {
      const savedAnnouncement = saveAnnouncement(announcement);
      if (announcement.id) {
        setAnnouncements(announcements.map(a => a.id === savedAnnouncement.id ? savedAnnouncement : a));
        toast({
          title: "Announcement updated",
          description: `${savedAnnouncement.title} has been updated.`
        });
      } else {
        setAnnouncements([...announcements, savedAnnouncement]);
        toast({
          title: "Announcement created",
          description: `${savedAnnouncement.title} has been created.`
        });
      }
      saveToLocalStorage();
      setEditingAnnouncement(null);
    } catch (error) {
      console.error('Error saving announcement:', error);
      toast({
        title: "Error",
        description: "There was an error saving the announcement.",
        variant: "destructive"
      });
    }
  };
  
  const handleDeleteAnnouncement = async (id) => {
    try {
      const deleted = deleteAnnouncement(id);
      if (deleted) {
        setAnnouncements(announcements.filter(a => a.id !== id));
        toast({
          title: "Announcement deleted",
          description: "The announcement has been removed."
        });
        saveToLocalStorage();
      }
    } catch (error) {
      console.error('Error deleting announcement:', error);
      toast({
        title: "Error",
        description: "There was an error deleting the announcement.",
        variant: "destructive"
      });
    }
  };
  
  const handleAddAdminUser = async () => {
    try {
      if (!newAdminUser.username || !newAdminUser.password) {
        toast({
          title: "Error",
          description: "Username and password are required.",
          variant: "destructive"
        });
        return;
      }
      
      const adminUser = addAdminUser(newAdminUser.username, newAdminUser.password);
      setAdminUsers([...adminUsers, adminUser]);
      setNewAdminUser({ username: '', password: '' });
      setShowAdminUserForm(false);
      saveToLocalStorage();
      
      toast({
        title: "Admin user added",
        description: `${adminUser.username} has been added as an admin.`
      });
    } catch (error) {
      console.error('Error adding admin user:', error);
      toast({
        title: "Error",
        description: "There was an error adding the admin user.",
        variant: "destructive"
      });
    }
  };
  
  const handleDeleteAdminUser = async (id) => {
    try {
      if (adminUsers.length <= 1) {
        toast({
          title: "Error",
          description: "Cannot delete the last admin user.",
          variant: "destructive"
        });
        return;
      }
      
      const deleted = deleteAdminUser(id);
      if (deleted) {
        setAdminUsers(adminUsers.filter(user => user.id !== id));
        toast({
          title: "Admin user deleted",
          description: "The admin user has been removed."
        });
        saveToLocalStorage();
      }
    } catch (error) {
      console.error('Error deleting admin user:', error);
      toast({
        title: "Error",
        description: "There was an error deleting the admin user.",
        variant: "destructive"
      });
    }
  };
  
  const getIconComponent = (iconType) => {
    switch (iconType) {
      case 'TreePine': return <TreePine size={20} />;
      case 'TentTree': return <TentTree size={20} />;
      case 'Bird': return <Bird size={20} />;
      default: return <TreePine size={20} />;
    }
  };
  
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Amuse.Ke Admin</h1>
            <p className="mt-2 text-gray-600">Sign in to manage your website.</p>
          </div>
          
          <form onSubmit={handleLogin} className="bg-white shadow-md rounded-lg p-8">
            {loginError && (
              <div className="bg-red-50 text-red-800 p-3 rounded-md mb-4">
                {loginError}
              </div>
            )}
            
            <div className="mb-4">
              <label htmlFor="username" className="block text-gray-700 font-medium mb-2">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
                required
              />
            </div>
            
            <div className="mb-6">
              <label htmlFor="password" className="block text-gray-700 font-medium mb-2">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-forest-500"
                required
              />
            </div>
            
            <Button type="submit" className="w-full bg-forest-600 hover:bg-forest-700">
              Sign In
            </Button>
          </form>
          
          <div className="mt-4 text-center text-sm text-gray-600">
            <p>For demo purposes, use:</p>
            <p>Username: admin / Password: password</p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Amuse.Ke Admin</h1>
          <Button variant="outline" onClick={handleLogout}>Sign Out</Button>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dashboard">
          <TabsList className="mb-8">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="programs">Programs</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="adminUsers">Admin Users</TabsTrigger>
          </TabsList>
          
          <TabsContent value="dashboard" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Visitors</h3>
                <p className="text-3xl font-bold text-forest-600">{statsLoading ? '...' : stats.visitors}</p>
                <p className="text-sm text-gray-500 mt-1">Last 30 days</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Page Views</h3>
                <p className="text-3xl font-bold text-forest-600">{statsLoading ? '...' : stats.pageViews}</p>
                <p className="text-sm text-gray-500 mt-1">Last 30 days</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Registrations</h3>
                <p className="text-3xl font-bold text-forest-600">{statsLoading ? '...' : stats.registrations}</p>
                <p className="text-sm text-gray-500 mt-1">Last 30 days</p>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Top Pages</h3>
                <Button size="sm" variant="ghost" onClick={fetchStats} disabled={statsLoading}>
                  <RefreshCw size={16} className={statsLoading ? 'animate-spin' : ''} />
                  <span className="ml-2">Refresh</span>
                </Button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="py-2 px-4 text-left font-medium text-gray-500">Page</th>
                      <th className="py-2 px-4 text-left font-medium text-gray-500">Views</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statsLoading ? (
                      <tr>
                        <td colSpan={2} className="py-4 text-center text-gray-500">Loading...</td>
                      </tr>
                    ) : (
                      stats.topPages.map((page, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 px-4 text-gray-900">{page.page}</td>
                          <td className="py-3 px-4 text-gray-900">{page.views}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="programs" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Programs</h2>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={fetchPrograms} disabled={programsLoading}>
                  <RefreshCw size={16} className={programsLoading ? 'animate-spin' : ''} />
                  <span className="ml-2">Refresh</span>
                </Button>
                <Button size="sm" onClick={() => setEditingProgram({})}>
                  <Plus size={16} />
                  <span className="ml-2">Add Program</span>
                </Button>
              </div>
            </div>
            
            {editingProgram && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {editingProgram.id ? 'Edit Program' : 'Add New Program'}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Title</label>
                    <input
                      type="text"
                      value={editingProgram.title || ''}
                      onChange={(e) => setEditingProgram({...editingProgram, title: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Age Range</label>
                    <select
                      value={editingProgram.ageRange || 'Ages 5-7'}
                      onChange={(e) => setEditingProgram({...editingProgram, ageRange: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                    >
                      <option value="Ages 5-7">Ages 5-7</option>
                      <option value="Ages 8-11">Ages 8-11</option>
                      <option value="Ages 12-15">Ages 12-15</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-medium mb-2">Description</label>
                    <textarea
                      value={editingProgram.description || ''}
                      onChange={(e) => setEditingProgram({...editingProgram, description: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                      rows={3}
                    ></textarea>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Icon</label>
                    <select
                      value={editingProgram.iconType || 'TreePine'}
                      onChange={(e) => setEditingProgram({...editingProgram, iconType: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                    >
                      <option value="TreePine">Tree</option>
                      <option value="TentTree">Tent</option>
                      <option value="Bird">Bird</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Color Accent</label>
                    <select
                      value={editingProgram.colorAccent || 'accent-forest'}
                      onChange={(e) => setEditingProgram({...editingProgram, colorAccent: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                    >
                      <option value="accent-forest">Green</option>
                      <option value="accent-earth">Brown</option>
                      <option value="accent-sky">Blue</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Start Date</label>
                    <input
                      type="text"
                      value={editingProgram.startDate || ''}
                      onChange={(e) => setEditingProgram({...editingProgram, startDate: e.target.value})}
                      placeholder="e.g. June 15, 2024"
                      className="w-full px-4 py-2 border rounded-md"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Duration</label>
                    <input
                      type="text"
                      value={editingProgram.duration || ''}
                      onChange={(e) => setEditingProgram({...editingProgram, duration: e.target.value})}
                      placeholder="e.g. 1 Week"
                      className="w-full px-4 py-2 border rounded-md"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setEditingProgram(null)}>
                    Cancel
                  </Button>
                  <Button onClick={() => handleSaveProgram(editingProgram)}>
                    <Save size={16} className="mr-2" />
                    Save Program
                  </Button>
                </div>
              </div>
            )}
            
            {programsLoading ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <div className="inline-block animate-spin mb-4">
                  <RefreshCw size={36} className="text-forest-500" />
                </div>
                <p className="text-gray-600">Loading programs...</p>
              </div>
            ) : programs.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <p className="text-gray-600 mb-4">No programs found.</p>
                <Button onClick={() => setEditingProgram({})}>
                  <Plus size={16} className="mr-2" />
                  Add Your First Program
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Accordion type="single" collapsible className="space-y-4">
                  {programs.map((program) => (
                    <AccordionItem key={program.id} value={program.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                      <AccordionTrigger className="px-6 py-4 hover:no-underline">
                        <div className="flex items-center">
                          <div className="p-2 rounded-md mr-3 bg-gray-100">
                            {getIconComponent(program.iconType)}
                          </div>
                          <div className="text-left">
                            <h3 className="text-lg font-medium text-gray-900">{program.title}</h3>
                            <p className="text-sm text-gray-600">{program.ageRange}</p>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <p className="text-gray-700 mb-4">{program.description}</p>
                        <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                          <div>Start Date: {program.startDate}</div>
                          <div>Duration: {program.duration}</div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteProgram(program.id)}
                          >
                            <Trash2 size={16} className="mr-2" />
                            Delete
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => setEditingProgram(program)}
                          >
                            <Edit size={16} className="mr-2" />
                            Edit
                          </Button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="announcements" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Announcements</h2>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={fetchAnnouncements} disabled={announcementsLoading}>
                  <RefreshCw size={16} className={announcementsLoading ? 'animate-spin' : ''} />
                  <span className="ml-2">Refresh</span>
                </Button>
                <Button size="sm" onClick={() => setEditingAnnouncement({})}>
                  <Plus size={16} />
                  <span className="ml-2">Add Announcement</span>
                </Button>
              </div>
            </div>
            
            {editingAnnouncement && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {editingAnnouncement.id ? 'Edit Announcement' : 'Add New Announcement'}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-medium mb-2">Title</label>
                    <input
                      type="text"
                      value={editingAnnouncement.title || ''}
                      onChange={(e) => setEditingAnnouncement({...editingAnnouncement, title: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-medium mb-2">Content</label>
                    <textarea
                      value={editingAnnouncement.content || ''}
                      onChange={(e) => setEditingAnnouncement({...editingAnnouncement, content: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                      rows={4}
                    ></textarea>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Date</label>
                    <input
                      type="date"
                      value={editingAnnouncement.date || new Date().toISOString().split('T')[0]}
                      onChange={(e) => setEditingAnnouncement({...editingAnnouncement, date: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Priority</label>
                    <select
                      value={editingAnnouncement.priority || 'medium'}
                      onChange={(e) => setEditingAnnouncement({...editingAnnouncement, priority: e.target.value})}
                      className="w-full px-4 py-2 border rounded-md"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setEditingAnnouncement(null)}>
                    Cancel
                  </Button>
                  <Button onClick={() => handleSaveAnnouncement(editingAnnouncement)}>
                    <Save size={16} className="mr-2" />
                    Save Announcement
                  </Button>
                </div>
              </div>
            )}
            
            {announcementsLoading ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <div className="inline-block animate-spin mb-4">
                  <RefreshCw size={36} className="text-forest-500" />
                </div>
                <p className="text-gray-600">Loading announcements...</p>
              </div>
            ) : announcements.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <p className="text-gray-600 mb-4">No announcements found.</p>
                <Button onClick={() => setEditingAnnouncement({})}>
                  <Plus size={16} className="mr-2" />
                  Add Your First Announcement
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Accordion type="single" collapsible className="space-y-4">
                  {announcements.map((announcement) => (
                    <AccordionItem key={announcement.id} value={announcement.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                      <AccordionTrigger className="px-6 py-4 hover:no-underline">
                        <div className="flex items-center justify-between w-full pr-4">
                          <div className="flex items-center">
                            <div className={`p-2 rounded-md mr-3 ${
                              announcement.priority === 'high' ? 'bg-red-100 text-red-700' :
                              announcement.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              <Bell size={18} />
                            </div>
                            <div className="text-left">
                              <h3 className="text-lg font-medium text-gray-900">{announcement.title}</h3>
                              <p className="text-sm text-gray-600">
                                {new Date(announcement.date).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            announcement.priority === 'high' ? 'bg-red-100 text-red-700' :
                            announcement.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {announcement.priority.charAt(0).toUpperCase() + announcement.priority.slice(1)}
                          </span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <p className="text-gray-700 mb-6 whitespace-pre-line">{announcement.content}</p>
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteAnnouncement(announcement.id)}
                          >
                            <Trash2 size={16} className="mr-2" />
                            Delete
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => setEditingAnnouncement(announcement)}
                          >
                            <Edit size={16} className="mr-2" />
                            Edit
                          </Button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="adminUsers" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Admin Users</h2>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={fetchAdminUsers} disabled={adminUsersLoading}>
                  <RefreshCw size={16} className={adminUsersLoading ? 'animate-spin' : ''} />
                  <span className="ml-2">Refresh</span>
                </Button>
                <Dialog open={showAdminUserForm} onOpenChange={setShowAdminUserForm}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <UserPlus size={16} />
                      <span className="ml-2">Add Admin User</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Admin User</DialogTitle>
                      <DialogDescription>
                        Create a new user with admin access to the dashboard.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={newAdminUser.username}
                          onChange={(e) => setNewAdminUser({...newAdminUser, username: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                          id="password"
                          type="password"
                          value={newAdminUser.password}
                          onChange={(e) => setNewAdminUser({...newAdminUser, password: e.target.value})}
                        />
                        <p className="text-sm text-gray-500">
                          Note: For a production app, use more secure password storage.
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowAdminUserForm(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddAdminUser}>
                        Add User
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            
            {adminUsersLoading ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <div className="inline-block animate-spin mb-4">
                  <RefreshCw size={36} className="text-forest-500" />
                </div>
                <p className="text-gray-600">Loading admin users...</p>
              </div>
            ) : adminUsers.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <p className="text-gray-600 mb-4">No admin users found.</p>
                <Button onClick={() => setShowAdminUserForm(true)}>
                  <UserPlus size={16} className="mr-2" />
                  Add First Admin User
                </Button>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="py-3 px-6 text-left font-medium text-gray-500">Username</th>
                      <th className="py-3 px-6 text-left font-medium text-gray-500">Created</th>
                      <th className="py-3 px-6 text-right font-medium text-gray-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminUsers.map((user) => (
                      <tr key={user.id} className="border-b">
                        <td className="py-4 px-6 text-gray-900">{user.username}</td>
                        <td className="py-4 px-6 text-gray-600">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteAdminUser(user.id)}
                            disabled={adminUsers.length <= 1}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            <div className="bg-amber-50 border border-amber-200 rounded-md p-4 text-amber-800">
              <p className="text-sm">
                <strong>Note:</strong> This is a simplified admin user system for demonstration purposes only.
                In a production environment, you should implement proper authentication with hashed passwords, 
                role-based access control, and other security measures.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
