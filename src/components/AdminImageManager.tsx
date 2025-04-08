
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { Upload, Image as ImageIcon, Trash2 } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface ImageItem {
  id: string;
  url: string;
  alt: string;
  section: string;
  uploadedAt: string;
}

interface AdminImageManagerProps {
  currentAdminUsername: string;
}

const initialSections = [
  { id: 'hero', name: 'Hero Section' },
  { id: 'about', name: 'About Us' },
  { id: 'team', name: 'Team Members' },
  { id: 'programs', name: 'Programs' },
  { id: 'gallery', name: 'Gallery' },
  { id: 'announcements', name: 'Announcements' },
];

const AdminImageManager: React.FC<AdminImageManagerProps> = ({ currentAdminUsername }) => {
  const [images, setImages] = useLocalStorage<ImageItem[]>('site-images', []);
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageAlt, setImageAlt] = useState<string>('');
  const [imageSection, setImageSection] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const filteredImages = selectedSection === 'all' 
    ? images 
    : images.filter(img => img.section === selectedSection);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !imageSection) {
      toast({
        title: "Missing information",
        description: "Please select a file and section",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // In a real app, we would upload to a server or storage service
      // For now, we'll create a local URL for the image
      const imageUrl = URL.createObjectURL(selectedFile);

      const newImage: ImageItem = {
        id: `img_${Date.now()}`,
        url: imageUrl,
        alt: imageAlt || selectedFile.name,
        section: imageSection,
        uploadedAt: new Date().toISOString(),
      };

      setImages([...images, newImage]);
      setSelectedFile(null);
      setImageAlt('');
      setImageSection('');
      
      toast({
        title: "Image added",
        description: "Your image has been added to the library",
      });

      // Log the action for audit purposes
      console.log(`Admin ${currentAdminUsername} uploaded image: ${newImage.id}`);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "There was an error uploading your image",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this image?')) {
      // Find the image to get its URL before removing
      const imageToDelete = images.find(img => img.id === id);
      
      // Filter out the deleted image
      setImages(images.filter(img => img.id !== id));
      
      // If using real URLs from blob storage, we'd need to clean up the URL
      if (imageToDelete?.url.startsWith('blob:')) {
        URL.revokeObjectURL(imageToDelete.url);
      }
      
      toast({
        title: "Image deleted",
        description: "The image has been removed from the library",
      });

      // Log the action for audit purposes
      console.log(`Admin ${currentAdminUsername} deleted image: ${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Image Management</CardTitle>
          <CardDescription>
            Upload and manage images used across the website
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="file-upload">Select Image</Label>
                  <Input 
                    id="file-upload" 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="image-alt">Alt Text</Label>
                  <Input
                    id="image-alt"
                    placeholder="Describe the image"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="image-section">Section</Label>
                  <select
                    id="image-section"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={imageSection}
                    onChange={(e) => setImageSection(e.target.value)}
                  >
                    <option value="">Select a section</option>
                    {initialSections.map((section) => (
                      <option key={section.id} value={section.id}>{section.name}</option>
                    ))}
                  </select>
                </div>
                <Button 
                  onClick={handleUpload} 
                  disabled={isUploading || !selectedFile}
                  className="w-full"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {isUploading ? "Uploading..." : "Upload Image"}
                </Button>
              </div>
              
              <div className="border rounded-md p-4">
                {selectedFile ? (
                  <div className="aspect-square flex items-center justify-center overflow-hidden rounded-md bg-muted">
                    <img 
                      src={URL.createObjectURL(selectedFile)} 
                      alt="Preview" 
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-square flex flex-col items-center justify-center rounded-md border border-dashed text-muted-foreground">
                    <ImageIcon className="h-10 w-10 mb-2" />
                    <span className="text-sm">Image preview will appear here</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="space-y-0 pb-2">
          <div className="flex items-center justify-between">
            <CardTitle>Image Library</CardTitle>
            <select
              className="w-40 rounded-md border border-input bg-background px-3 py-1 text-sm"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
            >
              <option value="all">All Sections</option>
              {initialSections.map((section) => (
                <option key={section.id} value={section.id}>{section.name}</option>
              ))}
            </select>
          </div>
          <CardDescription>
            {filteredImages.length} images in library
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            {filteredImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center text-muted-foreground">
                <ImageIcon className="h-10 w-10 mb-2" />
                <p>No images found in this section</p>
                <p className="text-sm">Upload images to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredImages.map((image) => (
                  <div key={image.id} className="group relative">
                    <div className="aspect-square overflow-hidden rounded-md border bg-muted">
                      <img 
                        src={image.url} 
                        alt={image.alt}
                        className="h-full w-full object-cover transition-all hover:scale-105"
                      />
                    </div>
                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleDelete(image.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="mt-1 text-xs truncate">{image.alt}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {initialSections.find(s => s.id === image.section)?.name || image.section}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminImageManager;
