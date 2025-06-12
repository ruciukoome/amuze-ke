
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, TrendingUp, Target, BarChart3, Calendar } from "lucide-react";

const CEODashboard = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">CEO Dashboard</h1>
        <Badge variant="outline" className="text-lg px-3 py-1">
          Executive Overview
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$45,231.89</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+2,350</div>
            <p className="text-xs text-muted-foreground">
              +180.1% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12.5%</div>
            <p className="text-xs text-muted-foreground">
              +19% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Performance</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-muted-foreground">
              +2.1% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Department Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Department Performance
            </CardTitle>
            <CardDescription>
              Overview of all department metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Marketing & CRM</span>
                <Badge variant="default">Excellent</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Human Resources</span>
                <Badge variant="default">Good</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Accounts & Finance</span>
                <Badge variant="default">Excellent</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Coaching Department</span>
                <Badge variant="secondary">Average</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Recent Activities
            </CardTitle>
            <CardDescription>
              Latest updates from all departments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-l-2 border-blue-500 pl-4">
                <p className="text-sm font-medium">New customer acquisition campaign launched</p>
                <p className="text-xs text-muted-foreground">Marketing • 2 hours ago</p>
              </div>
              <div className="border-l-2 border-green-500 pl-4">
                <p className="text-sm font-medium">Monthly financial report completed</p>
                <p className="text-xs text-muted-foreground">Accounts • 4 hours ago</p>
              </div>
              <div className="border-l-2 border-purple-500 pl-4">
                <p className="text-sm font-medium">3 new team members onboarded</p>
                <p className="text-xs text-muted-foreground">HR • 1 day ago</p>
              </div>
              <div className="border-l-2 border-orange-500 pl-4">
                <p className="text-sm font-medium">Summer program enrollment opened</p>
                <p className="text-xs text-muted-foreground">Coaching • 2 days ago</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CEODashboard;
