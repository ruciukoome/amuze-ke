
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Eye, Users, FileText, Clock } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

// Mock data for the views chart - in a real app this would come from your analytics backend
const viewsData = [
  { date: "Mon", views: 45 },
  { date: "Tue", views: 52 },
  { date: "Wed", views: 49 },
  { date: "Thu", views: 63 },
  { date: "Fri", views: 57 },
  { date: "Sat", views: 30 },
  { date: "Sun", views: 35 },
];

// Mock data for page views - in a real app this would come from your analytics backend
const pageViewsData = [
  { page: "Home", views: 230 },
  { page: "Programs", views: 180 },
  { page: "Register", views: 120 },
  { page: "Gallery", views: 90 },
  { page: "Contact", views: 75 },
];

// Mock data for recent registrations - in a real app this would come from your database
const recentRegistrations = [
  { id: "1", childName: "Emma Johnson", program: "Little Explorers", time: "Today, 10:32 AM" },
  { id: "2", childName: "Noah Smith", program: "Junior Rangers", time: "Today, 9:15 AM" },
  { id: "3", childName: "Olivia Davis", program: "Forest Guardians", time: "Yesterday, 3:45 PM" },
  { id: "4", childName: "Liam Wilson", program: "Little Explorers", time: "Yesterday, 2:20 PM" },
  { id: "5", childName: "Ava Brown", program: "Junior Rangers", time: "Yesterday, 11:10 AM" },
];

// Stats summary
const stats = [
  { title: "Total Views", value: "1,234", icon: Eye, color: "bg-blue-100 text-blue-700" },
  { title: "Registrations", value: "56", icon: Users, color: "bg-green-100 text-green-700" },
  { title: "Programs", value: "3", icon: FileText, color: "bg-amber-100 text-amber-700" },
  { title: "Last Update", value: "Just now", icon: Clock, color: "bg-purple-100 text-purple-700" }
];

const AdminDashboard: React.FC = () => {
  const isMobile = useIsMobile();
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-2 rounded-full`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Page Views</CardTitle>
            <CardDescription>Traffic over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={viewsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="views" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Popular Pages</CardTitle>
            <CardDescription>Most visited pages</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {pageViewsData.map((item, index) => (
                <li key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{item.page}</span>
                  <span className="text-sm text-muted-foreground">{item.views} views</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Registrations</CardTitle>
          <CardDescription>Latest program signups</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className={isMobile ? "h-[200px]" : "h-[250px]"}>
            <div className="space-y-4">
              {recentRegistrations.map((registration) => (
                <div key={registration.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <p className="font-medium">{registration.childName}</p>
                    <p className="text-sm text-muted-foreground">{registration.program}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">{registration.time}</div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
