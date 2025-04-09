
import { format, parseISO } from 'date-fns';

export interface Event {
  id: string;
  title: string;
  start: Date | string;
  end: Date | string;
  description: string;
  color: string;
  location?: string;
  maxAttendees?: number;
  programId?: string; // Added to link events to programs
}

// Helper function to ensure dates are proper Date objects
const ensureDateObjects = (events: Event[]): Event[] => {
  return events.map(event => ({
    ...event,
    start: event.start instanceof Date ? event.start : new Date(event.start),
    end: event.end instanceof Date ? event.end : new Date(event.end),
  }));
};

// Save events to local storage
export const saveEvents = (events: Event[]): void => {
  const eventsToSave = events.map(event => ({
    ...event,
    start: event.start instanceof Date ? event.start.toISOString() : event.start,
    end: event.end instanceof Date ? event.end.toISOString() : event.end,
  }));
  
  localStorage.setItem('calendar_events', JSON.stringify(eventsToSave));
  console.log('Events saved to localStorage:', eventsToSave.length);
};

// Load events from local storage
export const loadEvents = (): Event[] => {
  const storedEvents = localStorage.getItem('calendar_events');
  
  if (storedEvents) {
    try {
      const parsedEvents: Event[] = JSON.parse(storedEvents);
      console.log('Events loaded from localStorage:', parsedEvents.length);
      return ensureDateObjects(parsedEvents);
    } catch (error) {
      console.error('Failed to parse stored events:', error);
      return [];
    }
  }
  
  console.log('No events found in localStorage');
  return [];
};

// Create program download
export const createProgramDownload = (event: Event): void => {
  const startDate = event.start instanceof Date ? event.start : new Date(event.start);
  const endDate = event.end instanceof Date ? event.end : new Date(event.end);
  
  const fileName = `${event.title.replace(/\s+/g, '_')}_Program.txt`;
  const fileContent = `
${event.title}
Date: ${format(startDate, 'MMMM d, yyyy')}
Time: ${format(startDate, 'h:mm a')} - ${format(endDate, 'h:mm a')}
Location: ${event.location || 'TBD'}

PROGRAM DETAILS:
${event.description}

Attendee Limit: ${event.maxAttendees || 'Unlimited'}
Contact: info@amuseke.com | (123) 456-7890
  `;
  
  const blob = new Blob([fileContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Get available programs from events for registration
export const getAvailablePrograms = () => {
  const events = loadEvents();
  const now = new Date();
  
  // Only return events that are in the future
  const futureEvents = events.filter(event => {
    const eventDate = event.start instanceof Date ? event.start : new Date(event.start);
    return eventDate > now;
  });
  
  return futureEvents.map(event => ({
    id: event.id,
    title: event.title,
    date: format(event.start instanceof Date ? event.start : new Date(event.start), 'MMMM d, yyyy'),
    time: `${format(event.start instanceof Date ? event.start : new Date(event.start), 'h:mm a')} - ${format(event.end instanceof Date ? event.end : new Date(event.end), 'h:mm a')}`,
    location: event.location || 'TBD',
    maxAttendees: event.maxAttendees || 'Unlimited',
  }));
};

export default {
  saveEvents,
  loadEvents,
  createProgramDownload,
  getAvailablePrograms
};
