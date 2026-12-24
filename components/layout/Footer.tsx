'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Yalnız telefonda: alt çubukta yeri olmayan tek sayfanın bağlantısı.
// Masaüstünde bütün bağlantılar zaten başlıkta; aynı menü iki kez basılmaz.
// Oyun ekranı tam ekrandır: orada alt bilgi yok (bkz. HeaderSlot, BottomNav).
export function Footer() {
  const pathname = usePathname() ?? '/';
  if (pathname.startsWith('/play/') || pathname === '/how-to-play') return null;
  return (
    <footer className="sticky top-[100vh] flex justify-center py-4 sm:hidden">
      <Link href="/how-to-play" className="flex min-h-11 items-center px-3 text-sm text-[var(--ink-soft)]">Nasıl Oynanır</Link>
    </footer>
  );
}
