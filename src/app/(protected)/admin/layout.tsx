import { notFound, redirect } from 'next/navigation';
import { ClerkProvider } from '@clerk/nextjs';
import { ContentProvider } from '@/context/ContentContext';
import { getAdminAccess } from '@/server/admin-access';
import { loadSiteContent } from '@/server/site-content';
import AdminShell from './admin-shell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await getAdminAccess();
  if (access === 'signed-out') redirect('/sign-in?redirect_url=/admin');
  if (access !== 'admin') notFound();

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
