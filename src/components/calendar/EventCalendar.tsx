
import React, { useState, useEffect } from 'react';
import { 
  addDays, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  format, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  eachDayOfInterval,
  parseISO,
  set
} from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  CalendarDays, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Download, 
  Users, 
  Grid3X3, 
  LayoutGrid,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from '@/components/ui/badge';

interface Event {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description: string;
  color: string;
  location?: string;
  maxAttendees?: number;
  program?: string;
}

interface EventCalendarProps {
  className?: string;
  showControls?: boolean;
  isAdmin?: boolean;
}

const SAMPLE_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Winter Adventure Camp',
    start: new Date(2024, 0, 15, 9, 0),
    end: new Date(2024, 0, 15, 15, 0),
    description: 'Our Winter Adventure Camp focuses on snow ecology, winter survival skills, and indoor nature crafts.',
    color: 'bg-forest-500',
    location: 'Main Center',
    maxAttendees: 20,
  },
  {
    id: '2',
    title: 'Spring Nature Exploration',
    start: new Date(2024, 3, 5, 9, 30),
    end: new Date(2024, 3, 5, 14, 0),
    description: 'Spring exploration includes bird watching, wildflower identification, and learning about seasonal changes.',
    color: 'bg-forest-400',
    location: 'Field Area B',
    maxAttendees: 15,
  },
  {
    id: '3',
    title: 'Summer Wildlife Program',
    start: new Date(2024, 6, 10, 8, 0),
    end: new Date(2024, 6, 10, 17, 0),
    description: 'Our flagship summer program includes hiking, swimming, campfires, and overnight camping experiences.',
    color: 'bg-sky-500',
    location: 'Campground',
    maxAttendees: 30,
  },
  {
    id: '4',
    title: 'Fall Harvest Celebration',
    start: new Date(2024, 9, 20, 10, 0),
    end: new Date(2024, 9, 20, 16, 0),
    description: 'Fall activities center around harvest themes, leaf identification, and autumn ecology.',
    color: 'bg-earth-500',
    location: 'Garden Area',
    maxAttendees: 25,
  },
  {
    id: '5',
    title: 'Holiday Nature Crafts',
    start: new Date(2024, 11, 20, 13, 0),
    end: new Date(2024, 11, 20, 16, 0),
    description: 'Create beautiful holiday decorations using natural materials gathered from the forest.',
    color: 'bg-earth-400', 
    location: 'Indoor Hall',
    maxAttendees: 15,
  }
];

const EventCalendar: React.FC<EventCalendarProps> = ({ 
  className, 
  showControls = true,
  isAdmin = false
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<Event[]>(SAMPLE_EVENTS);
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState<boolean>(false);
  
  // Generate days for the current view
  const getDays = () => {
    if (view === 'month') {
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);
      const startDate = startOfWeek(start);
      const endDate = endOfWeek(end);
      
      return eachDayOfInterval({ start: startDate, end: endDate });
    } else if (view === 'week') {
      const start = startOfWeek(currentDate);
      const end = endOfWeek(currentDate);
      
      return eachDayOfInterval({ start, end });
    } else {
      // Day view
      return [currentDate];
    }
  };
  
  const days = getDays();
  
  const navigatePrevious = () => {
    if (view === 'month') {
      setCurrentDate(subMonths(currentDate, 1));
    } else if (view === 'week') {
      setCurrentDate(addDays(currentDate, -7));
    } else {
      setCurrentDate(addDays(currentDate, -1));
    }
  };
  
  const navigateNext = () => {
    if (view === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else if (view === 'week') {
      setCurrentDate(addDays(currentDate, 7));
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };
  
  const navigateToday = () => {
    setCurrentDate(new Date());
  };
  
  const getEventsByDay = (day: Date) => {
    return events.filter(event => 
      isSameDay(event.start, day)
    );
  };
  
  const getEventTimeDisplay = (event: Event) => {
    const startTime = format(event.start, 'h:mm a');
    const endTime = format(event.end, 'h:mm a');
    return `${startTime} - ${endTime}`;
  };
  
  const downloadProgram = (event: Event) => {
    const fileName = `${event.title.replace(/\s+/g, '_')}_Program.txt`;
    const fileContent = `
${event.title}
Date: ${format(event.start, 'MMMM d, yyyy')}
Time: ${format(event.start, 'h:mm a')} - ${format(event.end, 'h:mm a')}
Location: ${event.location || 'TBD'}

PROGRAM DETAILS:
${event.description}

Attendee Limit: ${event.maxAttendees || 'Unlimited'}
Location: ${event.location || 'Amuse.Ke Forest Center'}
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
  
  // Determine if the current day is today
  const isToday = (day: Date) => {
    return isSameDay(day, new Date());
  };
  
  // Determine if the day is in the current month
  const isCurrentMonth = (day: Date) => {
    return isSameMonth(day, currentDate);
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="space-y-1 border-b pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5 text-forest-600" />
            <CardTitle>Program Calendar</CardTitle>
          </div>
          
          {showControls && (
            <div className="flex items-center space-x-1">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={navigateToday}
              >
                Today
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                onClick={navigatePrevious}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                onClick={navigateNext}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">
            {view === 'month' ? (
              format(currentDate, 'MMMM yyyy')
            ) : view === 'week' ? (
              `Week of ${format(days[0], 'MMM d')} - ${format(days[days.length - 1], 'MMM d, yyyy')}`
            ) : (
              format(currentDate, 'MMMM d, yyyy')
            )}
          </h3>
          
          <Tabs 
            defaultValue={view}
            value={view} 
            onValueChange={(val) => setView(val as 'month' | 'week' | 'day')}
            className="w-[300px]"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="month">
                <CalendarDays className="h-4 w-4 mr-2" />
                Month
              </TabsTrigger>
              <TabsTrigger value="week">
                <LayoutGrid className="h-4 w-4 mr-2" />
                Week
              </TabsTrigger>
              <TabsTrigger value="day">
                <Grid3X3 className="h-4 w-4 mr-2" />
                Day
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      
      <CardContent className="p-0 pt-0">
        {/* Month View */}
        {view === 'month' && (
          <div className="grid grid-cols-7 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="py-2 border-b font-medium text-sm">
                {day}
              </div>
            ))}
            
            {days.map((day, index) => {
              const dayEvents = getEventsByDay(day);
              const isCurrentDay = isToday(day);
              const inMonth = isCurrentMonth(day);
              
              return (
                <div 
                  key={index}
                  className={cn(
                    "min-h-[100px] border-t border-r p-1 relative",
                    index % 7 === 0 && "border-l",
                    !inMonth && "bg-gray-50",
                    isCurrentDay && "bg-blue-50"
                  )}
                >
                  <div className={cn(
                    "text-sm font-medium leading-none rounded-full w-7 h-7 flex items-center justify-center",
                    isCurrentDay && "bg-blue-600 text-white"
                  )}>
                    {format(day, 'd')}
                  </div>
                  
                  <div className="mt-1 space-y-1 max-h-[80px] overflow-y-auto">
                    {dayEvents.map((event) => (
                      <div
                        key={event.id}
                        className={cn(
                          "text-xs p-1 rounded truncate cursor-pointer",
                          event.color
                        )}
                        onClick={() => {
                          setSelectedEvent(event);
                          setIsEventDialogOpen(true);
                        }}
                      >
                        <span className="text-white">{event.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {/* Week View */}
        {view === 'week' && (
          <div className="grid grid-cols-7 divide-x">
            {days.map((day, i) => (
              <div key={i} className={cn(
                "min-h-[500px] p-2",
                isToday(day) && "bg-blue-50"
              )}>
                <div className="text-center mb-2 font-medium">
                  <div>{format(day, 'EEE')}</div>
                  <div className={cn(
                    "text-lg inline-flex items-center justify-center h-8 w-8 rounded-full",
                    isToday(day) && "bg-blue-600 text-white"
                  )}>
                    {format(day, 'd')}
                  </div>
                </div>
                <div className="space-y-2">
                  {getEventsByDay(day).map((event) => (
                    <div
                      key={event.id}
                      className={cn(
                        "p-2 rounded text-white cursor-pointer",
                        event.color
                      )}
                      onClick={() => {
                        setSelectedEvent(event);
                        setIsEventDialogOpen(true);
                      }}
                    >
                      <div className="font-medium">{event.title}</div>
                      <div className="text-xs flex items-center mt-1">
                        <Clock className="h-3 w-3 mr-1" />
                        {getEventTimeDisplay(event)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Day View */}
        {view === 'day' && (
          <div className="p-4">
            <div className="text-center mb-4">
              <div className="text-2xl font-semibold">
                {format(currentDate, 'EEEE')}
              </div>
              <div className={cn(
                "text-lg inline-flex items-center justify-center h-10 w-10 rounded-full",
                isToday(currentDate) && "bg-blue-600 text-white"
              )}>
                {format(currentDate, 'd')}
              </div>
            </div>
            
            <div className="space-y-3">
              {getEventsByDay(currentDate).length > 0 ? (
                getEventsByDay(currentDate).map((event) => (
                  <Card key={event.id} className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
                    setSelectedEvent(event);
                    setIsEventDialogOpen(true);
                  }}>
                    <div className={cn("h-2", event.color)} />
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold">{event.title}</h4>
                        <Badge variant="outline">{getEventTimeDisplay(event)}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{event.description}</p>
                      
                      <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                        {event.location && (
                          <div className="flex items-center">
                            <Users className="h-3.5 w-3.5 mr-1" />
                            {event.location}
                          </div>
                        )}
                        {event.maxAttendees && (
                          <div className="flex items-center">
                            <Users className="h-3.5 w-3.5 mr-1" />
                            Max: {event.maxAttendees}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  No events scheduled for today
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>

      {/* Event Details Dialog */}
      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex justify-between items-center">
              <DialogTitle className="text-xl">{selectedEvent?.title}</DialogTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 w-7 p-0" 
                onClick={() => setIsEventDialogOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <DialogDescription>
              {selectedEvent && format(selectedEvent.start, 'EEEE, MMMM d, yyyy')}
            </DialogDescription>
          </DialogHeader>
          
          {selectedEvent && (
            <div className="space-y-4">
              <div className="flex items-center text-sm">
                <Clock className="h-4 w-4 mr-2 text-gray-500" />
                {getEventTimeDisplay(selectedEvent)}
              </div>
              
              {selectedEvent.location && (
                <div className="flex items-start text-sm">
                  <Users className="h-4 w-4 mr-2 mt-0.5 text-gray-500" />
                  <span>{selectedEvent.location}</span>
                </div>
              )}
              
              <div className="text-sm space-y-2">
                <h4 className="font-medium">Program Details:</h4>
                <p className="text-gray-700">
                  {selectedEvent.description}
                </p>
              </div>
              
              {selectedEvent.maxAttendees && (
                <div className="text-sm">
                  <span className="font-medium">Maximum Attendees:</span> {selectedEvent.maxAttendees}
                </div>
              )}
              
              <div className="flex justify-end pt-4">
                {isAdmin ? (
                  <div className="space-x-2">
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                    <Button
                      className="gap-1.5"
                      size="sm"
                      onClick={() => downloadProgram(selectedEvent)}
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="gap-1.5"
                    size="sm"
                    onClick={() => downloadProgram(selectedEvent)}
                  >
                    <Download className="h-4 w-4" />
                    Download Program
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default EventCalendar;
