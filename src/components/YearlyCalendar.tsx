import React, { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, addMonths, subMonths, setMonth } from 'date-fns';
import { useIsMobile } from "@/hooks/use-mobile";

const months = [
  "January", "February", "March", "April", 
  "May", "June", "July", "August", 
  "September", "October", "November", "December"
];

const events = [
  { date: new Date(2024, 0, 15), title: "Winter Adventure Camp", color: "bg-forest-500", program: "Our Winter Adventure Camp focuses on snow ecology, winter survival skills, and indoor nature crafts." },
  { date: new Date(2024, 3, 5), title: "Spring Nature Exploration", color: "bg-forest-400", program: "Spring exploration includes bird watching, wildflower identification, and learning about seasonal changes." },
  { date: new Date(2024, 6, 10), title: "Summer Wildlife Program", color: "bg-sky-500", program: "Our flagship summer program includes hiking, swimming, campfires, and overnight camping experiences." },
  { date: new Date(2024, 9, 20), title: "Fall Harvest Celebration", color: "bg-earth-500", program: "Fall activities center around harvest themes, leaf identification, and autumn ecology." },
  { date: new Date(2024, 11, 20), title: "Holiday Nature Crafts", color: "bg-earth-400", program: "Create beautiful holiday decorations using natural materials gathered from the forest." },
];

const quarterMonths = {
  Q1: [0, 1, 2],
  Q2: [3, 4, 5],
  Q3: [6, 7, 8],
  Q4: [9, 10, 11],
};

const YearlyCalendar = () => {
  const currentYear = new Date().getFullYear();
  const [date, setDate] = useState<Date>(new Date());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [view, setView] = useState<'month' | 'quarter'>('month');
  const [activeQuarter, setActiveQuarter] = useState<keyof typeof quarterMonths>('Q1');
  const [selectedEvent, setSelectedEvent] = useState<typeof events[0] | null>(null);
  const isMobile = useIsMobile();
  
  const goToPreviousMonth = () => {
    setDate(subMonths(date, 1));
    setSelectedMonth((prev) => (prev === 0 ? 11 : prev - 1));
  };

  const goToNextMonth = () => {
    setDate(addMonths(date, 1));
    setSelectedMonth((prev) => (prev === 11 ? 0 : prev + 1));
  };

  const selectMonth = (monthIndex: number) => {
    setDate(setMonth(date, monthIndex));
    setSelectedMonth(monthIndex);
  };

  const hasEvent = (day: Date | undefined) => {
    if (!day) return false;
    return events.some(event => 
      event.date.getDate() === day.getDate() && 
      event.date.getMonth() === day.getMonth() && 
      event.date.getFullYear() === day.getFullYear()
    );
  };

  const getEventForDate = (day: Date) => {
    return events.find(event => 
      event.date.getDate() === day.getDate() && 
      event.date.getMonth() === day.getMonth() && 
      event.date.getFullYear() === day.getFullYear()
    );
  };

  const downloadProgram = (event: typeof events[0]) => {
    const fileName = `${event.title.replace(/\s+/g, '_')}_Program.txt`;
    const fileContent = `
${event.title}
Date: ${format(event.date, 'MMMM d, yyyy')}

PROGRAM DETAILS:
${event.program}

Location: Amuse.Ke Forest Center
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

  const renderDay = (day: Date) => {
    const event = getEventForDate(day);
    
    return (
      <div className="relative w-full h-full">
        <div>{format(day, 'd')}</div>
        {event && (
          <div 
            className={`absolute bottom-0 left-0 right-0 ${event.color} h-1 rounded-full mx-1 cursor-pointer`}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedEvent(event);
            }}
          ></div>
        )}
      </div>
    );
  };

  useEffect(() => {
    const sectionTitle = document.querySelector('.fade-in-element');
    if (sectionTitle) {
      setTimeout(() => {
        sectionTitle.classList.add('opacity-100');
      }, 300);
    }
  }, []);

  return (
    <section 
      id="calendar" 
      className={`py-16 px-4 ${isMobile ? 'pb-0' : 'pb-0'} bg-gradient-to-b from-forest-50 to-white`}
    >
      <div className="container mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-12 fade-in-element opacity-0 transition-opacity duration-500">
          <span className="inline-block text-forest-700 bg-forest-100 px-3 py-1 rounded-full text-sm font-medium mb-4">
            Plan Your Year
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {currentYear} Program Calendar
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Explore our year-round activities and mark your calendar for adventures in nature. Join us throughout the seasons for unforgettable experiences at Amuse.Ke.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <div className="mb-6 flex items-center justify-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setView('month')}
              className={view === 'month' ? 'bg-forest-100' : ''}
            >
              Monthly View
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setView('quarter')}
              className={view === 'quarter' ? 'bg-forest-100' : ''}
            >
              Quarterly View
            </Button>
          </div>

          <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className={`md:col-span-${selectedEvent ? 2 : 3}`}>
              {view === 'month' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                      <CalendarIcon className="h-5 w-5 text-forest-500" />
                      {format(date, 'MMMM yyyy')}
                    </h3>
                    <Button variant="ghost" size="icon" onClick={goToNextMonth}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-6">
                    {months.map((month, index) => (
                      <Button 
                        key={month} 
                        variant="outline"
                        size="sm"
                        className={selectedMonth === index ? 'bg-forest-100 border-forest-300' : ''}
                        onClick={() => selectMonth(index)}
                      >
                        {month.substring(0, 3)}
                      </Button>
                    ))}
                  </div>
                  
                  <Card className="border-forest-100 shadow-md">
                    <CardContent className="p-0 sm:p-2 md:p-4">
                      <Calendar 
                        mode="single"
                        month={date}
                        onMonthChange={setDate}
                        className="p-0 sm:p-2 pointer-events-auto"
                        classNames={{
                          day_today: "bg-forest-100 text-forest-900",
                          day_selected: "bg-forest-500 text-white hover:bg-forest-600"
                        }}
                        modifiers={{
                          highlighted: (date) => hasEvent(date)
                        }}
                        modifiersClassNames={{
                          highlighted: "font-bold text-forest-700"
                        }}
                        components={{
                          Day: ({ date, ...props }) => (
                            <button {...props}>
                              {date ? renderDay(date) : null}
                            </button>
                          )
                        }}
                      />
                    </CardContent>
                  </Card>
                </div>
              )}

              {view === 'quarter' && (
                <div className="w-full">
                  <Tabs defaultValue="Q1" onValueChange={(value) => setActiveQuarter(value as keyof typeof quarterMonths)}>
                    <TabsList className="grid grid-cols-4 mb-6">
                      <TabsTrigger value="Q1">Q1 (Jan-Mar)</TabsTrigger>
                      <TabsTrigger value="Q2">Q2 (Apr-Jun)</TabsTrigger>
                      <TabsTrigger value="Q3">Q3 (Jul-Sep)</TabsTrigger>
                      <TabsTrigger value="Q4">Q4 (Oct-Dec)</TabsTrigger>
                    </TabsList>
                    
                    {Object.entries(quarterMonths).map(([quarter, monthIndices]) => (
                      <TabsContent key={quarter} value={quarter} className="mt-0">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {monthIndices.map((monthIndex) => {
                            const monthDate = new Date(currentYear, monthIndex, 1);
                            const monthEvents = events.filter(event => 
                              event.date.getMonth() === monthIndex && 
                              event.date.getFullYear() === currentYear
                            );
                            
                            return (
                              <Card key={monthIndex} className="border-forest-100">
                                <CardContent className="p-4">
                                  <h4 className="text-center font-semibold mb-2">{format(monthDate, 'MMMM')}</h4>
                                  <Calendar 
                                    mode="single"
                                    month={monthDate}
                                    className="p-0 pointer-events-auto"
                                    classNames={{
                                      day_today: "bg-forest-100 text-forest-900",
                                      day_selected: "bg-forest-500 text-white hover:bg-forest-600"
                                    }}
                                    modifiers={{
                                      highlighted: (date) => hasEvent(date)
                                    }}
                                    modifiersClassNames={{
                                      highlighted: "font-bold text-forest-700"
                                    }}
                                    components={{
                                      Day: ({ date, ...props }) => (
                                        <button {...props}>
                                          {date ? renderDay(date) : null}
                                        </button>
                                      )
                                    }}
                                  />
                                  
                                  {monthEvents.length > 0 && (
                                    <div className="mt-4 space-y-2">
                                      {monthEvents.map((event, idx) => (
                                        <div 
                                          key={idx} 
                                          className="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-50 p-1 rounded"
                                          onClick={() => setSelectedEvent(event)}
                                        >
                                          <div className={`w-2 h-2 rounded-full ${event.color}`}></div>
                                          <span>{format(event.date, 'd')}: {event.title}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              )}
            </div>
            
            {selectedEvent && (
              <div className="md:col-span-1">
                <Card className="h-full border-forest-100 shadow-md">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold">{selectedEvent.title}</h3>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="p-1 h-auto" 
                        onClick={() => setSelectedEvent(null)}
                      >
                        <X size={16} />
                      </Button>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      {format(selectedEvent.date, 'MMMM d, yyyy')}
                    </p>
                    <div className="mb-4">
                      <h4 className="text-sm font-medium mb-2">Program Details:</h4>
                      <p className="text-sm text-gray-700">
                        {selectedEvent.program}
                      </p>
                    </div>
                    <Button 
                      className="w-full mt-2 gap-2" 
                      variant="outline"
                      onClick={() => downloadProgram(selectedEvent)}
                    >
                      <Download size={16} />
                      Download Program
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          <div className="mt-12 w-full max-w-4xl mx-auto">
            <h4 className="text-lg font-semibold mb-3">Upcoming Events</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-0">
              {events.map((event, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedEvent(event)}
                >
                  <div className={`w-3 h-3 rounded-full ${event.color}`}></div>
                  <div className="flex-1">
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-gray-500">{format(event.date, 'MMMM d, yyyy')}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="p-1 h-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadProgram(event);
                    }}
                  >
                    <Download size={16} />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YearlyCalendar;
