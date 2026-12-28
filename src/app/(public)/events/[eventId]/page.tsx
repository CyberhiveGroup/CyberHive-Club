import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ContentGallery } from '@/components/content-gallery';
import { loadPublishedContent } from '@/server/site-content';

export default async function EventDetailPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const { upcomingEvents, pastEvents } = await loadPublishedContent();
  const upcoming = upcomingEvents.find(event => String(event.id) === eventId);
  const event = upcoming ?? pastEvents.find(event => String(event.id) === eventId);
  if (!event) notFound();

  const eventImages = event.gallery?.some(image => image.url)
    ? event.gallery
    : [{ url: event.imageUrl, alt: event.title }];

  return (
    <div className="container px-4 py-12 md:px-6 md:py-20">
      <Button asChild variant="outline" className="mb-8">
        <Link href={upcoming ? '/events' : '/events?tab=past'}>
          <ArrowLeft className="mr-2 size-4" /> Back to Events
        </Link>
      </Button>
      <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
        <article className="min-w-0 space-y-5">
          <h1 className="break-words font-headline text-4xl font-bold text-primary sm:text-5xl">{event.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-2"><Calendar className="size-5" />{event.date}</span>
            <span className="flex items-center gap-2"><Tag className="size-5" />{event.category}</span>
          </div>
          <p className="whitespace-pre-wrap break-words text-lg text-foreground/80">{event.description}</p>
        </article>
        <div className="min-w-0"><ContentGallery images={eventImages} label="Event photos" /></div>
      </div>
    </div>
  );
}
