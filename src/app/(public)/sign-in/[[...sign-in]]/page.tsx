
import { SignIn } from '@clerk/nextjs';
import { clerkConfigured } from '@/lib/clerk-config';

export default function Page() {
  return (
    <div className="flex justify-center items-center h-screen">
      {clerkConfigured ? <SignIn path="/sign-in" /> : <p>Admin sign-in is unavailable.</p>}
    </div>
  );
}
