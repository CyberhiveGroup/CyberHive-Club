import { Suspense } from 'react';
import { loadPublishedContent } from '@/server/site-content';
import { EventsBrowser } from './events-browser';

export default async function EventsPage() {
  const { upcomingEvents, pastEvents } = await loadPublishedContent();
  return (
    <Suspense fallback={<p className="container py-12 text-center">Loading events?</p>}>
      <EventsBrowser upcomingEvents={upcomingEvents} pastEvents={pastEvents} />
    </Suspense>
  );
}
