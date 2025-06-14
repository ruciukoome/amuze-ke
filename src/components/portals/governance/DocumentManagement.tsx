
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Upload, Download, Eye, Edit, Trash2, Search, Filter } from "lucide-react";

interface Document {
  id: string;
  name: string;
  type: string;
  version: string;
  status: 'draft' | 'review' | 'approved' | 'archived';
  lastModified: string;
  modifiedBy: string;
  size: string;
}

const DocumentManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const documents: Document[] = [
    {
      id: '1',
      name: 'Privacy Policy',
      type: 'Policy',
      version: '3.2',
      status: 'approved',
      lastModified: '2024-01-15',
      modifiedBy: 'Legal Team',
      size: '2.4 MB'
    },
    {
      id: '2',
      name: 'Employee Handbook',
      type: 'Manual',
      version: '2.1',
      status: 'review',
      lastModified: '2024-01-10',
      modifiedBy: 'HR Team',
      size: '5.8 MB'
    },
    {
      id: '3',
      name: 'GDPR Compliance Guide',
      type: 'Compliance',
      version: '1.3',
      status: 'approved',
      lastModified: '2024-01-08',
      modifiedBy: 'Compliance Officer',
      size: '3.2 MB'
    },
    {
      id: '4',
      name: 'Data Retention Policy',
      type: 'Policy',
      version: '1.0',
      status: 'draft',
      lastModified: '2024-01-05',
      modifiedBy: 'IT Team',
      size: '1.8 MB'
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

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesType = typeFilter === 'all' || doc.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Document Management</h2>
          <p className="text-gray-600">Manage policies, procedures, and compliance documents</p>
        </div>
        <Button>
          <Upload className="w-4 h-4 mr-2" />
          Upload Document
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Document Library</CardTitle>
          <CardDescription>Search and filter organizational documents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Policy">Policy</SelectItem>
                <SelectItem value="Manual">Manual</SelectItem>
                <SelectItem value="Compliance">Compliance</SelectItem>
                <SelectItem value="Procedure">Procedure</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Document List */}
          <div className="space-y-3">
            {filteredDocuments.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  <FileText className="h-8 w-8 text-blue-500" />
                  <div>
                    <h4 className="font-medium">{doc.name}</h4>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <span>Version {doc.version}</span>
                      <span>•</span>
                      <span>{doc.type}</span>
                      <span>•</span>
                      <span>{doc.size}</span>
                      <span>•</span>
                      <span>Modified by {doc.modifiedBy} on {doc.lastModified}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={`${getStatusColor(doc.status)} text-white`}>
                    {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                  </Badge>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Document Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Document Templates</CardTitle>
          <CardDescription>Quick start templates for common documents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <FileText className="h-8 w-8 text-blue-500 mb-2" />
              <h4 className="font-medium">Privacy Policy Template</h4>
              <p className="text-sm text-muted-foreground">GDPR-compliant privacy policy template</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <FileText className="h-8 w-8 text-green-500 mb-2" />
              <h4 className="font-medium">Risk Assessment Form</h4>
              <p className="text-sm text-muted-foreground">Standard risk evaluation template</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <FileText className="h-8 w-8 text-purple-500 mb-2" />
              <h4 className="font-medium">Incident Report Template</h4>
              <p className="text-sm text-muted-foreground">Standardized incident documentation</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DocumentManagement;
