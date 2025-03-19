
interface AdminUser {
  id: string;
  username: string;
  password: string; // In a real app, we would not store passwords in plaintext
  createdAt: string;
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
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'low' | 'medium' | 'high';
}

// In-memory storage until we have a real backend
let adminUsers: AdminUser[] = [
  {
    id: '1',
    username: 'admin',
    password: 'password', // This is not secure, just for demo
    createdAt: new Date().toISOString()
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
];

let announcements: Announcement[] = [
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
];

// Admin user functions
export const getAdminUsers = (): AdminUser[] => {
  return adminUsers;
};

export const getAdminUser = (username: string, password: string): AdminUser | undefined => {
  return adminUsers.find(user => user.username === username && user.password === password);
};

export const addAdminUser = (username: string, password: string): AdminUser => {
  const newUser: AdminUser = {
    id: (adminUsers.length + 1).toString(),
    username,
    password, // Not secure, just for demo
    createdAt: new Date().toISOString()
  };
  
  adminUsers = [...adminUsers, newUser];
  return newUser;
};

export const deleteAdminUser = (id: string): boolean => {
  const initialLength = adminUsers.length;
  adminUsers = adminUsers.filter(user => user.id !== id);
  return adminUsers.length < initialLength;
};

// Program functions
export const getPrograms = (): Program[] => {
  return programs;
};

export const getProgram = (id: string): Program | undefined => {
  return programs.find(program => program.id === id);
};

export const saveProgram = (program: Partial<Program>): Program => {
  if (program.id) {
    // Update existing program
    programs = programs.map(p => p.id === program.id ? { ...p, ...program } as Program : p);
    return programs.find(p => p.id === program.id) as Program;
  } else {
    // Create new program
    const newId = (Math.max(0, ...programs.map(p => parseInt(p.id))) + 1).toString();
    const newProgram = { id: newId, ...program } as Program;
    programs = [...programs, newProgram];
    return newProgram;
  }
};

export const deleteProgram = (id: string): boolean => {
  const initialLength = programs.length;
  programs = programs.filter(program => program.id !== id);
  return programs.length < initialLength;
};

// Announcement functions
export const getAnnouncements = (): Announcement[] => {
  return announcements;
};

export const getAnnouncement = (id: string): Announcement | undefined => {
  return announcements.find(announcement => announcement.id === id);
};

export const saveAnnouncement = (announcement: Partial<Announcement>): Announcement => {
  if (announcement.id) {
    // Update existing announcement
    announcements = announcements.map(a => a.id === announcement.id ? { ...a, ...announcement } as Announcement : a);
    return announcements.find(a => a.id === announcement.id) as Announcement;
  } else {
    // Create new announcement
    const newId = (Math.max(0, ...announcements.map(a => parseInt(a.id))) + 1).toString();
    const newAnnouncement = { id: newId, ...announcement } as Announcement;
    announcements = [...announcements, newAnnouncement];
    return newAnnouncement;
  }
};

export const deleteAnnouncement = (id: string): boolean => {
  const initialLength = announcements.length;
  announcements = announcements.filter(announcement => announcement.id !== id);
  return announcements.length < initialLength;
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
  } catch (error) {
    console.error('Error saving data to local storage:', error);
  }
};

// Initialize by loading from local storage
loadFromLocalStorage();
