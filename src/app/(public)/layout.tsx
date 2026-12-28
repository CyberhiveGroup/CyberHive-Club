
import { MainNav } from '@/components/main-nav';
import { Footer } from '@/components/footer';
import { loadPublishedContent } from '@/server/site-content';
import { connection } from 'next/server';

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const { footer } = await loadPublishedContent();
  return (
        <div className="relative flex min-h-screen flex-col">
          <MainNav />
          <main id="main-content" className="flex-1">{children}</main>
          <Footer content={footer} />
        </div>
  );
}
