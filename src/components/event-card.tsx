import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { Event } from '@/lib/types';
import { transformGoogleDriveUrl } from '@/lib/utils';

export function EventCard({ event }: { event: Event }) {
  return (
    <Card className="flex h-full flex-col overflow-hidden transition-colors hover:border-primary/40">
      {event.imageUrl && (
        <Image
          src={transformGoogleDriveUrl(event.imageUrl)}
          alt={event.title}
          width={600}
          height={400}
          sizes="(min-width: 1400px) 440px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="h-48 w-full object-cover"
        />
      )}
      <CardHeader className="min-w-0">
        <div className="flex flex-wrap items-start gap-2">
          <CardTitle className="font-headline text-xl">{event.title}</CardTitle>
          <Badge variant="secondary">{event.category}</Badge>
        </div>
        <CardDescription>{event.date}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="line-clamp-3 text-sm text-muted-foreground">{event.description}</p>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full font-bold">
          <Link href={`/events/${event.id}`}>
            View Details <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
