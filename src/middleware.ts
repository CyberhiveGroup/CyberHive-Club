
import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { clerkConfigured } from '@/lib/clerk-config';

const clerk = clerkMiddleware();

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  if (req.nextUrl.pathname.startsWith('/sign-up')) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }
  if (!clerkConfigured) return NextResponse.next();

  if (!req.headers.get('cookie') && !req.headers.get('authorization')) {
    if (req.nextUrl.pathname.startsWith('/api/admin/')) {
      return NextResponse.json({ message: 'Sign in again before saving.' }, { status: 401 });
    }
    const signIn = new URL('/sign-in', req.url);
    signIn.searchParams.set('redirect_url', req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(signIn);
  }

  return clerk(req, event);
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/sign-up/:path*'],
  runtime: 'nodejs',
};
