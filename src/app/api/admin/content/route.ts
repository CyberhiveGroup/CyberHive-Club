import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { contentUpdatesSchema } from '@/lib/content-schema';
import { getAdminAccess } from '@/server/admin-access';
import { PUBLISHED_CONTENT_TAG, saveSiteContent } from '@/server/site-content';

export async function POST(request: Request) {
  const access = await getAdminAccess();
  if (access === 'unavailable') {
    return NextResponse.json({ message: 'Admin sign-in is unavailable.' }, { status: 503 });
  }
  if (access === 'signed-out') {
    return NextResponse.json({ message: 'Sign in again before saving.' }, { status: 401 });
  }
  if (access === 'forbidden') {
    return NextResponse.json({ message: 'Your account cannot publish content.' }, { status: 403 });
  }
  if (request.headers.get('content-type')?.split(';')[0]?.trim() !== 'application/json') {
    return NextResponse.json({ message: 'Send changes as JSON.' }, { status: 415 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = contentUpdatesSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue.path.length ? `${issue.path.join('.')}: ` : '';
    return NextResponse.json({ message: `${field}${issue.message}` }, { status: 400 });
  }

  try {
    const result = await saveSiteContent(parsed.data);
    if (result.status === 'conflict') {
      return NextResponse.json({
        message: `Another save changed ${result.section}. Copy your draft, reload the editor and reapply your changes.`,
      }, { status: 409 });
    }
    if (result.status === 'unconfigured') {
      return NextResponse.json({ message: 'The content database is unavailable.' }, { status: 503 });
    }
    try {
      revalidateTag(PUBLISHED_CONTENT_TAG);
    } catch {
      console.error('Site content was saved, but the public cache could not be invalidated.');
    }
    return NextResponse.json({ versions: result.versions });
  } catch {
    console.error('Could not save site content.');
    return NextResponse.json({ message: 'The content database could not save the changes. Try again.' }, { status: 503 });
  }
}
