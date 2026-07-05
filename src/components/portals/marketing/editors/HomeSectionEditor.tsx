import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { cmsService, ContentItem } from '@/services/cmsService';
import { supabase } from '@/integrations/supabase/client';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import FieldLabel from './shared/FieldLabel';
import { TypographyStyle } from '@/lib/typography';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  item?: ContentItem | null;
}

/** Built-in home sections that map to existing components on the homepage. */
export const HOME_BUILTIN_SECTIONS = [
  { value: 'hero',          label: 'Hero (rotating slides)' },
  { value: 'announcements', label: 'Announcements' },
  { value: 'programs',      label: 'Programs Overview' },
  { value: 'calendar',      label: 'Yearly Calendar' },
  { value: 'testimonials',  label: 'Testimonials' },
] as const;

const SECTION_KIND_OPTIONS = [
  ...HOME_BUILTIN_SECTIONS.map(s => ({ value: s.value, label: `Built-in — ${s.label}` })),
  { value: 'custom', label: 'Custom Section (title, subtitle, image, background)' },
];

const HomeSectionEditor: React.FC<Props> = ({ isOpen, onClose, onSave, item }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    sectionKind: 'custom' as string,
    order: 10,
    visible: true,
    eyebrow: '',
    subtitle: '',
    subtitle_2: '',
    background_color: '#ffffff',
    image_url: '',
    image_alignment: 'left' as 'left' | 'right' | 'center',
  });
  const [typography, setTypography] = useState<Record<string, TypographyStyle | undefined>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (item) {
      setFormData({
        title: item.title || '',
        content: item.content || '',
        sectionKind: item.metadata?.section_kind || 'custom',
        order: item.metadata?.order ?? 10,
        visible: item.metadata?.visible !== false,
        eyebrow: item.metadata?.eyebrow || '',
        subtitle: item.metadata?.subtitle || '',
        subtitle_2: item.metadata?.subtitle_2 || '',
        background_color: item.metadata?.background_color || '#ffffff',
        image_url: item.metadata?.image_url || '',
        image_alignment: item.metadata?.image_alignment || 'left',
      });
      setTypography(item.metadata?.typography || {});
    } else {
      setFormData({
        title: '',
        content: '',
        sectionKind: 'custom',
        order: 10,
        visible: true,
        eyebrow: '',
        subtitle: '',
        subtitle_2: '',
        background_color: '#ffffff',
        image_url: '',
        image_alignment: 'left',
      });
      setTypography({});
    }
  }, [item, isOpen]);

  const isCustom = formData.sectionKind === 'custom';

  const setFieldTypography = (key: string) => (v: TypographyStyle | undefined) => {
    setTypography(prev => {
      const next = { ...prev };
      if (v) next[key] = v; else delete next[key];
      return next;
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Please select an image file', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Image must be less than 5MB', variant: 'destructive' });
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `home/${Math.random().toString(36).slice(2)}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('content-images').upload(path, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('content-images').getPublicUrl(path);
      setFormData({ ...formData, image_url: publicUrl });
      toast({ title: 'Image uploaded' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Failed to upload image', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const baseSlug = isCustom
        ? `home-custom-${(formData.title || 'section')
            .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${item?.id ? item.id.slice(0, 6) : Date.now()}`
        : `home-${formData.sectionKind}`;

      const metadata: Record<string, any> = {
        scope: 'home',
        section_kind: formData.sectionKind,
        order: formData.order,
        visible: formData.visible,
        typography,
      };
      if (isCustom) {
        metadata.eyebrow = formData.eyebrow;
        metadata.subtitle = formData.subtitle;
        metadata.subtitle_2 = formData.subtitle_2;
        metadata.background_color = formData.background_color;
        metadata.image_url = formData.image_url;
        metadata.image_alignment = formData.image_alignment;
      }

      const contentData = {
        title: formData.title || (isCustom ? 'Custom Section' : `Home: ${formData.sectionKind}`),
        slug: item?.slug || baseSlug,
        content: formData.content,
        content_type: 'about_section' as const, // reuse existing type + scope metadata
        status: 'published' as const,
        metadata,
      };

      if (item?.id) {
        await cmsService.updateContent(item.id, contentData);
        toast({ title: 'Home section updated' });
      } else {
        await cmsService.createContent(contentData);
        toast({ title: 'Home section created' });
      }
      window.dispatchEvent(new Event('cms-content-updated'));
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving home section:', error);
      toast({
        title: 'Error saving home section',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? 'Edit' : 'Create'} Home Page Section</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Section Kind</Label>
            <Select
              value={formData.sectionKind}
              onValueChange={(v) => setFormData({ ...formData, sectionKind: v })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {SECTION_KIND_OPTIONS.map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!isCustom && (
              <p className="text-xs text-muted-foreground mt-1">
                Built-in sections keep their existing content. You can override the header text/typography
                and toggle visibility to hide them from the homepage.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between rounded border p-3">
            <div>
              <Label className="mb-0">Visible on homepage</Label>
              <p className="text-xs text-muted-foreground">Toggle off to hide without deleting.</p>
            </div>
            <Switch
              checked={formData.visible}
              onCheckedChange={(v) => setFormData({ ...formData, visible: v })}
            />
          </div>

          {isCustom && (
            <div>
              <FieldLabel
                htmlFor="eyebrow"
                typography={typography.eyebrow}
                onTypographyChange={setFieldTypography('eyebrow')}
              >
                Eyebrow / Tag Label (optional)
              </FieldLabel>
              <Input
                id="eyebrow"
                value={formData.eyebrow}
                placeholder="e.g. WHY IT MATTERS"
                onChange={(e) => setFormData({ ...formData, eyebrow: e.target.value })}
              />
            </div>
          )}

          <div>
            <FieldLabel
              htmlFor="title"
              typography={typography.title}
              onTypographyChange={setFieldTypography('title')}
            >
              {isCustom ? 'Title' : 'Section Header Title (override, optional)'}
            </FieldLabel>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required={isCustom}
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="subtitle"
              typography={typography.subtitle}
              onTypographyChange={setFieldTypography('subtitle')}
            >
              Subtitle (optional)
            </FieldLabel>
            <Input
              id="subtitle"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
            />
          </div>

          {isCustom && (
            <div>
              <FieldLabel
                htmlFor="subtitle_2"
                typography={typography.subtitle_2}
                onTypographyChange={setFieldTypography('subtitle_2')}
              >
                Subtitle 2 (optional)
              </FieldLabel>
              <Input
                id="subtitle_2"
                value={formData.subtitle_2}
                onChange={(e) => setFormData({ ...formData, subtitle_2: e.target.value })}
              />
            </div>
          )}

          <div>
            <FieldLabel
              htmlFor="content"
              typography={typography.body}
              onTypographyChange={setFieldTypography('body')}
            >
              Body Content {isCustom ? '' : '(optional)'}
            </FieldLabel>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={6}
              required={false}
            />
          </div>

          {isCustom && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="background_color">Background Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="background_color"
                      type="color"
                      value={formData.background_color}
                      onChange={(e) => setFormData({ ...formData, background_color: e.target.value })}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={formData.background_color}
                      onChange={(e) => setFormData({ ...formData, background_color: e.target.value })}
                      placeholder="#ffffff"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="image_alignment">Image Alignment</Label>
                  <Select
                    value={formData.image_alignment}
                    onValueChange={(v: 'left' | 'right' | 'center') =>
                      setFormData({ ...formData, image_alignment: v })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                      <SelectItem value="center">Center (below text)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Section Image (optional)</Label>
                <div className="flex items-center gap-3 mt-2">
                  {formData.image_url ? (
                    <div className="relative">
                      <img src={formData.image_url} alt="preview" className="w-24 h-24 object-cover rounded border" />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, image_url: '' })}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                        aria-label="Remove image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="w-24 h-24 border-2 border-dashed rounded flex items-center justify-center text-muted-foreground">
                      <ImageIcon size={24} />
                    </div>
                  )}
                  <div className="flex flex-col gap-2">
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    <Button
                      type="button" variant="outline" size="sm"
                      onClick={() => fileRef.current?.click()} disabled={uploading}
                    >
                      <Upload size={14} className="mr-1" />
                      {uploading ? 'Uploading...' : 'Upload Image'}
                    </Button>
                    <Input
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      placeholder="Or paste an image URL"
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <div>
            <Label htmlFor="order">Display Order</Label>
            <Input
              id="order"
              type="number"
              value={formData.order}
              onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })}
              min="1"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Built-in section defaults: Hero 1, Announcements 2, Programs 3, Calendar 4, Testimonials 5.
              Custom sections use any number; lower renders first.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default HomeSectionEditor;
