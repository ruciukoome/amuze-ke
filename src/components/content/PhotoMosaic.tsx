import React, { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { normalizePagePhotos } from '@/lib/pagePhotos';
import PhotoLightbox from './PhotoLightbox';

interface PhotoMosaicProps {
  /** The saved photo list; anything unreadable shows nothing. */
  photos: unknown;
  className?: string;
}

const columnClasses = ['columns-1', 'columns-2', 'columns-2 sm:columns-3'];

/**
 * Extra page photos in an automatic mosaic: each photo keeps its own shape and
 * the columns fill themselves. Tapping a photo opens it large.
 */
const PhotoMosaic: React.FC<PhotoMosaicProps> = ({ photos, className }) => {
  const list = useMemo(() => normalizePagePhotos(photos), [photos]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (list.length === 0) return null;

  return (
    <>
      <div
        data-testid="photo-mosaic"
        className={cn(columnClasses[Math.min(list.length, 3) - 1], 'gap-4', className)}
      >
        {list.map((photo, index) => (
          <button
            key={`${photo.url}-${index}`}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`Enlarge photo ${index + 1} of ${list.length}${photo.alt ? `: ${photo.alt}` : ''}`}
            className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-muted cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <img
              src={photo.url}
              alt={photo.alt}
              loading="lazy"
              className="w-full h-auto transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>
      <PhotoLightbox photos={list} openIndex={openIndex} onClose={() => setOpenIndex(null)} />
    </>
  );
};

export default PhotoMosaic;
