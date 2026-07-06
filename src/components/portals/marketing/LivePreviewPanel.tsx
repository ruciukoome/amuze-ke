import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, ExternalLink, Monitor, Tablet, Smartphone } from 'lucide-react';

type Device = 'desktop' | 'tablet' | 'mobile';

const DEVICE_WIDTH: Record<Device, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
};

interface Props {
  /** Path on the public site to preview. Defaults to homepage. */
  path?: string;
  title?: string;
  description?: string;
}

/**
 * Embedded live preview of the public site. Auto-refreshes when CMS
 * content changes so marketers see typography/edits before saving elsewhere.
 */
const LivePreviewPanel: React.FC<Props> = ({
  path = '/',
  title = 'Live Public-Site Preview',
  description = 'See how the public site looks right now. Refreshes automatically after CMS saves.',
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [device, setDevice] = useState<Device>('desktop');
  const [nonce, setNonce] = useState(0);

  const refresh = () => setNonce(n => n + 1);

  useEffect(() => {
    const onUpdate = () => refresh();
    window.addEventListener('cms-content-updated', onUpdate);
    return () => window.removeEventListener('cms-content-updated', onUpdate);
  }, []);

  const src = `${path}${path.includes('?') ? '&' : '?'}_cms_preview=${nonce}`;
  const width = DEVICE_WIDTH[device];

  return (
    <Card>
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border p-0.5">
            <Button
              type="button"
              size="sm"
              variant={device === 'desktop' ? 'secondary' : 'ghost'}
              onClick={() => setDevice('desktop')}
              aria-label="Desktop preview"
            >
              <Monitor className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant={device === 'tablet' ? 'secondary' : 'ghost'}
              onClick={() => setDevice('tablet')}
              aria-label="Tablet preview"
            >
              <Tablet className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant={device === 'mobile' ? 'secondary' : 'ghost'}
              onClick={() => setDevice('mobile')}
              aria-label="Mobile preview"
            >
              <Smartphone className="h-4 w-4" />
            </Button>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={refresh}>
            <RefreshCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => window.open(path, '_blank', 'noopener,noreferrer')}
          >
            <ExternalLink className="h-4 w-4 mr-1" /> Open
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-auto rounded-md border bg-muted/30 p-2">
          <div
            className="mx-auto bg-background shadow-sm transition-all"
            style={{ width, maxWidth: '100%' }}
          >
            <iframe
              key={nonce}
              ref={iframeRef}
              src={src}
              title="Public site preview"
              className="w-full"
              style={{ height: '70vh', border: 0 }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Tip: save your edits in the editors below, then hit Refresh (or wait — this panel
          auto-refreshes when CMS content is updated).
        </p>
      </CardContent>
    </Card>
  );
};

export default LivePreviewPanel;
