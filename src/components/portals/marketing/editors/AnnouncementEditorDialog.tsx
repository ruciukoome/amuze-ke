import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { cmsService } from '@/services/cmsService';

interface Announcement {
  id?: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  posterUrl?: string;
}

interface AnnouncementEditorProps {
  isOpen: boolean;
  onClose: () => void;
  announcement?: any; // ContentItem from CMS
  onSave: () => void;
}

export const AnnouncementEditorDialog: React.FC<AnnouncementEditorProps> = ({ isOpen, onClose, announcement, onSave }) => {
  const [formData, setFormData] = useState<Announcement>({
    title: announcement?.title || '',
    content: announcement?.content || '',
    priority: announcement?.metadata?.priority || 'medium',
    posterUrl: announcement?.metadata?.posterUrl || ''
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const slug = formData.title.toLowerCase().replace(/\s+/g, '-');
      
      if (announcement?.id) {
        await cmsService.updateContent(announcement.id, {
          title: formData.title,
          slug,
          content: formData.content,
          metadata: {
            priority: formData.priority,
            posterUrl: formData.posterUrl
          }
        });
        toast({ title: 'Announcement updated successfully' });
      } else {
        await cmsService.createContent({
          title: formData.title,
          slug,
          content: formData.content,
          content_type: 'announcement',
          status: 'draft',
          metadata: {
            priority: formData.priority,
            posterUrl: formData.posterUrl
          }
        });
        toast({ title: 'Announcement created successfully' });
      }
      onSave();
      onClose();
    } catch (error) {
      toast({ title: 'Error saving announcement', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{announcement ? 'Edit Announcement' : 'Create Announcement'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={5}
              required
            />
          </div>
          <div>
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={formData.priority}
              onValueChange={(value: 'low' | 'medium' | 'high') => setFormData({ ...formData, priority: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="posterUrl">Poster Image URL (Optional)</Label>
            <Input
              id="posterUrl"
              value={formData.posterUrl}
              onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Announcement'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
