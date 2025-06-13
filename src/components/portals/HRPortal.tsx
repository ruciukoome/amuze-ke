
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, UserCheck, Calendar, TrendingUp, Plus, Clock } from "lucide-react";

interface HRPortalProps {
  activeTab: string;
}

const HRPortal: React.FC<HRPortalProps> = ({ activeTab }) => {
  const employees = [
    { id: 1, name: 'John Smith', role: 'COACH', department: 'Coaching', status: 'Active', joinDate: '2024-01-15', performance: 'Excellent' },
    { id: 2, name: 'Sarah Johnson', role: 'MARKETING', department: 'Marketing', status: 'Active', joinDate: '2024-02-20', performance: 'Good' },
    { id: 3, name: 'Mike Chen', role: 'ACCOUNTS', department: 'Finance', status: 'Active', joinDate: '2024-03-10', performance: 'Excellent' },
    { id: 4, name: 'Emily Brown', role: 'HR', department: 'Human Resources', status: 'Active', joinDate: '2024-01-08', performance: 'Good' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'employees':
        return renderEmployeeManagement();
      case 'recruitment':
        return renderRecruitment();
      case 'performance':
        return renderPerformance();
      case 'attendance':
        return renderAttendance();
      case 'reports':
        return renderReports();
      default:
        return renderDashboard();
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* HR Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees.length}</div>
            <p className="text-xs text-muted-foreground">
              +2 this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-muted-foreground">
              +1.2% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Positions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              2 coach positions, 1 admin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Performance</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.6/5</div>
            <p className="text-xs text-muted-foreground">
              Based on latest reviews
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common HR tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button className="w-full justify-start" variant="outline">
              <Users className="h-4 w-4 mr-2" />
              Schedule Interview
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Performance Review
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Clock className="h-4 w-4 mr-2" />
              Time Off Request
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <TrendingUp className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderEmployeeManagement = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Employee Management</h2>
          <p className="text-gray-600">Manage team members and their information</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Employee
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {employees.map((employee) => (
              <div key={employee.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{employee.name}</h4>
                    <p className="text-sm text-muted-foreground">{employee.department}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Joined: {new Date(employee.joinDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-col items-end">
                    <Badge variant={employee.status === 'Active' ? "default" : "secondary"}>
                      {employee.status}
                    </Badge>
                    <Badge variant={employee.performance === 'Excellent' ? "default" : "outline"}>
                      {employee.performance}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" size="sm">View Profile</Button>
                  <Button variant="outline" size="sm">Performance</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderRecruitment = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Recruitment</h2>
        <p className="text-gray-600">Manage recruitment pipeline and candidates</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Open Positions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">3</div>
            <p className="text-sm text-muted-foreground">Currently hiring</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">24</div>
            <p className="text-sm text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interviews Scheduled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">8</div>
            <p className="text-sm text-muted-foreground">This week</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderPerformance = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Performance Management</h2>
        <p className="text-gray-600">Track and evaluate employee performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Average Performance Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">4.6/5</div>
            <p className="text-sm text-green-600">+0.3 from last quarter</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reviews Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">18/20</div>
            <p className="text-sm text-muted-foreground">This quarter</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderAttendance = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Attendance Tracking</h2>
        <p className="text-gray-600">Monitor employee attendance and time off</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">94.2%</div>
            <p className="text-sm text-green-600">+1.2% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Time Off Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">5</div>
            <p className="text-sm text-muted-foreground">Pending approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Late Arrivals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">3</div>
            <p className="text-sm text-muted-foreground">This week</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderReports = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">HR Reports</h2>
        <p className="text-gray-600">Generate and view HR analytics reports</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 border rounded">
              <div>
                <h4 className="font-medium">Employee Performance Report</h4>
                <p className="text-sm text-muted-foreground">Quarterly performance analysis</p>
              </div>
              <Button variant="outline">Generate</Button>
            </div>
            <div className="flex justify-between items-center p-4 border rounded">
              <div>
                <h4 className="font-medium">Attendance Summary</h4>
                <p className="text-sm text-muted-foreground">Monthly attendance statistics</p>
              </div>
              <Button variant="outline">Generate</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">HR Portal</h1>
        <Badge variant="outline" className="text-lg px-3 py-1">
          Human Resources Management
        </Badge>
      </div>

      {renderTabContent()}
    </div>
  );
};

export default HRPortal;
