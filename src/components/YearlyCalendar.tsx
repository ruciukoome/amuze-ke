
import React, { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, addMonths, subMonths, setMonth } from 'date-fns';

const months = [
  "January", "February", "March", "April", 
  "May", "June", "July", "August", 
  "September", "October", "November", "December"
];

const events = [
  { date: new Date(2024, 0, 15), title: "Winter Adventure Camp", color: "bg-forest-500" },
  { date: new Date(2024, 3, 5), title: "Spring Nature Exploration", color: "bg-forest-400" },
  { date: new Date(2024, 6, 10), title: "Summer Wildlife Program", color: "bg-sky-500" },
  { date: new Date(2024, 9, 20), title: "Fall Harvest Celebration", color: "bg-earth-500" },
  { date: new Date(2024, 11, 20), title: "Holiday Nature Crafts", color: "bg-earth-400" },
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

  // Function to determine if a date has an event
  const hasEvent = (day: Date | undefined) => {
    if (!day) return false;
    return events.some(event => 
      event.date.getDate() === day.getDate() && 
      event.date.getMonth() === day.getMonth() && 
      event.date.getFullYear() === day.getFullYear()
    );
  };

  // Function to get event for a specific date
  const getEventForDate = (day: Date) => {
    return events.find(event => 
      event.date.getDate() === day.getDate() && 
      event.date.getMonth() === day.getMonth() && 
      event.date.getFullYear() === day.getFullYear()
    );
  };

  // Custom rendering for calendar days to show events
  const renderDay = (day: Date) => {
    const event = getEventForDate(day);
    
    return (
      <div className="relative w-full h-full">
        <div>{format(day, 'd')}</div>
        {event && (
          <div className={`absolute bottom-0 left-0 right-0 ${event.color} h-1 rounded-full mx-1`}></div>
        )}
      </div>
    );
  };

  return (
    <section id="calendar" className="py-24 px-4 bg-gradient-to-b from-forest-50 to-white">
      <div className="container mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-12 fade-in-element opacity-0">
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

          {view === 'month' && (
            <div className="mb-8">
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
                    className="p-0 sm:p-2"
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

              <div className="mt-6">
                <h4 className="text-lg font-semibold mb-3">Upcoming Events</h4>
                <div className="space-y-2">
                  {events.map((event, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                      <div className={`w-3 h-3 rounded-full ${event.color}`}></div>
                      <div className="flex-1">
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-gray-500">{format(event.date, 'MMMM d, yyyy')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {view === 'quarter' && (
            <div className="w-full max-w-4xl">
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
                                className="p-0"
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
                                    <div key={idx} className="flex items-center gap-2 text-sm">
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
      </div>
    </section>
  );
};

export default YearlyCalendar;
