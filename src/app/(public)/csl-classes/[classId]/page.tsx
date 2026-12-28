import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Link as LinkIcon } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ContentGallery } from '@/components/content-gallery';
import { loadPublishedContent } from '@/server/site-content';

export default async function CSLClassDetailPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = await params;
  const { cslClasses } = await loadPublishedContent();
  const cslClass = cslClasses.find(item => String(item.id) === classId);
  if (!cslClass) notFound();

  const images = cslClass.gallery?.some(image => image.url)
    ? cslClass.gallery
    : [{ url: cslClass.imageUrl, alt: cslClass.title }];
  const links = cslClass.links?.filter(link => link.href && link.href !== '#') ?? [];

  return (
    <div className="container px-4 py-12 md:px-6 md:py-20">
      <Button asChild variant="outline" className="mb-8">
        <Link href="/csl-classes"><ArrowLeft className="mr-2 size-4" /> Back to CSL Classes</Link>
      </Button>
      <div className="mb-10 text-center">
        <h1 className="break-words font-headline text-4xl font-bold text-primary sm:text-5xl">{cslClass.title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{cslClass.description}</p>
      </div>
      <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
        <article className="min-w-0 space-y-4">
          <h2 className="font-headline text-3xl font-bold text-primary">About this Class</h2>
          <p className="whitespace-pre-wrap break-words text-lg text-foreground/80">{cslClass.longDescription || cslClass.description}</p>
        </article>
        <div className="min-w-0"><ContentGallery images={images} label="Class photos" /></div>
      </div>
      {links.length > 0 && (
        <section className="mt-12 border-t pt-8" aria-labelledby="class-resources">
          <h2 id="class-resources" className="mb-4 font-headline text-2xl font-bold">Class Resources</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {links.map(link => (
              <Link key={link.id} href={link.href} target="_blank" rel="noopener noreferrer">
                <Card className="h-full transition-colors hover:border-primary/50">
                  <CardHeader className="flex-row items-center gap-3 space-y-0 p-4">
                    <LinkIcon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                    <CardTitle className="text-base">{link.title}</CardTitle>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
