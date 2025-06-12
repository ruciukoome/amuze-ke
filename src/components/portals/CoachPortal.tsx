
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Calendar, BookOpen, Target, Plus, Clock } from "lucide-react";
import { getPrograms } from '@/services/dataService';

const CoachPortal = () => {
  const programs = getPrograms() || [];
  
  const myPrograms = [
    { id: 1, title: 'Nature Explorer Camp', participants: 15, maxCapacity: 20, schedule: 'Mon-Fri 9AM-12PM', status: 'Active' },
    { id: 2, title: 'Forest Guardians', participants: 12, maxCapacity: 15, schedule: 'Tue-Thu 2PM-5PM', status: 'Active' },
    { id: 3, title: 'Wildlife Warriors', participants: 8, maxCapacity: 12, schedule: 'Mon-Wed 10AM-1PM', status: 'Planning' }
  ];

  const todaySchedule = [
    { time: '9:00 AM', activity: 'Nature Explorer Camp - Morning Session', location: 'Forest Trail A' },
    { time: '11:00 AM', activity: 'Team Meeting', location: 'Conference Room' },
    { time: '2:00 PM', activity: 'Forest Guardians - Afternoon Session', location: 'Garden Area' },
    { time: '4:00 PM', activity: 'Program Planning', location: 'Office' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Coach Portal</h1>
        <Badge variant="outline" className="text-lg px-3 py-1">
          Program Management
        </Badge>
      </div>

      {/* Coach Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Programs</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myPrograms.filter(p => p.status === 'Active').length}</div>
            <p className="text-xs text-muted-foreground">
              {myPrograms.filter(p => p.status === 'Planning').length} in planning
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {myPrograms.reduce((sum, p) => sum + p.participants, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all programs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Capacity Utilization</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">74%</div>
            <p className="text-xs text-muted-foreground">
              Room for 12 more participants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaySchedule.length}</div>
            <p className="text-xs text-muted-foreground">
              Next: {todaySchedule[0]?.time}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Program Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>My Programs</CardTitle>
                <CardDescription>Programs you are currently managing</CardDescription>
              </div>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Program
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myPrograms.map((program) => (
                <div key={program.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{program.title}</h4>
                      <p className="text-sm text-muted-foreground">{program.schedule}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {program.participants}/{program.maxCapacity} participants
                      </p>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(program.participants / program.maxCapacity) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-col items-end">
                      <Badge variant={program.status === 'Active' ? "default" : "secondary"}>
                        {program.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm">View Details</Button>
                    <Button variant="outline" size="sm">Manage</Button>
                    <Button variant="outline" size="sm">Attendance</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Your activities for today</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todaySchedule.map((item, index) => (
                <div key={index} className="border-l-2 border-blue-500 pl-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">{item.time}</span>
                  </div>
                  <p className="text-sm font-medium mt-1">{item.activity}</p>
                  <p className="text-xs text-muted-foreground">{item.location}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-sm mb-2">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Users className="h-3 w-3 mr-2" />
                  Take Attendance
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <BookOpen className="h-3 w-3 mr-2" />
                  Lesson Plan
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Target className="h-3 w-3 mr-2" />
                  Progress Report
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CoachPortal;
