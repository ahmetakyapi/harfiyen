'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';

const LINKS = [
  { href: '/', label: 'Bugün' },
  { href: '/leaderboard', label: 'Sıralama' },
  { href: '/archive', label: 'Arşiv' },
  { href: '/how-to-play', label: 'Nasıl Oynanır' },
] as const;

// Oyun ekranı tam ekrandır: orada alt bilgi yok (bkz. HeaderSlot, BottomNav).
// `sticky top-[100vh]`: kısa sayfada ekranın altına oturur, uzun sayfada akar.
export function Footer() {
  if ((usePathname() ?? '/').startsWith('/play/')) return null;
  return (
    <footer className="sticky top-[100vh] border-t border-[var(--line)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-3 text-[var(--ink-soft)]">
          <Logo className="h-7 w-7 shrink-0" />
          Her sabah 09:00’da üç yeni Türkçe kare bulmaca.
        </p>
        <nav aria-label="Alt bilgi" className="-mx-2 flex flex-wrap">
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="flex min-h-11 items-center px-2 text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)] sm:px-3">{label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
