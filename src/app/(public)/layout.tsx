
import { MainNav } from '@/components/main-nav';
import { Footer } from '@/components/footer';
import { Toaster } from "@/components/ui/toaster"
import { ContentProvider } from '@/context/ContentContext';
import { loadSiteContent } from '@/server/site-content';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { content } = await loadSiteContent();
  return (
      <ContentProvider initialContent={content}>
        <div className="relative flex min-h-screen flex-col">
          <MainNav />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
        </div>
      </ContentProvider>
  );
}
