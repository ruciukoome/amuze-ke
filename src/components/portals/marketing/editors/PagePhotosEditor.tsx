import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { ArrowDown, ArrowUp, FolderOpen, Loader2, Trash2, Upload } from 'lucide-react';
import MediaLibrary from '../MediaLibrary';
import { MAX_PAGE_PHOTOS, PagePhoto, addPagePhotos, movePagePhoto } from '@/lib/pagePhotos';

interface PagePhotosEditorProps {
  photos: PagePhoto[] | undefined;
  onChange: (photos: PagePhoto[]) => void;
}

const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

/** "More Photos" list for a registration page: upload, pick from the library, describe, reorder, remove. */
export const PagePhotosEditor: React.FC<PagePhotosEditorProps> = ({ photos, onChange }) => {
  const list = photos || [];
  const [isUploading, setIsUploading] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const full = list.length >= MAX_PAGE_PHOTOS;

  const add = (urls: string[]) => {
    const next = addPagePhotos(list, urls);
    if (next.length < list.length + urls.length) {
      toast.info(full || next.length >= MAX_PAGE_PHOTOS
        ? `A page holds up to ${MAX_PAGE_PHOTOS} extra photos.`
        : 'That photo is already in the list.');
    }
    if (next.length !== list.length) onChange(next);
  };

  const handleFiles = async (files: File[]) => {
    const room = MAX_PAGE_PHOTOS - list.length;
    if (files.length > room) toast.info(`Only ${room} more photo${room === 1 ? '' : 's'} can be added to this page.`);
    setIsUploading(true);
    const uploaded: string[] = [];
    try {
      for (const file of files.slice(0, room)) {
        const name = file.name.toLowerCase();
        if (name.endsWith('.heic') || name.endsWith('.heif')) {
          toast.error(`${file.name}: HEIC format not supported. Please convert to JPG or PNG first.`);
          continue;
        }
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name} is not an image file`);
          continue;
        }
        if (file.size > MAX_IMAGE_BYTES) {
          toast.error(`${file.name} is too large. Maximum size is 25MB`);
          continue;
        }
        const ext = file.name.split('.').pop();
        const path = `images/${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
        const { error } = await supabase.storage.from('page-media').upload(path, file);
        if (error) {
          console.error('Upload error:', error);
          toast.error(`Failed to upload ${file.name}`);
          continue;
        }
        uploaded.push(supabase.storage.from('page-media').getPublicUrl(path).data.publicUrl);
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
    if (uploaded.length) {
      add(uploaded);
      toast.success(`${uploaded.length} photo${uploaded.length === 1 ? '' : 's'} added. Save to publish.`);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-base font-medium block">More Photos</Label>
        <p className="text-sm text-muted-foreground">
          Shown under the main picture in an automatic layout. Visitors can tap a photo to see it larger.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={isUploading || full} onClick={() => fileInputRef.current?.click()}>
          {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
          Upload photos
        </Button>
        <Button type="button" variant="outline" disabled={full} onClick={() => setShowLibrary(true)}>
          <FolderOpen className="w-4 h-4 mr-2" />
          Choose from library
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          className="hidden"
          aria-label="Upload extra photos"
          onChange={(event) => {
            const files = Array.from(event.target.files || []);
            if (files.length) void handleFiles(files);
          }}
        />
      </div>

      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">No extra photos yet.</p>
      ) : (
        <ul className="space-y-3">
          {list.map((photo, index) => (
            <li key={`${photo.url}-${index}`} className="flex items-center gap-3 border rounded-lg p-2 bg-muted/30">
              <img src={photo.url} alt="" className="w-16 h-16 object-cover rounded-md shrink-0" />
              <div className="flex-1 min-w-0">
                <Label htmlFor={`page-photo-alt-${index}`} className="text-xs">Photo {index + 1} description</Label>
                <Input
                  id={`page-photo-alt-${index}`}
                  value={photo.alt}
                  placeholder="What the photo shows"
                  onChange={(event) => onChange(list.map((row, i) => (i === index ? { ...row, alt: event.target.value } : row)))}
                />
              </div>
              <div className="flex shrink-0">
                <Button type="button" variant="ghost" size="icon" disabled={index === 0} aria-label={`Move photo ${index + 1} up`} onClick={() => onChange(movePagePhoto(list, index, -1))}>
                  <ArrowUp className="w-4 h-4" />
                </Button>
                <Button type="button" variant="ghost" size="icon" disabled={index === list.length - 1} aria-label={`Move photo ${index + 1} down`} onClick={() => onChange(movePagePhoto(list, index, 1))}>
                  <ArrowDown className="w-4 h-4" />
                </Button>
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove photo ${index + 1}`} onClick={() => onChange(list.filter((_, i) => i !== index))}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showLibrary && (
        <MediaLibrary
          isOpen={showLibrary}
          onClose={() => setShowLibrary(false)}
          filterType="image"
          onSelect={(url) => {
            add([url]);
            setShowLibrary(false);
          }}
        />
      )}
    </div>
  );
};

export default PagePhotosEditor;
