interface AdminUser {
  id: string;
  username: string;
  password: string; // In a real app, we would not store passwords in plaintext
  createdAt: string;
  isSuperAdmin?: boolean;
}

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
  poster?: string; // URL to poster image
}

interface AuditLog {
  id: string;
  adminUsername: string;
  action: string;
  entityType: 'program' | 'announcement' | 'admin';
  entityId: string;
  timestamp: string;
  details: string;
}

export interface ChildRegistration {
  childName: string;
  childAge: string;
  timeSlot: 'morning' | 'afternoon' | 'fullDay';
  amount?: number;
}

export interface Registration {
  id: string;
  parentName: string;
  email: string;
  phone: string;
  programId?: string; // Make programId optional since we now track it per child
  children: ChildRegistration[];
  totalAmount?: number;
  paymentMethod: 'card' | 'mpesa';
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentId?: string;
  createdAt: string;
  poster?: string;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  specialization: string;
  icon: string;
}

// In-memory storage until we have a real backend
let adminUsers: AdminUser[] = [
  {
    id: '1',
    username: 'admin',
    password: 'password', // This is not secure, just for demo
    createdAt: new Date().toISOString(),
    isSuperAdmin: true
  }
];

let programs: Program[] = [
  {
    id: '1',
    title: "Little Explorers",
    ageRange: "Ages 5-7",
    description: "A gentle introduction to forest life through guided sensory activities, nature art, and short trail walks designed for our youngest adventurers.",
    iconType: "TreePine",
    colorAccent: "accent-forest",
    startDate: "June 15, 2024",
    duration: "1 Week",
    rates: {
      halfDayMorning: 1500,
      halfDayAfternoon: 1500,
      fullDay: 2500
    }
  },
  {
    id: '2',
    title: "Junior Rangers",
    ageRange: "Ages 8-11",
    description: "Develop outdoor skills through shelter building, wildlife tracking, and forest navigation while fostering teamwork and independence.",
    iconType: "TentTree",
    colorAccent: "accent-earth",
    startDate: "July 8, 2024",
    duration: "2 Weeks",
    rates: {
      halfDayMorning: 1500,
      halfDayAfternoon: 1500,
      fullDay: 2500
    }
  },
  {
    id: '3',
    title: "Forest Guardians",
    ageRange: "Ages 12-15",
    description: "Deepen ecological understanding through conservation projects, biodiversity surveys, and overnight camping experiences.",
    iconType: "Bird",
    colorAccent: "accent-sky",
    startDate: "August 3, 2024",
    duration: "3 Weeks",
    rates: {
      halfDayMorning: 1500,
      halfDayAfternoon: 1500,
      fullDay: 2500
    }
  }
];

let announcements: Announcement[] = [
  {
    id: "1",
    title: "Registration for Summer Programs Now Open",
    content: "Secure your child's spot in our exciting summer programs. Early bird discounts available until April 30.",
    date: "2024-03-15",
    priority: "medium",
    poster: "https://source.unsplash.com/photo-1500673922987-e212871fec22"
  },
  {
    id: "2",
    title: "Parent Orientation Session",
    content: "Join us for an information session about our programs and meet our dedicated staff. Refreshments will be provided.",
    date: "2024-04-10",
    priority: "low",
    poster: "https://source.unsplash.com/photo-1433086966358-54859d0ed716"
  },
  {
    id: "3",
    title: "Important: New Health and Safety Protocols",
    content: "We've updated our health and safety protocols for all participants. Please review the new guidelines before attendance.",
    date: "2024-03-28",
    priority: "high"
  }
];

let auditLogs: AuditLog[] = [];
let registrations: Registration[] = [];

let teamMembers: TeamMember[] = [
  {
    id: '1',
    name: "Peter Okata",
    role: "Co-founder",
    bio: "Coach Okata is a co-founder at Amuse Kenya and a physical education teacher who excels at merging the great outdoors with impactful learning experiences. His passion for outdoor adventure and physical education is complemented by certifications in applied behavior analysis, and wilderness and pediatric first aid.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    specialization: "Outdoor Education",
    icon: "Trophy",
  },
  {
    id: '2',
    name: "Dancan Egesa",
    role: "Co-founder",
    bio: "Coach Dan is a Co-founder at Amuse Kenya and a dedicated child development enthusiast who believes in the transformative power of the great outdoors for learning and growth. He holds a Bachelor of Education degree from Kenyatta University and certifications in applied behavior analysis.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
    specialization: "Child Development",
    icon: "Heart",
  },
  {
    id: '3',
    name: "Griffin Amudavi",
    role: "Operations Manager",
    bio: "Griffin is the operations manager at Amuse Kenya, responsible for client relationships and overseeing day-to-day operations. He holds a Bachelor of Arts degree in Sociology and French. Prior to his role at Amuse, Griffin spent 3 years at MultiChoice managing client relationships from Francophone countries.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    specialization: "Operations Management",
    icon: "Briefcase",
  },
  {
    id: '4',
    name: "Faith Njoki",
    role: "Accountant & Financial Consultant",
    bio: "Faith is an accomplished accountant, and financial consultant with extensive experience in financial management, investment planning, and customer service. Faith's expertise in financial reconciliations, payroll management, and tax planning not only supports Amuse Kenya's mission but also fosters trust and confidence among stakeholders.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
    specialization: "Financial Management",
    icon: "Trophy",
  },
  {
    id: '5',
    name: "Wawuda Osiemo",
    role: "Social Media Marketer",
    bio: "Wawuda Osiemo is a well-rounded social media marketer, holding a BA in English Literature, Media and Journalism as well as an MA in Corporate Communications, Marketing and PR. With a passion for children and connecting with people in the online world, she is able to bring more people to the knowledge of Amuse Kenya's exciting programmes.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
    specialization: "Digital Marketing",
    icon: "Heart",
  },
  {
    id: '6',
    name: "Maureen Wairimu",
    role: "Administrator",
    bio: "Maureen is a seasoned administrator with over four years of experience in managing operations, coordinating teams, and creating efficient systems. Holding a Bachelor's degree in Public Relations, she combines exceptional organizational skills with strong communication abilities, ensuring that every task is executed with precision and care.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    specialization: "Administration",
    icon: "Briefcase",
  },
  {
    id: '7',
    name: "Rael Boke",
    role: "Coach",
    bio: "Rael is a dedicated coach with a passion for equipping young minds with vital life skills, promoting physical activity, and fostering environmental stewardship through outdoor experiences. She holds certifications as a trained wilderness coach and a lifesaver for babies and children from St. John Ambulance Kenya.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    specialization: "Wilderness Coaching",
    icon: "Leaf",
  },
  {
    id: '8',
    name: "Hazaria Ouma",
    role: "Sports Enthusiast & French Tutor",
    bio: "Hazaria is a highly talented sports enthusiast with a passion for helping individuals achieve their desired physical and mental fitness levels, professional athletic goals, and overall well-being. He is skilled in over 15 different sports, including ball games, racket games, and individual sports like swimming.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    specialization: "Sports Training",
    icon: "Trophy",
  }
];

// Admin user functions
export const getAdminUsers = (): AdminUser[] => {
  return adminUsers;
};

export const loginAdminUser = (username: string, password: string): AdminUser | undefined => {
  const user = adminUsers.find(user => user.username === username && user.password === password);
  if (user) {
    // Create a login audit log
    addAuditLog(username, 'login', 'admin', user.id, 'Admin user logged in');
  }
  return user;
};

export const getAdminUserById = (id: string, password?: string): AdminUser | undefined => {
  if (password) {
    // Used for login
    return adminUsers.find(user => user.username === id && user.password === password);
  }
  // Just lookup by username
  return adminUsers.find(user => user.username === id);
};

export const addAdminUser = (
  username: string, 
  password: string, 
  isSuperAdmin: boolean = false,
  loggedInAdmin: string
): AdminUser => {
  const newUser: AdminUser = {
    id: (adminUsers.length + 1).toString(),
    username,
    password, // Not secure, just for demo
    createdAt: new Date().toISOString(),
    isSuperAdmin // Allow setting super admin status
  };
  
  adminUsers = [...adminUsers, newUser];
  
  // Add audit log
  addAuditLog(loggedInAdmin, 'create', 'admin', newUser.id, `Created new admin user: ${username}`);
  
  return newUser;
};

export const updateAdminUser = (
  id: string,
  updates: {
    username?: string;
    password?: string;
    isSuperAdmin?: boolean;
  },
  loggedInAdmin: string
): AdminUser => {
  const userToUpdate = adminUsers.find(user => user.id === id);
  if (!userToUpdate) {
    throw new Error(`Admin user with ID ${id} not found`);
  }
  
  const updatedUser = {
    ...userToUpdate,
    ...updates
  };
  
  adminUsers = adminUsers.map(user => 
    user.id === id ? updatedUser : user
  );
  
  // Add audit log
  addAuditLog(
    loggedInAdmin, 
    'update', 
    'admin', 
    id, 
    `Updated admin user: ${updatedUser.username}`
  );
  
  return updatedUser;
};

export const deleteAdminUser = (id: string, loggedInAdmin: string): boolean => {
  const userToDelete = adminUsers.find(user => user.id === id);
  if (!userToDelete) return false;
  
  const initialLength = adminUsers.length;
  adminUsers = adminUsers.filter(user => user.id !== id);
  
  if (adminUsers.length < initialLength) {
    // Add audit log
    addAuditLog(loggedInAdmin, 'delete', 'admin', id, `Deleted admin user: ${userToDelete.username}`);
    return true;
  }
  
  return false;
};

// Program functions
export const getPrograms = (): Program[] => {
  return programs;
};

export const getProgram = (id: string): Program | undefined => {
  return programs.find(program => program.id === id);
};

export const saveProgram = (program: Partial<Program>, loggedInAdmin: string): Program => {
  if (program.id) {
    // Update existing program
    programs = programs.map(p => p.id === program.id ? { ...p, ...program } as Program : p);
    const updatedProgram = programs.find(p => p.id === program.id) as Program;
    
    // Add audit log
    addAuditLog(loggedInAdmin, 'update', 'program', program.id, `Updated program: ${updatedProgram.title}`);
    
    return updatedProgram;
  } else {
    // Create new program
    const newId = (Math.max(0, ...programs.map(p => parseInt(p.id))) + 1).toString();
    const newProgram = { 
      id: newId, 
      ...program,
      rates: program.rates || {
        halfDayMorning: 1500,
        halfDayAfternoon: 1500,
        fullDay: 2500
      }
    } as Program;
    programs = [...programs, newProgram];
    
    // Add audit log
    addAuditLog(loggedInAdmin, 'create', 'program', newId, `Created new program: ${newProgram.title}`);
    
    return newProgram;
  }
};

export const deleteProgram = (id: string, loggedInAdmin: string): boolean => {
  const programToDelete = getProgram(id);
  if (!programToDelete) return false;
  
  const initialLength = programs.length;
  programs = programs.filter(program => program.id !== id);
  
  if (programs.length < initialLength) {
    // Add audit log
    addAuditLog(loggedInAdmin, 'delete', 'program', id, `Deleted program: ${programToDelete.title}`);
    return true;
  }
  
  return false;
};

// Announcement functions
export const getAnnouncements = (): Announcement[] => {
  return announcements;
};

export const getAnnouncement = (id: string): Announcement | undefined => {
  return announcements.find(announcement => announcement.id === id);
};

export const saveAnnouncement = (announcement: Partial<Announcement>, loggedInAdmin: string): Announcement => {
  if (announcement.id) {
    // Update existing announcement
    announcements = announcements.map(a => a.id === announcement.id ? { ...a, ...announcement } as Announcement : a);
    const updatedAnnouncement = announcements.find(a => a.id === announcement.id) as Announcement;
    
    // Add audit log
    addAuditLog(loggedInAdmin, 'update', 'announcement', announcement.id, `Updated announcement: ${updatedAnnouncement.title}`);
    
    return updatedAnnouncement;
  } else {
    // Create new announcement
    const newId = (Math.max(0, ...announcements.map(a => parseInt(a.id))) + 1).toString();
    const newAnnouncement = { id: newId, ...announcement } as Announcement;
    announcements = [...announcements, newAnnouncement];
    
    // Add audit log
    addAuditLog(loggedInAdmin, 'create', 'announcement', newId, `Created new announcement: ${newAnnouncement.title}`);
    
    return newAnnouncement;
  }
};

export const deleteAnnouncement = (id: string, loggedInAdmin: string): boolean => {
  const announcementToDelete = getAnnouncement(id);
  if (!announcementToDelete) return false;
  
  const initialLength = announcements.length;
  announcements = announcements.filter(announcement => announcement.id !== id);
  
  if (announcements.length < initialLength) {
    // Add audit log
    addAuditLog(loggedInAdmin, 'delete', 'announcement', id, `Deleted announcement: ${announcementToDelete.title}`);
    return true;
  }
  
  return false;
};

// Registration functions
export const addRegistration = (registration: Omit<Registration, 'id' | 'createdAt'>): Registration => {
  // Check if phone number is already registered
  const existingRegistration = registrations.find(r => r.phone === registration.phone && r.email !== registration.email);
  if (existingRegistration) {
    throw new Error('This phone number is already registered with another email address.');
  }

  const newRegistration: Registration = {
    ...registration,
    id: (registrations.length + 1).toString(),
    createdAt: new Date().toISOString()
  };
  
  registrations = [...registrations, newRegistration];
  saveToLocalStorage();
  
  return newRegistration;
};

export const getRegistrations = (): Registration[] => {
  return registrations;
};

// Audit log functions
export const getAuditLogs = (): AuditLog[] => {
  return auditLogs;
};

export const addAuditLog = (
  adminUsername: string,
  action: string,
  entityType: 'program' | 'announcement' | 'admin',
  entityId: string,
  details: string
): AuditLog => {
  const newLog: AuditLog = {
    id: (auditLogs.length + 1).toString(),
    adminUsername,
    action,
    entityType,
    entityId,
    timestamp: new Date().toISOString(),
    details
  };
  
  auditLogs = [newLog, ...auditLogs]; // Add to the beginning for chronological order
  saveToLocalStorage(); // Save logs immediately
  return newLog;
};

// Local storage persistence
export const loadFromLocalStorage = (): void => {
  try {
    const storedPrograms = localStorage.getItem('programs');
    if (storedPrograms) {
      programs = JSON.parse(storedPrograms);
    }
    
    const storedAnnouncements = localStorage.getItem('announcements');
    if (storedAnnouncements) {
      announcements = JSON.parse(storedAnnouncements);
    }
    
    const storedAdminUsers = localStorage.getItem('adminUsers');
    if (storedAdminUsers) {
      adminUsers = JSON.parse(storedAdminUsers);
    } else {
      // Make sure admin is a super admin if it doesn't exist in localStorage
      adminUsers = [
        {
          id: '1',
          username: 'admin',
          password: 'password',
          createdAt: new Date().toISOString(),
          isSuperAdmin: true
        }
      ];
    }
    
    const storedTeamMembers = localStorage.getItem('team-members');
    if (storedTeamMembers) {
      teamMembers = JSON.parse(storedTeamMembers);
    } else {
      localStorage.setItem('team-members', JSON.stringify(teamMembers));
    }
    
    const storedAuditLogs = localStorage.getItem('auditLogs');
    if (storedAuditLogs) {
      auditLogs = JSON.parse(storedAuditLogs);
    }
    
    const storedRegistrations = localStorage.getItem('registrations');
    if (storedRegistrations) {
      registrations = JSON.parse(storedRegistrations);
    }
  } catch (error) {
    console.error('Error loading data from local storage:', error);
  }
};

export const saveToLocalStorage = (): void => {
  try {
    localStorage.setItem('programs', JSON.stringify(programs));
    localStorage.setItem('announcements', JSON.stringify(announcements));
    localStorage.setItem('adminUsers', JSON.stringify(adminUsers));
    localStorage.setItem('auditLogs', JSON.stringify(auditLogs));
    localStorage.setItem('registrations', JSON.stringify(registrations));
  } catch (error) {
    console.error('Error saving data to local storage:', error);
  }
};

// Initialize by loading from local storage
loadFromLocalStorage();
