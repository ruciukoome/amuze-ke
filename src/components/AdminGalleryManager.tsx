
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Trash2, Edit, Plus, Upload, ImageIcon, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface ImageItem {
  id: string;
  url: string;
  alt: string;
  section: string;
  uploadedAt: string;
}

interface AdminGalleryManagerProps {
  currentAdminUsername: string;
}

const AdminGalleryManager: React.FC<AdminGalleryManagerProps> = ({ currentAdminUsername }) => {
  const [images, setImages] = useLocalStorage<ImageItem[]>('site-images', []);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageAlt, setImageAlt] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [editDialogOpen, setEditDialogOpen] = useState<boolean>(false);
  const [currentImage, setCurrentImage] = useState<ImageItem | null>(null);
  const [newImageAlt, setNewImageAlt] = useState<string>('');

  // Filter only gallery images
  const galleryImages = images.filter(img => img.section === 'gallery');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "Missing file",
        description: "Please select an image to upload",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      const imageUrl = URL.createObjectURL(selectedFile);
      const caption = imageAlt || selectedFile.name;

      const newImage: ImageItem = {
        id: `gallery_${Date.now()}`,
        url: imageUrl,
        alt: caption,
        section: 'gallery',
        uploadedAt: new Date().toISOString(),
      };

      setImages([...images, newImage]);
      setSelectedFile(null);
      setImageAlt('');
      
      toast({
        title: "Gallery image added",
        description: "Your image has been added to the gallery",
      });

      // Log the action for audit purposes
      console.log(`Admin ${currentAdminUsername} added gallery image: ${newImage.id}`);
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
    if (window.confirm('Are you sure you want to delete this gallery image?')) {
      // Find the image to get its URL before removing
      const imageToDelete = images.find(img => img.id === id);
      
      // Filter out the deleted image
      setImages(images.filter(img => img.id !== id));
      
      // Clean up blob URL if applicable
      if (imageToDelete?.url.startsWith('blob:')) {
        URL.revokeObjectURL(imageToDelete.url);
      }
      
      toast({
        title: "Image deleted",
        description: "The image has been removed from the gallery",
      });

      // Log the action for audit purposes
      console.log(`Admin ${currentAdminUsername} deleted gallery image: ${id}`);
    }
  };

  const openEditDialog = (image: ImageItem) => {
    setCurrentImage(image);
    setNewImageAlt(image.alt);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!currentImage) return;

    const updatedImages = images.map(img => 
      img.id === currentImage.id ? {...img, alt: newImageAlt} : img
    );

    setImages(updatedImages);
    setEditDialogOpen(false);
    
    toast({
      title: "Image updated",
      description: "The caption has been updated successfully",
    });

    // Log the action for audit purposes
    console.log(`Admin ${currentAdminUsername} updated gallery image: ${currentImage.id}`);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gallery Management</CardTitle>
          <CardDescription>
            Upload and manage images for the gallery section
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gallery-upload">Select Image</Label>
                  <Input 
                    id="gallery-upload" 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="image-caption">Caption</Label>
                  <Input
                    id="image-caption"
                    placeholder="Enter a caption for this image"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={handleUpload} 
                  disabled={isUploading || !selectedFile}
                  className="w-full"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {isUploading ? "Uploading..." : "Add to Gallery"}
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
        <CardHeader>
          <CardTitle>Gallery Images</CardTitle>
          <CardDescription>
            {galleryImages.length} images in gallery
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            {galleryImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center text-muted-foreground">
                <ImageIcon className="h-10 w-10 mb-2" />
                <p>No gallery images found</p>
                <p className="text-sm">Upload images to get started</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {galleryImages.map((image) => (
                  <div key={image.id} className="group relative">
                    <div className="aspect-square overflow-hidden rounded-md border bg-muted">
                      <img 
                        src={image.url} 
                        alt={image.alt}
                        className="h-full w-full object-cover transition-all hover:scale-105"
                      />
                    </div>
                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-7 w-7 bg-white/80 hover:bg-white"
                        onClick={() => openEditDialog(image)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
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
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Gallery Image</DialogTitle>
            <DialogDescription>
              Update the caption for this gallery image
            </DialogDescription>
          </DialogHeader>
          
          {currentImage && (
            <div className="grid gap-4 py-4">
              <div className="mx-auto w-full max-w-xs aspect-square overflow-hidden rounded-md border">
                <img 
                  src={currentImage.url} 
                  alt={currentImage.alt}
                  className="h-full w-full object-cover"
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-caption" className="text-right">
                  Caption
                </Label>
                <Input
                  id="edit-caption"
                  value={newImageAlt}
                  onChange={(e) => setNewImageAlt(e.target.value)}
                  className="col-span-3"
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminGalleryManager;
