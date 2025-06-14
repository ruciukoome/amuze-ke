
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Users, CheckCircle, Clock, AlertTriangle, Plus, Eye, Edit } from "lucide-react";

interface Policy {
  id: string;
  title: string;
  category: string;
  version: string;
  status: 'draft' | 'review' | 'approved' | 'archived';
  effectiveDate: string;
  reviewDate: string;
  owner: string;
  acknowledgments: number;
  totalUsers: number;
}

const PolicyManagement: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('policies');

  const policies: Policy[] = [
    {
      id: '1',
      title: 'Data Protection Policy',
      category: 'Privacy',
      version: '2.1',
      status: 'approved',
      effectiveDate: '2024-01-01',
      reviewDate: '2024-07-01',
      owner: 'Legal Team',
      acknowledgments: 45,
      totalUsers: 50
    },
    {
      id: '2',
      title: 'Code of Conduct',
      category: 'Ethics',
      version: '3.0',
      status: 'review',
      effectiveDate: '2024-02-01',
      reviewDate: '2024-08-01',
      owner: 'HR Team',
      acknowledgments: 0,
      totalUsers: 50
    },
    {
      id: '3',
      title: 'Information Security Policy',
      category: 'Security',
      version: '1.5',
      status: 'approved',
      effectiveDate: '2023-12-01',
      reviewDate: '2024-06-01',
      owner: 'IT Security',
      acknowledgments: 48,
      totalUsers: 50
    },
    {
      id: '4',
      title: 'Remote Work Policy',
      category: 'Operations',
      version: '1.0',
      status: 'draft',
      effectiveDate: '',
      reviewDate: '',
      owner: 'Operations Team',
      acknowledgments: 0,
      totalUsers: 50
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500';
      case 'review': return 'bg-yellow-500';
      case 'draft': return 'bg-blue-500';
      case 'archived': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getAcknowledgmentRate = (acks: number, total: number) => {
    return total > 0 ? Math.round((acks / total) * 100) : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Policy Management</h2>
          <p className="text-gray-600">Create, manage, and track organizational policies</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Create New Policy
        </Button>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="policies">Policy Library</TabsTrigger>
          <TabsTrigger value="workflows">Approval Workflows</TabsTrigger>
          <TabsTrigger value="training">Training & Acknowledgment</TabsTrigger>
          <TabsTrigger value="compliance">Policy Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="policies" className="space-y-6">
          {/* Policy Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Policies</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">
                  Active and archived
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">3</div>
                <p className="text-xs text-muted-foreground">
                  Awaiting approval
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Due for Review</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">2</div>
                <p className="text-xs text-muted-foreground">
                  Review overdue
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Acknowledgment Rate</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">94%</div>
                <p className="text-xs text-muted-foreground">
                  Staff acknowledgment
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Policy Library */}
          <Card>
            <CardHeader>
              <CardTitle>Policy Library</CardTitle>
              <CardDescription>Manage organizational policies and procedures</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {policies.map((policy) => (
                  <div key={policy.id} className="p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-medium">{policy.title}</h4>
                          <Badge className={`${getStatusColor(policy.status)} text-white`}>
                            {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
                          </Badge>
                          <Badge variant="outline">v{policy.version}</Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Category:</span> {policy.category}
                          </div>
                          <div>
                            <span className="font-medium">Owner:</span> {policy.owner}
                          </div>
                          <div>
                            <span className="font-medium">Effective:</span> {policy.effectiveDate || 'TBD'}
                          </div>
                          <div>
                            <span className="font-medium">Next Review:</span> {policy.reviewDate || 'TBD'}
                          </div>
                        </div>
                        {policy.status === 'approved' && (
                          <div className="mt-2">
                            <div className="flex items-center space-x-2">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-green-500 h-2 rounded-full" 
                                  style={{ width: `${getAcknowledgmentRate(policy.acknowledgments, policy.totalUsers)}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {policy.acknowledgments}/{policy.totalUsers} acknowledged
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          Send for Review
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Approval Workflows</CardTitle>
              <CardDescription>Configure policy approval processes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Workflow Templates</h4>
                    <div className="space-y-3">
                      <div className="p-3 border rounded">
                        <h5 className="font-medium">Standard Policy Review</h5>
                        <p className="text-sm text-muted-foreground">Author → Department Head → Legal → CEO</p>
                      </div>
                      <div className="p-3 border rounded">
                        <h5 className="font-medium">Security Policy Review</h5>
                        <p className="text-sm text-muted-foreground">Author → Security Team → Legal → CEO</p>
                      </div>
                      <div className="p-3 border rounded">
                        <h5 className="font-medium">HR Policy Review</h5>
                        <p className="text-sm text-muted-foreground">Author → HR Head → Legal → CEO</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium">Active Workflows</h4>
                    <div className="space-y-3">
                      <div className="p-3 border rounded">
                        <h5 className="font-medium">Code of Conduct v3.0</h5>
                        <p className="text-sm text-muted-foreground">Currently with: Legal Team</p>
                        <p className="text-xs text-muted-foreground">Started: Jan 15, 2024</p>
                      </div>
                      <div className="p-3 border rounded">
                        <h5 className="font-medium">Remote Work Policy v1.0</h5>
                        <p className="text-sm text-muted-foreground">Currently with: HR Head</p>
                        <p className="text-xs text-muted-foreground">Started: Jan 20, 2024</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Training & Acknowledgment</CardTitle>
              <CardDescription>Track policy training and user acknowledgments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Training Modules</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <h5 className="font-medium">Data Protection Training</h5>
                        <p className="text-sm text-muted-foreground">GDPR awareness course</p>
                      </div>
                      <Badge variant="default" className="bg-green-500">48/50 completed</Badge>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <h5 className="font-medium">Security Awareness</h5>
                        <p className="text-sm text-muted-foreground">Information security basics</p>
                      </div>
                      <Badge variant="default" className="bg-green-500">50/50 completed</Badge>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <h5 className="font-medium">Code of Conduct</h5>
                        <p className="text-sm text-muted-foreground">Ethics and behavior guidelines</p>
                      </div>
                      <Badge variant="secondary">Pending deployment</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Outstanding Acknowledgments</h4>
                  <div className="space-y-3">
                    <div className="p-3 border rounded">
                      <h5 className="font-medium">Data Protection Policy</h5>
                      <p className="text-sm text-muted-foreground">5 users pending acknowledgment</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Send Reminder
                      </Button>
                    </div>
                    
                    <div className="p-3 border rounded">
                      <h5 className="font-medium">Security Policy</h5>
                      <p className="text-sm text-muted-foreground">2 users pending acknowledgment</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Send Reminder
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Policy Compliance</CardTitle>
              <CardDescription>Monitor policy compliance and violations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Compliance Status</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <h5 className="font-medium">Policy Acknowledgment</h5>
                        <p className="text-sm text-muted-foreground">Overall completion rate</p>
                      </div>
                      <Badge variant="default" className="bg-green-500">94%</Badge>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <h5 className="font-medium">Training Completion</h5>
                        <p className="text-sm text-muted-foreground">Required training modules</p>
                      </div>
                      <Badge variant="default" className="bg-green-500">96%</Badge>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <h5 className="font-medium">Policy Currency</h5>
                        <p className="text-sm text-muted-foreground">Up-to-date policies</p>
                      </div>
                      <Badge variant="secondary">92%</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Recent Violations</h4>
                  <div className="space-y-3">
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                      <h5 className="font-medium mb-2">No Violations Reported</h5>
                      <p className="text-sm">All policies are being followed correctly.</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PolicyManagement;
