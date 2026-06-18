import React, { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Image as ImageIcon, Layout, AlignLeft, AlignCenter, AlignRight, Maximize2, Loader2, FolderOpen, Type } from 'lucide-react';
import MediaLibrary from '../MediaLibrary';

// Allow inline styles on images / divs so resize + overlay banners survive.
const Image = Quill.import('formats/image') as any;
if (Image && !Image.__lov_patched) {
  Image.className = 'blog-img';
  const ATTRS = ['alt', 'height', 'width', 'class', 'style', 'src', 'title'];
  Image.sanitize = (url: string) => url;
  (Image as any).formats = function (domNode: HTMLElement) {
    return ATTRS.reduce((formats: any, attr) => {
      if (domNode.hasAttribute(attr)) formats[attr] = domNode.getAttribute(attr);
      return formats;
    }, {});
  };
  Image.prototype.format = function (name: string, value: any) {
    if (ATTRS.includes(name)) {
      if (value) (this.domNode as HTMLElement).setAttribute(name, value);
      else (this.domNode as HTMLElement).removeAttribute(name);
    } else {
      // @ts-ignore
      Quill.import('blots/block/embed').prototype.format.call(this, name, value);
    }
  };
  Image.__lov_patched = true;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
}

const uploadToStorage = async (file: File): Promise<string> => {
  const ext = file.name.split('.').pop();
  const path = `blog-inline/${Math.random().toString(36).slice(2)}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('page-media').upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from('page-media').getPublicUrl(path);
  return data.publicUrl;
};

const CreativeBlogEditor: React.FC<Props> = ({ value, onChange, placeholder = 'Write your story…', height = 480 }) => {
  const quillRef = useRef<ReactQuill>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [library, setLibrary] = useState<null | 'inline' | 'banner'>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedImg, setSelectedImg] = useState<HTMLImageElement | null>(null);

  // Banner dialog state
  const [bannerOpen, setBannerOpen] = useState(false);
  const [bannerEditing, setBannerEditing] = useState<HTMLElement | null>(null);
  const [bannerImg, setBannerImg] = useState('');
  const [bannerHeading, setBannerHeading] = useState('');
  const [bannerSub, setBannerSub] = useState('');
  const [bannerAlign, setBannerAlign] = useState<'left' | 'center' | 'right'>('center');
  const [bannerOverlay, setBannerOverlay] = useState(40);
  const [bannerColor, setBannerColor] = useState('#ffffff');
  const [bannerHeight, setBannerHeight] = useState(360);

  const insertImageAtCursor = useCallback((url: string) => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;
    const range = editor.getSelection(true) || { index: editor.getLength(), length: 0 };
    editor.insertEmbed(range.index, 'image', url, 'user');
    editor.formatLine(range.index, 1, 'align', 'center');
    editor.setSelection(range.index + 1, 0);
  }, []);

  const handleFilePick = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      toast.error('Image must be under 25MB');
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToStorage(file);
      insertImageAtCursor(url);
      toast.success('Image inserted');
    } catch (e) {
      console.error(e);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  }, [insertImageAtCursor]);

  const triggerUpload = () => fileInputRef.current?.click();

  const openBannerNew = () => {
    setBannerEditing(null);
    setBannerImg('');
    setBannerHeading('Your bold headline');
    setBannerSub('A short supporting line that sits on top of the picture.');
    setBannerAlign('center');
    setBannerOverlay(40);
    setBannerColor('#ffffff');
    setBannerHeight(360);
    setBannerOpen(true);
  };

  const buildBannerHtml = () => {
    const overlayRgba = `rgba(0,0,0,${(bannerOverlay / 100).toFixed(2)})`;
    const justify = bannerAlign === 'left' ? 'flex-start' : bannerAlign === 'right' ? 'flex-end' : 'center';
    const textAlign = bannerAlign;
    const bg = bannerImg
      ? `background-image:url('${bannerImg.replace(/'/g, "\\'")}'); background-size:cover; background-position:center;`
      : 'background:linear-gradient(135deg,#1f4d2b,#3b7a4c);';
    return (
      `<div class="blog-banner" data-banner="1" style="position:relative; ${bg} min-height:${bannerHeight}px; border-radius:14px; overflow:hidden; margin:1.5rem 0; display:flex; align-items:center; justify-content:${justify};">` +
        `<div style="position:absolute; inset:0; background:${overlayRgba};"></div>` +
        `<div style="position:relative; padding:2.25rem 2rem; max-width:720px; color:${bannerColor}; text-align:${textAlign};">` +
          `<h2 style="color:${bannerColor}; margin:0 0 .5rem; font-size:2rem; line-height:1.15;">${bannerHeading || ''}</h2>` +
          (bannerSub ? `<p style="color:${bannerColor}; margin:0; font-size:1.05rem; opacity:.95;">${bannerSub}</p>` : '') +
        `</div>` +
      `</div><p><br></p>`
    );
  };

  const saveBanner = () => {
    const html = buildBannerHtml();
    const editor = quillRef.current?.getEditor();
    if (!editor) return;
    if (bannerEditing && bannerEditing.parentElement) {
      // Replace existing banner block
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      const newNode = tmp.firstElementChild as HTMLElement | null;
      if (newNode) bannerEditing.parentElement.replaceChild(newNode, bannerEditing);
      onChange(editor.root.innerHTML);
    } else {
      const range = editor.getSelection(true) || { index: editor.getLength(), length: 0 };
      editor.clipboard.dangerouslyPasteHTML(range.index, html, 'user');
    }
    setBannerOpen(false);
  };

  const editExistingBanner = (el: HTMLElement) => {
    setBannerEditing(el);
    const bgMatch = el.getAttribute('style')?.match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/);
    setBannerImg(bgMatch?.[1] || '');
    const h2 = el.querySelector('h2');
    const p = el.querySelector('p');
    setBannerHeading(h2?.textContent || '');
    setBannerSub(p?.textContent || '');
    const inner = el.querySelector('div:last-child') as HTMLElement | null;
    const ta = inner?.style.textAlign as 'left' | 'center' | 'right' | undefined;
    setBannerAlign(ta || 'center');
    const overlayDiv = el.querySelector('div') as HTMLElement | null;
    const rgba = overlayDiv?.style.background?.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)/);
    setBannerOverlay(rgba ? Math.round(parseFloat(rgba[1]) * 100) : 40);
    setBannerColor((h2?.style.color as string) || '#ffffff');
    const mh = parseInt(el.style.minHeight || '360', 10);
    setBannerHeight(isNaN(mh) ? 360 : mh);
    setBannerOpen(true);
  };

  // Track selected image + double-click on banners to edit
  useEffect(() => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;
    const root = editor.root;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const banner = target.closest('.blog-banner') as HTMLElement | null;
      if (banner && (e as MouseEvent).detail >= 2) {
        e.preventDefault();
        editExistingBanner(banner);
        return;
      }
      if (target.tagName === 'IMG' && !banner) {
        setSelectedImg(target as HTMLImageElement);
      } else {
        setSelectedImg(null);
      }
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, []);

  const applyImageStyle = (style: Partial<{ width: string; float: string; display: string; margin: string }>) => {
    if (!selectedImg) return;
    const editor = quillRef.current?.getEditor();
    Object.entries(style).forEach(([k, v]) => {
      // @ts-ignore
      selectedImg.style[k] = v as string;
    });
    if (editor) onChange(editor.root.innerHTML);
  };

  const setImageWidth = (pct: number) => applyImageStyle({ width: `${pct}%`, display: 'block', margin: '1rem auto', float: '' });
  const alignImage = (side: 'left' | 'center' | 'right') => {
    if (side === 'left') applyImageStyle({ float: 'left', margin: '0.5rem 1.5rem 0.5rem 0', display: 'inline' });
    else if (side === 'right') applyImageStyle({ float: 'right', margin: '0.5rem 0 0.5rem 1.5rem', display: 'inline' });
    else applyImageStyle({ float: '', margin: '1rem auto', display: 'block' });
  };
  const addCaptionToImage = () => {
    if (!selectedImg) return;
    const editor = quillRef.current?.getEditor();
    const caption = window.prompt('Caption text');
    if (caption == null) return;
    const fig = document.createElement('figure');
    fig.style.cssText = 'margin:1rem 0; text-align:center;';
    const parent = selectedImg.parentElement!;
    parent.insertBefore(fig, selectedImg);
    fig.appendChild(selectedImg);
    const fc = document.createElement('figcaption');
    fc.textContent = caption;
    fc.style.cssText = 'font-size:.875rem; color:#666; margin-top:.5rem; font-style:italic;';
    fig.appendChild(fc);
    if (editor) onChange(editor.root.innerHTML);
  };

  const imageHandler = useCallback(() => triggerUpload(), []);

  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ header: [1, 2, 3, 4, false] }, { font: [] }],
        [{ size: ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ color: [] }, { background: [] }],
        [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
        [{ align: [] }],
        ['blockquote', 'code-block', 'link', 'image', 'video'],
        ['clean'],
      ],
      handlers: { image: imageHandler },
    },
    clipboard: { matchVisual: false },
  }), [imageHandler]);

  const formats = [
    'header', 'font', 'size', 'bold', 'italic', 'underline', 'strike',
    'color', 'background', 'list', 'bullet', 'indent', 'align',
    'blockquote', 'code-block', 'link', 'image', 'video',
    'width', 'height', 'style', 'class', 'alt',
  ];

  return (
    <div className="creative-blog-editor space-y-2">
      <div className="flex flex-wrap items-center gap-2 p-2 border rounded-md bg-muted/40">
        <Button type="button" size="sm" variant="outline" onClick={triggerUpload} disabled={uploading}>
          {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ImageIcon className="w-4 h-4 mr-2" />}
          Upload image
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setLibrary('inline')}>
          <FolderOpen className="w-4 h-4 mr-2" /> From library
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={openBannerNew}>
          <Layout className="w-4 h-4 mr-2" /> Image + text banner
        </Button>

        <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
          {selectedImg ? (
            <>
              <span className="mr-1">Selected image:</span>
              <Button type="button" size="sm" variant="ghost" onClick={() => alignImage('left')} title="Wrap left"><AlignLeft className="w-4 h-4" /></Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => alignImage('center')} title="Center"><AlignCenter className="w-4 h-4" /></Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => alignImage('right')} title="Wrap right"><AlignRight className="w-4 h-4" /></Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setImageWidth(33)} title="Small">S</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setImageWidth(66)} title="Medium">M</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setImageWidth(100)} title="Full"><Maximize2 className="w-4 h-4" /></Button>
              <Button type="button" size="sm" variant="ghost" onClick={addCaptionToImage} title="Add caption"><Type className="w-4 h-4" /></Button>
            </>
          ) : (
            <span className="hidden md:inline">Tip: click any image in the editor to resize, align, or add a caption. Double-click a banner to edit.</span>
          )}
        </div>
      </div>

      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        style={{ minHeight: `${height}px` }}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={e => {
          const f = e.target.files?.[0];
          if (f) handleFilePick(f);
          e.target.value = '';
        }}
      />

      <MediaLibrary
        isOpen={library !== null}
        onClose={() => setLibrary(null)}
        onSelect={(url) => {
          if (library === 'banner') {
            setBannerImg(url);
          } else {
            insertImageAtCursor(url);
            toast.success('Image inserted');
          }
          setLibrary(null);
        }}
        filterType="image"
      />

      <Dialog open={bannerOpen} onOpenChange={setBannerOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{bannerEditing ? 'Edit banner' : 'Image with text overlay'}</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Background image URL</Label>
                <div className="flex gap-2">
                  <Input value={bannerImg} onChange={e => setBannerImg(e.target.value)} placeholder="Paste image URL" />
                  <Button type="button" variant="outline" onClick={() => setLibrary('banner')}>
                    <FolderOpen className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploading}
                    onClick={async () => {
                      const inp = document.createElement('input');
                      inp.type = 'file'; inp.accept = 'image/*';
                      inp.onchange = async () => {
                        const f = inp.files?.[0]; if (!f) return;
                        setUploading(true);
                        try { setBannerImg(await uploadToStorage(f)); toast.success('Uploaded'); }
                        catch { toast.error('Upload failed'); }
                        finally { setUploading(false); }
                      };
                      inp.click();
                    }}
                  >
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <Label>Heading</Label>
                <Input value={bannerHeading} onChange={e => setBannerHeading(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Subtext</Label>
                <Textarea rows={2} value={bannerSub} onChange={e => setBannerSub(e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label>Text align</Label>
                  <Select value={bannerAlign} onValueChange={(v: any) => setBannerAlign(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Text color</Label>
                  <Input type="color" value={bannerColor} onChange={e => setBannerColor(e.target.value)} />
                </div>
              </div>

              <div className="space-y-1">
                <Label>Dark overlay: {bannerOverlay}%</Label>
                <Slider value={[bannerOverlay]} min={0} max={80} step={5} onValueChange={v => setBannerOverlay(v[0])} />
              </div>
              <div className="space-y-1">
                <Label>Height: {bannerHeight}px</Label>
                <Slider value={[bannerHeight]} min={200} max={640} step={20} onValueChange={v => setBannerHeight(v[0])} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Preview</Label>
              <div
                className="border rounded-md overflow-hidden"
                dangerouslySetInnerHTML={{ __html: buildBannerHtml() }}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setBannerOpen(false)}>Cancel</Button>
            <Button onClick={saveBanner}>{bannerEditing ? 'Update banner' : 'Insert banner'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreativeBlogEditor;
