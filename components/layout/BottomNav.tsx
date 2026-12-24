'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Archive, Grid3x3, Trophy } from 'lucide-react';

// Telefonda gezinme altta durur: etiketli ve başparmak menzilinde. Üç eşit
// sekme; oynama çağrısını sayfanın kendi dolu düğmesi taşır, çubuk onunla
// yarışmaz. sm ve üstünde gizlenir: orada başlıktaki metin bağlantıları var.
const TABS = [
  { href: '/', label: 'Bugün', Icon: Grid3x3 },
  { href: '/leaderboard', label: 'Sıralama', Icon: Trophy },
  { href: '/archive', label: 'Arşiv', Icon: Archive },
] as const;

export function BottomNav() {
  const pathname = usePathname() ?? '/';
  // Oyun ekranı tam ekrandır ve kendi gezinmesi vardır (bkz. HeaderSlot).
  if (pathname.startsWith('/play/')) return null;

  return (
    <nav aria-label="Ana gezinme"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--paper)] sm:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="mx-auto grid max-w-md grid-cols-3">
        {TABS.map(({ href, label, Icon }) => {
          // Alt rotalar da kapsanır (ör. /archive?sayfa=2).
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? 'page' : undefined}
                // active:scale: dokunma ile yeni sayfanın gelmesi arasında sunucu
                // turu kadar boşluk var; geri bildirim basıldığı AN gelmeli.
                className={`flex min-h-[3.75rem] flex-col items-center justify-center gap-1 transition-[color,transform] duration-150 active:scale-95 ${
                  active ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-soft)]'
                }`}>
                <Icon aria-hidden className="h-[22px] w-[22px]" strokeWidth={active ? 2.25 : 1.75} />
                <span className="text-xs leading-none">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
