
import { ClerkProvider } from '@clerk/nextjs';
import { clerkConfigured } from '@/lib/clerk-config';
import { AdminSignInForm } from '../admin-sign-in-form';

export default function Page() {
  return (
    <div className="mx-auto flex min-h-[65svh] w-full max-w-xl flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <div>
        <h1 className="font-headline text-3xl font-bold text-primary">CyberHive admin sign-in</h1>
        <p className="mt-2 text-muted-foreground">Use your approved club account to manage the site.</p>
      </div>
      {clerkConfigured ? (
        <ClerkProvider><AdminSignInForm /></ClerkProvider>
      ) : <p>Admin sign-in is unavailable.</p>}
    </div>
  );
}
