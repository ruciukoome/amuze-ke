
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');

// Load env vars
dotenv.config();

// Load models
const Admin = require('./models/Admin');
const Program = require('./models/Program');
const Announcement = require('./models/Announcement');
const AuditLog = require('./models/AuditLog');
const Registration = require('./models/Registration');

// Connect to DB
mongoose.connect(process.env.MONGODB_URI);

// Read JSON files with sample data
// const programs = JSON.parse(fs.readFileSync(`${__dirname}/_data/programs.json`, 'utf-8'));
// const announcements = JSON.parse(fs.readFileSync(`${__dirname}/_data/announcements.json`, 'utf-8'));

// Sample data
const programs = [
  {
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

const announcements = [
  {
    title: "Registration for Summer Programs Now Open",
    content: "Secure your child's spot in our exciting summer programs. Early bird discounts available until April 30.",
    date: "2024-03-15",
    priority: "medium"
  },
  {
    title: "Parent Orientation Session",
    content: "Join us for an information session about our programs and meet our dedicated staff. Refreshments will be provided.",
    date: "2024-04-10",
    priority: "low"
  },
  {
    title: "Important: New Health and Safety Protocols",
    content: "We've updated our health and safety protocols for all participants. Please review the new guidelines before attendance.",
    date: "2024-03-28",
    priority: "high"
  }
];

// Import into DB
const importData = async () => {
  try {
    // Clear existing data
    await Admin.deleteMany();
    await Program.deleteMany();
    await Announcement.deleteMany();
    await AuditLog.deleteMany();
    await Registration.deleteMany();

    // Create default admin user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(process.env.DEFAULT_ADMIN_PASSWORD || 'password', salt);
    
    await Admin.create({
      username: process.env.DEFAULT_ADMIN_USERNAME || 'admin',
      email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@forestcamp.com',
      password: hashedPassword,
      isSuperAdmin: true
    });

    // Create programs
    await Program.create(programs);

    // Create announcements
    await Announcement.create(announcements);

    console.log('Data imported...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Delete data
const deleteData = async () => {
  try {
    await Admin.deleteMany();
    await Program.deleteMany();
    await Announcement.deleteMany();
    await AuditLog.deleteMany();
    await Registration.deleteMany();

    console.log('Data destroyed...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Execute based on command argument
if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
} else {
  console.log('Please use -i to import or -d to delete data');
  process.exit();
}
