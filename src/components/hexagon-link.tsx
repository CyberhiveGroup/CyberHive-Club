
import type { ReactNode } from 'react';
import Link from 'next/link';

interface HexagonLinkProps {
  icon: ReactNode;
  title: string;
  href: string;
}

export function HexagonLink({ icon, title, href }: HexagonLinkProps) {
  return (
    <Link
      href={href}
      className="group flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border bg-card/65 px-2 py-4 text-center font-headline font-semibold transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <span aria-hidden="true" className="hexagon grid h-11 w-10 place-items-center bg-primary/15 text-primary transition-colors group-hover:bg-primary/25 [&>svg]:size-5">
        {icon}
      </span>
      <span>{title}</span>
    </Link>
  );
}
