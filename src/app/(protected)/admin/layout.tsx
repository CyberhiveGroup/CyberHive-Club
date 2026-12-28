import { notFound, redirect } from 'next/navigation';
import { ClerkProvider, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { ContentProvider } from '@/context/ContentContext';
import { getAdminAccess } from '@/server/admin-access';
import { loadSiteContent } from '@/server/site-content';
import AdminShell from './admin-shell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await getAdminAccess();
  if (access === 'signed-out') redirect('/sign-in?redirect_url=/admin');
  if (access === 'unavailable') notFound();
  if (access === 'forbidden') {
    return (
      <ClerkProvider>
        <main className="mx-auto flex min-h-[65svh] max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
          <h1 className="font-headline text-3xl font-bold text-primary">Admin access required</h1>
          <p className="text-muted-foreground">Sign out and use an approved CyberHive admin account.</p>
          <UserButton />
          <Link href="/" className="font-semibold text-primary underline">Back to CyberHive</Link>
        </main>
      </ClerkProvider>
    );
  }

  const { content, versions, canSave } = await loadSiteContent();
  return (
    <ClerkProvider>
      <ContentProvider initialContent={content} initialVersions={versions} canSave={canSave}>
        <AdminShell>
          {!canSave && (
            <p role="status" className="mb-4 rounded-md border p-3">
              Connect the content database to publish changes.
            </p>
          )}
          {children}
        </AdminShell>
      </ContentProvider>
    </ClerkProvider>
  );
}
