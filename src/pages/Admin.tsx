
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Bell, Edit, Plus, RefreshCw, Save, Trash2, TreePine, TentTree, Bird } from 'lucide-react';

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
      fetchStats()
    ]);
  };
  
  const fetchPrograms = async () => {
    setProgramsLoading(true);
    try {
      // In a real app, fetch from API
      // const response = await fetch('/api/programs');
      // const data = await response.json();
      // setPrograms(data);
      
      // For demo, we'll use mock data
      setTimeout(() => {
        setPrograms([
          {
            id: '1',
            title: "Little Explorers",
            ageRange: "Ages 5-7",
            description: "A gentle introduction to forest life through guided sensory activities, nature art, and short trail walks designed for our youngest adventurers.",
            iconType: "TreePine",
            colorAccent: "accent-forest",
            startDate: "June 15, 2024",
            duration: "1 Week"
          },
          {
            id: '2',
            title: "Junior Rangers",
            ageRange: "Ages 8-11",
            description: "Develop outdoor skills through shelter building, wildlife tracking, and forest navigation while fostering teamwork and independence.",
            iconType: "TentTree",
            colorAccent: "accent-earth",
            startDate: "July 8, 2024",
            duration: "2 Weeks"
          },
          {
            id: '3',
            title: "Forest Guardians",
            ageRange: "Ages 12-15",
            description: "Deepen ecological understanding through conservation projects, biodiversity surveys, and overnight camping experiences.",
            iconType: "Bird",
            colorAccent: "accent-sky",
            startDate: "August 3, 2024",
            duration: "3 Weeks"
          }
        ]);
        setProgramsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error fetching programs:', error);
      setProgramsLoading(false);
    }
  };
  
  const fetchAnnouncements = async () => {
    setAnnouncementsLoading(true);
    try {
      // In a real app, fetch from API
      // const response = await fetch('/api/announcements');
      // const data = await response.json();
      // setAnnouncements(data);
      
      // For demo, we'll use mock data
      setTimeout(() => {
        setAnnouncements([
          {
            id: "1",
            title: "Registration for Summer Programs Now Open",
            content: "Secure your child's spot in our exciting summer programs. Early bird discounts available until April 30.",
            date: "2024-03-15",
            priority: "medium"
          },
          {
            id: "2",
            title: "Parent Orientation Session",
            content: "Join us for an information session about our programs and meet our dedicated staff. Refreshments will be provided.",
            date: "2024-04-10",
            priority: "low"
          },
          {
            id: "3",
            title: "Important: New Health and Safety Protocols",
            content: "We've updated our health and safety protocols for all participants. Please review the new guidelines before attendance.",
            date: "2024-03-28",
            priority: "high"
          }
        ]);
        setAnnouncementsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      setAnnouncementsLoading(false);
    }
  };
  
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      // In a real app, fetch from API
      // const response = await fetch('/api/stats');
      // const data = await response.json();
      // setStats(data);
      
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
  
  const saveProgram = async (program) => {
    // In a real app, save to API
    // const response = await fetch('/api/programs/' + (program.id || ''), {
    //   method: program.id ? 'PUT' : 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(program)
    // });
    
    // For demo, we'll update local state
    if (program.id) {
      setPrograms(programs.map(p => p.id === program.id ? program : p));
    } else {
      const newId = Math.max(0, ...programs.map(p => parseInt(p.id))) + 1;
      setPrograms([...programs, { ...program, id: newId.toString() }]);
    }
    setEditingProgram(null);
  };
  
  const deleteProgram = async (id) => {
    // In a real app, delete from API
    // await fetch('/api/programs/' + id, { method: 'DELETE' });
    
    // For demo, we'll update local state
    setPrograms(programs.filter(p => p.id !== id));
  };
  
  const saveAnnouncement = async (announcement) => {
    // In a real app, save to API
    // const response = await fetch('/api/announcements/' + (announcement.id || ''), {
    //   method: announcement.id ? 'PUT' : 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(announcement)
    // });
    
    // For demo, we'll update local state
    if (announcement.id) {
      setAnnouncements(announcements.map(a => a.id === announcement.id ? announcement : a));
    } else {
      const newId = Math.max(0, ...announcements.map(a => parseInt(a.id))) + 1;
      setAnnouncements([...announcements, { ...announcement, id: newId.toString() }]);
    }
    setEditingAnnouncement(null);
  };
  
  const deleteAnnouncement = async (id) => {
    // In a real app, delete from API
    // await fetch('/api/announcements/' + id, { method: 'DELETE' });
    
    // For demo, we'll update local state
    setAnnouncements(announcements.filter(a => a.id !== id));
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
                  <Button onClick={() => saveProgram(editingProgram)}>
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
                            onClick={() => deleteProgram(program.id)}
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
                  <Button onClick={() => saveAnnouncement(editingAnnouncement)}>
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
                            onClick={() => deleteAnnouncement(announcement.id)}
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
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
