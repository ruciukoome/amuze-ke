import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import type { PagePhoto } from '@/lib/pagePhotos';

interface PhotoLightboxProps {
  photos: PagePhoto[];
  /** Index of the photo to open on, or null when closed. */
  openIndex: number | null;
  onClose: () => void;
}

/** Enlarged photo viewer: arrows, swipe, keyboard and a caption. */
const PhotoLightbox: React.FC<PhotoLightboxProps> = ({ photos, openIndex, onClose }) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(openIndex ?? 0);

  useEffect(() => {
    if (openIndex !== null) setCurrent(openIndex);
  }, [openIndex]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  const photo = photos[current];
  const many = photos.length > 1;

  return (
    <Dialog open={openIndex !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-[calc(100vw-2rem)] p-4 sm:p-6 rounded-lg">
        <DialogTitle className="sr-only">Photo viewer</DialogTitle>
        <DialogDescription className="sr-only">
          {many ? 'Use the arrows or swipe to see more photos.' : 'Enlarged photo.'}
        </DialogDescription>
        {openIndex !== null && (
          <Carousel setApi={setApi} opts={{ startIndex: openIndex, loop: many }} className="w-full mt-6">
            <CarouselContent>
              {photos.map((item, index) => (
                <CarouselItem key={`${item.url}-${index}`}>
                  <div className="flex items-center justify-center h-[70vh]">
                    <img
                      src={item.url}
                      alt={item.alt || `Photo ${index + 1}`}
                      className="max-h-full max-w-full object-contain rounded-lg"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {many && (
              <>
                <CarouselPrevious className="left-2" />
                <CarouselNext className="right-2" />
              </>
            )}
          </Carousel>
        )}
        <div className="flex items-start justify-between gap-4 text-sm text-muted-foreground">
          <p className="min-w-0 break-words">{photo?.alt}</p>
          {many && (
            <p className="shrink-0" aria-live="polite">
              {current + 1} of {photos.length}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PhotoLightbox;
