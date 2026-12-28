
'use client';

import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { useSidebar } from '@/components/ui/sidebar';

export function Logo({ className, onClick }: { className?: string, onClick?: () => void }) {
  const sidebar = useSidebar();
  const isCollapsed = sidebar?.state === 'collapsed';

  return (
    <Link href="/" aria-label="CyberHive home" className={cn('flex items-center gap-2', className)} onClick={onClick}>
      <Image src="/cyberhive-mark.webp" alt="" width={44} height={44} unoptimized className="shrink-0" />
      <span className={cn(
        "whitespace-nowrap font-headline text-xl font-bold text-foreground sm:text-2xl",
        isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
      )}>
        CyberHive
      </span>
    </Link>
  );
}
