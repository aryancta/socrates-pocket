'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BookOpen, Compass, GraduationCap, Settings2, Sparkles, Repeat } from 'lucide-react';

const NAV = [
  { href: '/', label: 'Home', icon: Sparkles },
  { href: '/tutor', label: 'Tutor', icon: BookOpen },
  { href: '/mastery', label: 'Mastery Map', icon: Compass },
  { href: '/review', label: 'Review', icon: Repeat },
  { href: '/teacher', label: 'For Teachers', icon: GraduationCap },
  { href: '/settings', label: 'Settings', icon: Settings2 }
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-ink-200/70 bg-parchment-50/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-display text-lg text-ink-800">Socrates Pocket</div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-ink-500">refuses · to · answer</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = pathname === n.href || (n.href !== '/' && pathname?.startsWith(n.href));
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                  active ? 'bg-socratic text-white shadow-sm' : 'text-ink-600 hover:bg-ink-100/60'
                )}
              >
                <Icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/tutor" className="btn-primary md:inline-flex hidden">
          <Sparkles className="h-4 w-4" /> Snap & Tutor
        </Link>
      </div>
      <nav className="container flex items-center gap-1 overflow-x-auto pb-2 md:hidden scrollbar-quiet">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = pathname === n.href || (n.href !== '/' && pathname?.startsWith(n.href));
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
                active ? 'bg-socratic text-white' : 'text-ink-600 hover:bg-ink-100/60'
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {n.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#7b3f00" />
          <stop offset="100%" stopColor="#c98b3f" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#lg)" />
      <path
        d="M22 44c-2-7 1-14 6-17M42 22c3 6 2 14-3 19"
        stroke="#fff8e7"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="22"
        fill="#fff8e7"
        fontWeight="700"
      >
        Σ?
      </text>
    </svg>
  );
}
