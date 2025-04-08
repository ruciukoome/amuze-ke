
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Textarea } from '@/components/ui/textarea';
import { Edit, Save, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ContentItem {
  id: string;
  section: string;
  key: string;
  title: string;
  content: string;
  lastModified: string;
  modifiedBy: string;
}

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

// Default content for the site
const defaultContent: ContentItem[] = [
  {
    id: 'hero-heading',
    section: 'hero',
    key: 'heading',
    title: 'Hero Heading',
    content: "Discover Nature's Wonder at Amuse.Ke",
    lastModified: new Date().toISOString(),
    modifiedBy: 'system',
  },
  {
    id: 'hero-subheading',
    section: 'hero',
    key: 'subheading',
    title: 'Hero Subheading',
    content: "An unforgettable journey of exploration, friendship, and growth in the heart of Karura Forest.",
    lastModified: new Date().toISOString(),
    modifiedBy: 'system',
  },
  {
    id: 'about-heading',
    section: 'about',
    key: 'heading',
    title: 'About Us Heading',
    content: "Connecting Children With Nature",
    lastModified: new Date().toISOString(),
    modifiedBy: 'system',
  },
  {
    id: 'team-heading',
    section: 'team',
    key: 'heading',
    title: 'Team Section Heading',
    content: "Meet The Nature Enthusiasts",
    lastModified: new Date().toISOString(),
    modifiedBy: 'system',
  },
  {
    id: 'team-subheading',
    section: 'team',
    key: 'subheading',
    title: 'Team Section Subheading',
    content: "Our dedicated team brings diverse expertise and a shared passion for connecting children with the natural world at Amuse.Ke.",
    lastModified: new Date().toISOString(),
    modifiedBy: 'system',
  },
  {
    id: 'programs-heading',
    section: 'programs',
    key: 'heading',
    title: 'Programs Heading',
    content: "Our Summer Programs",
    lastModified: new Date().toISOString(),
    modifiedBy: 'system',
  },
  {
    id: 'gallery-heading',
    section: 'gallery',
    key: 'heading',
    title: 'Gallery Heading',
    content: "Capturing the Magic",
    lastModified: new Date().toISOString(),
    modifiedBy: 'system',
  },
];

const AdminContentManager: React.FC<AdminContentManagerProps> = ({ currentAdminUsername }) => {
  const [contents, setContents] = useLocalStorage<ContentItem[]>('site-content', defaultContent);
  const [selectedSection, setSelectedSection] = useState<string>('hero');
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newContent, setNewContent] = useState<string>('');

  const filteredContents = contents.filter(item => item.section === selectedSection);

  const handleEditClick = (item: ContentItem) => {
    setEditingItem(item);
    setNewTitle(item.title);
    setNewContent(item.content);
  };

  const handleSave = () => {
    if (!editingItem) return;
    
    const updatedContents = contents.map(item => {
      if (item.id === editingItem.id) {
        return {
          ...item,
          title: newTitle,
          content: newContent,
          lastModified: new Date().toISOString(),
          modifiedBy: currentAdminUsername,
        };
      }
      return item;
    });
    
    setContents(updatedContents);
    setEditingItem(null);
    
    toast({
      title: "Content updated",
      description: `${newTitle} has been updated successfully`,
    });
    
    console.log(`Admin ${currentAdminUsername} updated content: ${editingItem.id}`);
  };

  const handleCancel = () => {
    setEditingItem(null);
  };

  const handleAddNew = () => {
    const newItem: ContentItem = {
      id: `content_${Date.now()}`,
      section: selectedSection,
      key: `custom_${Date.now()}`,
      title: 'New Content Item',
      content: 'Add your content here',
      lastModified: new Date().toISOString(),
      modifiedBy: currentAdminUsername,
    };
    
    setContents([...contents, newItem]);
    handleEditClick(newItem);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Content Management</CardTitle>
          <CardDescription>
            Edit text content across the website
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
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="content-title">Title</Label>
                        <Input
                          id="content-title"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="Content title"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="content-text">Content</Label>
                        <Textarea
                          id="content-text"
                          value={newContent}
                          onChange={(e) => setNewContent(e.target.value)}
                          placeholder="Content text"
                          className="min-h-[150px]"
                        />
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
                  {filteredContents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-center text-muted-foreground">
                      <FileText className="h-10 w-10 mb-2" />
                      <p>No content items found in this section</p>
                      <Button onClick={handleAddNew} variant="outline" className="mt-4">
                        Add Content
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredContents.map((item) => (
                        <Card key={item.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-1">
                                <h4 className="font-medium">{item.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                  Last modified: {new Date(item.lastModified).toLocaleDateString()} by {item.modifiedBy}
                                </p>
                                <p className="mt-2 text-sm">{item.content}</p>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleEditClick(item)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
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
