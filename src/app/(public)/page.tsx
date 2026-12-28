import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Mail, Shield, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { EventCard } from '@/components/event-card';
import { HexagonLink } from '@/components/hexagon-link';
import { HoneycombBackground } from '@/components/honeycomb-background';
import { transformGoogleDriveUrl } from '@/lib/utils';
import { loadPublishedContent } from '@/server/site-content';

const navItems = [
  { href: '/about', icon: <Users />, title: 'About Us' },
  { href: '/events', icon: <Calendar />, title: 'Events' },
  { href: '/csl-classes', icon: <BookOpen />, title: 'CSL Classes' },
  { href: '/resources', icon: <Shield />, title: 'Resources' },
  { href: '/contact', icon: <Mail />, title: 'Contact' },
  { href: '/contact', icon: <UserPlus />, title: 'Join' },
];

export default async function Home() {
  const { home, images, upcomingEvents } = await loadPublishedContent();
  const eventsToShow = upcomingEvents.slice(0, 3);
  const sections = [
    {
      title: home.aboutTitle,
      description: home.aboutParagraph,
      image: images.aboutSection,
      href: '/about',
      linkLabel: 'About CyberHive',
    },
    {
      title: home.cslTitle,
      description: home.cslParagraph,
      image: images.cslSection,
      href: '/csl-classes',
      linkLabel: 'Explore CSL Classes',
    },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden border-b bg-card/25">
        <HoneycombBackground />
        <div className="container relative px-4 py-20 text-center sm:py-28 md:px-6 lg:py-36">
          <h1 className="font-headline text-4xl font-extrabold uppercase tracking-tight text-primary sm:text-6xl lg:text-7xl">
            {home.heroTitle}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-foreground/80 md:text-xl">
            {home.heroSubtitle}
          </p>
          <Button asChild size="lg" className="mt-7 font-bold">
            <Link href="/csl-classes">Explore CSL Classes <ArrowRight className="ml-2 size-4" /></Link>
          </Button>
        </div>
      </section>

      <section className="bg-dot-pattern py-12 md:py-20">
        <div className="container px-4 md:px-6">
          <div className="mx-auto mb-8 max-w-3xl text-center">
            <h2 id="explore-cyberhive" className="font-headline text-3xl font-bold uppercase tracking-tight md:text-4xl">
              {home.centralTitle}
            </h2>
            <p className="mt-3 text-muted-foreground">{home.centralSubtitle}</p>
          </div>
          <nav aria-labelledby="explore-cyberhive" className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {navItems.map(item => <HexagonLink key={item.title} {...item} />)}
          </nav>
        </div>
      </section>

      <section className="border-y bg-card/40 py-12 md:py-20">
        <div className="container px-4 md:px-6">
          <div className="mx-auto mb-8 max-w-3xl text-center">
            <h2 className="font-headline text-3xl font-bold uppercase tracking-tight md:text-4xl">
              {home.eventsTitle}
            </h2>
            <p className="mt-3 text-muted-foreground">{home.eventsSubtitle}</p>
          </div>
          {eventsToShow.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {eventsToShow.map(event => <EventCard key={event.id} event={event} />)}
            </div>
          ) : (
            <p className="text-center text-muted-foreground">No upcoming events right now. Explore the past events in the archive.</p>
          )}
          <div className="mt-8 text-center">
            <Button asChild size="lg" variant="outline">
              <Link href={eventsToShow.length > 0 ? '/events' : '/events?tab=past'}>
                {eventsToShow.length > 0 ? 'View All Events' : 'Browse Past Events'} <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container px-4 py-12 md:px-6 md:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {sections.map(section => (
            <Card key={section.href} className="flex h-full flex-col overflow-hidden">
              {section.image.url && (
                <CardHeader className="p-0">
                  <Image
                    src={transformGoogleDriveUrl(section.image.url)}
                    alt={section.image.alt ?? ''}
                    width={600}
                    height={338}
                    sizes="(min-width: 1400px) 670px, (min-width: 768px) 50vw, 100vw"
                    className="aspect-video w-full object-cover"
                  />
                </CardHeader>
              )}
              <CardContent className="flex-1 space-y-3 pt-6">
                <h2 className="font-headline text-2xl font-bold uppercase tracking-tight text-primary md:text-3xl">
                  {section.title}
                </h2>
                <p className="text-muted-foreground">{section.description}</p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline">
                  <Link href={section.href}>{section.linkLabel} <ArrowRight className="ml-2 size-4" /></Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
