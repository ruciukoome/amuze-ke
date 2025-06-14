
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Edit, Save, FileText, Eye, Clock, Globe } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import RichTextEditor from '@/components/content/RichTextEditor';
import { contentService, ContentItem } from '@/services/contentService';
import { useContent } from '@/hooks/useContent';

interface AdminContentManagerProps {
  currentAdminUsername: string;
}

const initialSections = [
  { id: 'hero', name: 'Hero Section' },
  { id: 'about', name: 'About Us' },
  { id: 'team', name: 'Team Members' },
  { id: 'programs', name: 'Programs' },
  { id: 'gallery', name: 'Gallery' },
  { id: 'contact', name: 'Contact' },
  { id: 'footer', name: 'Footer' },
];

const AdminContentManager: React.FC<AdminContentManagerProps> = ({ currentAdminUsername }) => {
  const [selectedSection, setSelectedSection] = useState<string>('hero');
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    content_type: 'html' as 'text' | 'html' | 'markdown',
    status: 'published' as 'draft' | 'published' | 'scheduled',
    meta_title: '',
    meta_description: ''
  });

  const { content, isLoading, refreshContent } = useContent(selectedSection);

  const handleEditClick = (item: ContentItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      content: item.content,
      content_type: item.content_type,
      status: item.status,
      meta_title: item.meta_title || '',
      meta_description: item.meta_description || ''
    });
  };

  const handleSave = async () => {
    if (!editingItem) return;
    
    try {
      const updatedContent = await contentService.saveContent({
        ...editingItem,
        ...formData,
        modifiedBy: currentAdminUsername,
      });
      
      setEditingItem(null);
      refreshContent();
      
      toast({
        title: "Content updated",
        description: `${formData.title} has been updated successfully`,
      });
      
      console.log(`Admin ${currentAdminUsername} updated content: ${editingItem.id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save content. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleCancel = () => {
    setEditingItem(null);
  };

  const handleAddNew = () => {
    const newItem: ContentItem = {
      id: crypto.randomUUID(),
      section: selectedSection,
      key: `custom_${Date.now()}`,
      title: 'New Content Item',
      content: '<p>Add your content here</p>',
      content_type: 'html',
      status: 'draft',
      version: 1,
      lastModified: new Date().toISOString(),
      modifiedBy: currentAdminUsername,
    };
    
    handleEditClick(newItem);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <Globe className="h-4 w-4 text-green-600" />;
      case 'draft':
        return <Edit className="h-4 w-4 text-yellow-600" />;
      case 'scheduled':
        return <Clock className="h-4 w-4 text-blue-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      published: 'default',
      draft: 'secondary',
      scheduled: 'outline'
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Advanced Content Management</CardTitle>
          <CardDescription>
            Create, edit, and manage rich content across the website with SEO optimization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedSection} onValueChange={setSelectedSection}>
            <TabsList className="mb-4 overflow-x-auto flex flex-nowrap">
              {initialSections.map((section) => (
                <TabsTrigger key={section.id} value={section.id} className="min-w-fit">
                  {section.name}
                </TabsTrigger>
              ))}
            </TabsList>
            
            <TabsContent value={selectedSection}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">
                  {initialSections.find(s => s.id === selectedSection)?.name} Content
                </h3>
                <Button onClick={handleAddNew}>Add New Content</Button>
              </div>
              
              {editingItem ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Editing: {editingItem.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="content-title">Title</Label>
                          <Input
                            id="content-title"
                            value={formData.title}
                            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                            placeholder="Content title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="content-status">Status</Label>
                          <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as any }))}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="draft">Draft</SelectItem>
                              <SelectItem value="published">Published</SelectItem>
                              <SelectItem value="scheduled">Scheduled</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="content-text">Content</Label>
                        <RichTextEditor
                          value={formData.content}
                          onChange={(value) => setFormData(prev => ({ ...prev, content: value }))}
                          placeholder="Enter your content here..."
                          height={300}
                        />
                      </div>

                      <div className="space-y-4 border-t pt-4">
                        <h4 className="font-medium">SEO Settings</h4>
                        <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="meta-title">Meta Title</Label>
                            <Input
                              id="meta-title"
                              value={formData.meta_title}
                              onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))}
                              placeholder="SEO title for search engines"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="meta-description">Meta Description</Label>
                            <Input
                              id="meta-description"
                              value={formData.meta_description}
                              onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
                              placeholder="SEO description for search engines"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <Button onClick={handleSave}>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </Button>
                        <Button variant="outline" onClick={handleCancel}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <ScrollArea className="h-[400px]">
                  {isLoading ? (
                    <div className="flex items-center justify-center h-40">
                      <p className="text-muted-foreground">Loading content...</p>
                    </div>
                  ) : content.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-center text-muted-foreground">
                      <FileText className="h-10 w-10 mb-2" />
                      <p>No content items found in this section</p>
                      <Button onClick={handleAddNew} variant="outline" className="mt-4">
                        Add Content
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {content.map((item) => (
                        <Card key={item.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium">{item.title}</h4>
                                  {getStatusBadge(item.status)}
                                  {getStatusIcon(item.status)}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  Last modified: {new Date(item.lastModified).toLocaleDateString()} by {item.modifiedBy}
                                </p>
                                <div 
                                  className="mt-2 text-sm prose prose-sm max-w-none"
                                  dangerouslySetInnerHTML={{ 
                                    __html: item.content.length > 150 
                                      ? item.content.substring(0, 150) + '...' 
                                      : item.content 
                                  }}
                                />
                                {item.meta_title && (
                                  <p className="text-xs text-muted-foreground">
                                    SEO Title: {item.meta_title}
                                  </p>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => handleEditClick(item)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminContentManager;
