
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, set } from "date-fns";
import { CalendarIcon, Clock, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Event } from '@/services/calendarService';

interface EventManagementProps {
  onAddEvent?: (event: Event) => void;
  className?: string;
}

const EventManagement: React.FC<EventManagementProps> = ({ 
  onAddEvent,
  className 
}) => {
  const [eventDate, setEventDate] = useState<Date | undefined>(new Date());
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [maxAttendees, setMaxAttendees] = useState("20");
  const [color, setColor] = useState("bg-forest-500");

  const handleAddEvent = () => {
    if (!title || !eventDate) return;
    
    // Create the event start and end dates by combining the date with the times
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);
    
    const startDate = new Date(eventDate);
    startDate.setHours(startHour, startMinute);
    
    const endDate = new Date(eventDate);
    endDate.setHours(endHour, endMinute);
    
    const newEvent = {
      id: Date.now().toString(),
      title,
      start: startDate,
      end: endDate,
      description,
      color,
      location,
      maxAttendees: parseInt(maxAttendees, 10)
    };
    
    if (onAddEvent) {
      onAddEvent(newEvent);
    }
    
    // Reset form
    setTitle("");
    setDescription("");
    setLocation("");
    setMaxAttendees("20");
    setStartTime("09:00");
    setEndTime("17:00");
  };
  
  const colorOptions = [
    { value: "bg-forest-500", label: "Forest Green" },
    { value: "bg-forest-400", label: "Light Green" },
    { value: "bg-sky-500", label: "Sky Blue" },
    { value: "bg-earth-500", label: "Earth Brown" },
    { value: "bg-earth-400", label: "Light Brown" },
    { value: "bg-amber-500", label: "Amber" },
    { value: "bg-rose-500", label: "Rose" },
    { value: "bg-purple-500", label: "Purple" },
  ];
  
  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Add New Program Event
        </CardTitle>
        <CardDescription>
          Create a new program event that will appear in the calendar. All fields are required.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Event Title</Label>
          <Input 
            id="title" 
            placeholder="Enter event title" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
          />
        </div>
        
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Event Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !eventDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {eventDate ? format(eventDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={eventDate}
                  onSelect={setEventDate}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="color">Event Color</Label>
            <Select value={color} onValueChange={setColor}>
              <SelectTrigger>
                <SelectValue placeholder="Select color" />
              </SelectTrigger>
              <SelectContent>
                {colorOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full ${option.value}`}></div>
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="startTime">Start Time</Label>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="endTime">End Time</Label>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
        </div>
        
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input 
              id="location" 
              placeholder="E.g., Main Center, Field Area" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)} 
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="maxAttendees">Maximum Attendees</Label>
            <Input 
              id="maxAttendees" 
              type="number" 
              placeholder="20" 
              value={maxAttendees} 
              onChange={(e) => setMaxAttendees(e.target.value)} 
              min="1"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="description">Program Description</Label>
          <Textarea 
            id="description" 
            placeholder="Enter a detailed description of the program" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            rows={4} 
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleAddEvent} className="w-full">
          Add Program Event
        </Button>
      </CardFooter>
    </Card>
  );
};

export default EventManagement;
