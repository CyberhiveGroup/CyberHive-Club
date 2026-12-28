import 'server-only';
import { auth } from '@clerk/nextjs/server';
import { clerkConfigured } from '@/lib/clerk-config';

export async function getAdminAccess() {
  if (!clerkConfigured) return 'unavailable';

  const { userId } = await auth();
  if (!userId) return 'signed-out';

  const approvedIds = (process.env.CLERK_ADMIN_USER_IDS ?? '').split(',').map(id => id.trim());
  return approvedIds.includes(userId) ? 'admin' : 'forbidden';
}
