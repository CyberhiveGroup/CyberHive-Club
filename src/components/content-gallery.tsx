import Image from 'next/image';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { transformGoogleDriveUrl } from '@/lib/utils';
import type { ImageAsset } from '@/lib/types';

export function ContentGallery({ images, label }: { images: ImageAsset[]; label: string }) {
  const available = images.filter(image => image.url);
  if (available.length === 0) return null;

  const galleryImage = (image: ImageAsset) => (
    <Image
      src={transformGoogleDriveUrl(image.url)}
      alt={image.alt || label}
      width={720}
      height={405}
      sizes="(min-width: 1400px) 680px, (min-width: 768px) 50vw, 100vw"
      className="aspect-video w-full object-cover"
    />
  );

  if (available.length === 1) {
    return <div className="overflow-hidden rounded-xl border bg-card">{galleryImage(available[0])}</div>;
  }

  return (
    <Carousel aria-label={label} className="w-full overflow-hidden rounded-xl border bg-card" opts={{ loop: true }}>
      <CarouselContent>
        {available.map((image, i) => <CarouselItem key={`${image.url}-${i}`}>{galleryImage(image)}</CarouselItem>)}
      </CarouselContent>
      <CarouselPrevious className="left-3" />
      <CarouselNext className="right-3" />
    </Carousel>
  );
}
