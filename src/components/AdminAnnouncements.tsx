
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlusCircle, Trash2, Edit, ImageIcon, X, Image } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { 
  getAnnouncements, 
  saveAnnouncement, 
  deleteAnnouncement, 
  saveToLocalStorage 
} from "@/services/dataService";
import { format } from 'date-fns';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'low' | 'medium' | 'high';
  poster?: string;
}

interface MediaItem {
  id: string;
  url: string;
  alt: string;
  section: string;
  uploadedAt: string;
  type: 'image' | 'pdf';
  filename?: string;
}

interface AdminAnnouncementsProps {
  currentAdminUsername: string;
}

const AdminAnnouncements: React.FC<AdminAnnouncementsProps> = ({ 
  currentAdminUsername 
}) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>(getAnnouncements());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAnnouncementId, setCurrentAnnouncementId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [poster, setPoster] = useState<string | undefined>(undefined);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useLocalStorage<MediaItem[]>('site-images', []);
  const [filteredImages, setFilteredImages] = useState<MediaItem[]>([]);

  useEffect(() => {
    // Filter images from the Announcements section
    setFilteredImages(galleryImages.filter(img => 
      img.section === 'announcements' && img.type === 'image'
    ));
  }, [galleryImages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPosterFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewUrl(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePoster = () => {
    setPosterFile(null);
    setPreviewUrl(undefined);
    setPoster(undefined);
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setPriority('medium');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setPoster(undefined);
    setPosterFile(null);
    setPreviewUrl(undefined);
    setError('');
    setIsEditing(false);
    setCurrentAnnouncementId(null);
  };

  const handleNewAnnouncement = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEditAnnouncement = (announcement: Announcement) => {
    setTitle(announcement.title);
    setContent(announcement.content);
    setPriority(announcement.priority);
    setDate(announcement.date);
    setPoster(announcement.poster);
    setPreviewUrl(announcement.poster);
    setIsEditing(true);
    setCurrentAnnouncementId(announcement.id);
    setIsDialogOpen(true);
  };

  const validateForm = () => {
    if (!title.trim()) {
      setError('Title is required');
      return false;
    }
    if (!content.trim()) {
      setError('Content is required');
      return false;
    }
    if (!date) {
      setError('Date is required');
      return false;
    }
    return true;
  };

  const handleSelectLibraryImage = (imageUrl: string) => {
    setPreviewUrl(imageUrl);
    setPoster(imageUrl);
    setPosterFile(null);
    setIsLibraryOpen(false);
  };

  const handleSaveImageToLibrary = () => {
    if (posterFile && previewUrl) {
      // Add the new image to the gallery
      const newImage: MediaItem = {
        id: `ann_img_${Date.now()}`,
        url: previewUrl,
        alt: title || 'Announcement image',
        section: 'announcements',
        uploadedAt: new Date().toISOString(),
        type: 'image',
      };

      setGalleryImages([...galleryImages, newImage]);
      saveToLocalStorage();
      
      toast({
        title: "Image saved",
        description: "Image has been added to your media library",
        duration: 3000,
      });
    }
  };

  const handleSaveAnnouncement = async () => {
    if (!validateForm()) return;

    try {
      let posterUrl = poster;

      // Convert the poster file to base64 for storage (in a real app, this would upload to a server)
      if (posterFile) {
        // For our demo, we're storing the data URL directly
        // In a production app, this would be a URL after uploading to a server
        posterUrl = previewUrl;
        
        // Save the image to the library for reuse
        handleSaveImageToLibrary();
      }

      const announcementData: Partial<Announcement> = {
        title,
        content,
        date,
        priority,
        poster: posterUrl
      };

      if (isEditing && currentAnnouncementId) {
        announcementData.id = currentAnnouncementId;
      }

      const savedAnnouncement = saveAnnouncement(announcementData, currentAdminUsername);
      
      setAnnouncements(getAnnouncements());
      saveToLocalStorage();
      
      toast({
        title: "Success",
        description: `Announcement ${isEditing ? "updated" : "created"} successfully.`,
        duration: 3000,
      });

      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving announcement:', error);
      setError('Failed to save announcement');
    }
  };

  const handleDeleteAnnouncement = (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete the announcement: "${title}"?`)) {
      try {
        const success = deleteAnnouncement(id, currentAdminUsername);
        
        if (success) {
          setAnnouncements(getAnnouncements());
          saveToLocalStorage();
          
          toast({
            title: "Success",
            description: `Announcement deleted successfully.`,
            duration: 3000,
          });
        }
      } catch (error) {
        console.error('Error deleting announcement:', error);
        toast({
          title: "Error",
          description: "Failed to delete announcement.",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Announcements Management</h2>
        <Button onClick={handleNewAnnouncement}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Announcement
        </Button>
      </div>

      {/* Announcements List */}
      <ScrollArea className="h-[600px] rounded-md border">
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {announcements.length === 0 ? (
            <div className="col-span-full text-center py-10">
              <p className="text-gray-500">No announcements yet. Create your first one!</p>
            </div>
          ) : (
            announcements.map(announcement => (
              <Card key={announcement.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{announcement.title}</CardTitle>
                      <CardDescription>{announcement.date}</CardDescription>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      announcement.priority === 'high' ? 'bg-red-100 text-red-800' :
                      announcement.priority === 'medium' ? 'bg-amber-100 text-amber-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {announcement.priority.charAt(0).toUpperCase() + announcement.priority.slice(1)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pb-2">
                  {announcement.poster && (
                    <div className="mb-3 relative rounded-md overflow-hidden h-40">
                      <img 
                        src={announcement.poster} 
                        alt={announcement.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://source.unsplash.com/photo-1500673922987-e212871fec22';
                        }}
                      />
                    </div>
                  )}
                  <p className="text-sm text-gray-600 line-clamp-3">{announcement.content}</p>
                </CardContent>
                <CardFooter className="pt-0 flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleEditAnnouncement(announcement)}
                  >
                    <Edit className="h-4 w-4 mr-1" /> Edit
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={() => handleDeleteAnnouncement(announcement.id, announcement.title)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Announcement Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Announcement' : 'New Announcement'}</DialogTitle>
            <DialogDescription>
              {isEditing 
                ? 'Make changes to this announcement' 
                : 'Create a new announcement to share with visitors'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            {error && (
              <div className="px-3 py-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="col-span-3"
                placeholder="Announcement title"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="priority" className="text-right">
                Priority
              </Label>
              <Select 
                value={priority} 
                onValueChange={(value: 'low' | 'medium' | 'high') => setPriority(value)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="content" className="text-right pt-2">
                Content
              </Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="col-span-3"
                rows={5}
                placeholder="Announcement details"
              />
            </div>
            
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="poster" className="text-right pt-2">
                Poster Image
              </Label>
              <div className="col-span-3">
                {previewUrl ? (
                  <div className="relative mb-4">
                    <img 
                      src={previewUrl} 
                      alt="Poster preview" 
                      className="w-full max-h-48 object-contain rounded-md border"
                    />
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      className="absolute top-2 right-2 h-8 w-8"
                      onClick={handleRemovePoster}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center w-full">
                      <label 
                        htmlFor="poster-upload" 
                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <ImageIcon className="w-8 h-8 mb-3 text-gray-400" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">PNG, JPG or GIF</p>
                        </div>
                        <Input 
                          id="poster-upload" 
                          type="file" 
                          className="hidden" 
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                    
                    <div className="flex justify-center">
                      <span className="text-sm text-gray-500">or</span>
                    </div>
                    
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setIsLibraryOpen(true)}
                    >
                      <Image className="mr-2 h-4 w-4" />
                      Choose from Media Library
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAnnouncement}>
              {isEditing ? 'Update Announcement' : 'Create Announcement'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Media Library Dialog */}
      <Dialog open={isLibraryOpen} onOpenChange={setIsLibraryOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Media Library</DialogTitle>
            <DialogDescription>
              Select an image from your media library
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[400px]">
            {filteredImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center text-muted-foreground">
                <ImageIcon className="h-10 w-10 mb-2" />
                <p>No images found in the Announcements section</p>
                <p className="text-sm">Upload images to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredImages.map((image) => (
                  <div 
                    key={image.id} 
                    className="group relative cursor-pointer"
                    onClick={() => handleSelectLibraryImage(image.url)}
                  >
                    <div className="aspect-square overflow-hidden rounded-md border bg-muted">
                      <img 
                        src={image.url} 
                        alt={image.alt}
                        className="h-full w-full object-cover transition-all hover:scale-105"
                      />
                    </div>
                    <div className="mt-1 text-xs truncate">{image.alt}</div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLibraryOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAnnouncements;
