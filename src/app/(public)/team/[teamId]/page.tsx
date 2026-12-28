import { loadPublishedContent } from '@/server/site-content';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Linkedin, Github, ArrowLeft, Instagram, Phone } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { transformGoogleDriveUrl } from '@/lib/utils';
import Link from 'next/link';

export default async function TeamDetailPage({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  const { teams } = await loadPublishedContent();
  const team = teams.find(t => String(t.id) === teamId);

  if (!team) {
    return notFound();
  }

  return (
    <div className="container mx-auto px-4 py-12 md:px-6 md:py-20">
        <div className="text-center mb-12">
            <h1 className="text-4xl font-headline font-bold uppercase tracking-wider text-primary sm:text-5xl">{team.name}</h1>
            <p className="text-lg text-muted-foreground mt-2">{team.description}</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
            {team.members.length > 0 ? (
                team.members.map((member) => {
                    const useBrandMark = !member.imageUrl || member.imageUrl === '/logo.png' ||
                        member.imageUrl.startsWith('https://picsum.photos/seed/new-member/');
                    const transformedUrl = useBrandMark ? '/cyberhive-mark.webp' : transformGoogleDriveUrl(member.imageUrl);
                    return (
                        <Card 
                            key={member.id}
                            className="overflow-hidden shadow-lg transition-all duration-300 hover:shadow-primary/20 hover:border-primary/30"
                        >
                            <div className="p-6 flex flex-col md:flex-row items-center justify-start gap-8">
                                <div className="relative h-40 w-40 flex-shrink-0">
                                  <Image 
                                      key={transformedUrl}
                                      src={transformedUrl} 
                                      alt={useBrandMark ? '' : member.name}
                                      fill
                                      sizes="160px"
                                      className={`rounded-full border-4 border-secondary bg-muted ${useBrandMark ? 'object-contain p-4' : 'object-cover'}`}
                                  />
                                </div>
                                <div className="flex-1 space-y-3 text-center md:text-left">
                                    <div className="mb-2 -mt-2">
                                        <div className="group">
                                            <h2 className="text-2xl font-headline font-bold text-primary -mb-1">{member.name}</h2>
                                            <p className="font-semibold text-foreground/80">{member.role}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-muted-foreground pt-2 max-w-prose mx-auto md:mx-0 line-clamp-3">{member.bio}</p>
                                    <div className="flex justify-center md:justify-start items-center gap-4 pt-2">
                                        {member.contact.email && <a href={`mailto:${member.contact.email}`} aria-label={`Email ${member.name}`} className="text-muted-foreground hover:text-primary"><Mail className="size-6" /></a>}
                                        {member.contact.phone && <a href={`tel:${member.contact.phone}`} aria-label={`Call ${member.name}`} className="text-muted-foreground hover:text-primary"><Phone className="size-6" /></a>}
                                        {member.contact.linkedin && <a href={member.contact.linkedin} aria-label={`${member.name} on LinkedIn`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Linkedin className="size-6" /></a>}
                                        {member.contact.github && <a href={member.contact.github} aria-label={`${member.name} on GitHub`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Github className="size-6" /></a>}
                                        {member.contact.instagram && <a href={member.contact.instagram} aria-label={`${member.name} on Instagram`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Instagram className="size-6" /></a>}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )
                })
            ) : (
                <Card className="text-center py-12">
                    <CardContent>
                        <p className="text-muted-foreground">This team doesn't have any members yet.</p>
                    </CardContent>
                </Card>
             )}
        </div>

         <div className="text-center mt-12">
            <Button asChild variant="outline">
                <Link href="/about#team"><ArrowLeft className="mr-2 size-4" /> Back to Teams</Link>
            </Button>
         </div>
    </div>
  );
}
