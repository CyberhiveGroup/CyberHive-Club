import { ContentGallery } from '@/components/content-gallery';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { loadPublishedContent } from '@/server/site-content';

export default async function AboutPage() {
  const { about, images, teams } = await loadPublishedContent();

  return (
    <div className="container px-4 py-12 md:px-6 md:py-20">
      <section className="text-center">
        <h1 className="font-headline text-4xl font-bold uppercase tracking-tight text-primary sm:text-5xl md:text-6xl">
          {about.title}
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-lg text-foreground/80 md:text-xl">{about.subtitle}</p>
      </section>

      <section className="mt-12 grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
        <div className="min-w-0 space-y-4">
          <h2 className="font-headline text-3xl font-bold uppercase text-primary">{about.missionTitle}</h2>
          <p className="text-muted-foreground">{about.missionParagraph}</p>
        </div>
        <div className="min-w-0"><ContentGallery images={images.aboutCarousel} label="Photos from CyberHive" /></div>
      </section>

      <section id="team" className="mt-16 scroll-mt-24">
        <div className="text-center">
          <h2 className="font-headline text-3xl font-bold uppercase tracking-tight text-primary sm:text-4xl">
            {about.teamTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-lg text-muted-foreground">{about.teamSubtitle}</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {teams.map(team => (
            <Link key={team.id} href={`/team/${team.id}`} className="group rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
              <Card className="h-full transition-colors group-hover:border-primary/50">
                <CardHeader>
                  <CardTitle className="flex items-start justify-between gap-3 font-headline text-xl">
                    {team.name}<ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  </CardTitle>
                  <CardDescription>{team.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
