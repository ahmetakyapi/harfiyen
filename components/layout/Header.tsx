import Link from 'next/link';
import { auth } from '@/lib/auth';
import { HeaderNav } from '@/components/layout/HeaderNav';
import { Logo } from '@/components/layout/Logo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export async function Header() {
  const session = await auth();
  const initial = session?.user?.name?.charAt(0).toLocaleUpperCase('tr-TR') ?? '';
  return (
    <header className="site-header border-b border-[var(--line)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5">
          <Logo className="h-8 w-8 shrink-0" />
          {/* 320 px'lik telefonlarda logo + kelime işareti + 4 nav öğesi
              başlığı yatayda taşırıyordu (sayfa yana kayıyordu). O genişlikte
              yalnızca logo kalır — marka işareti zaten tanınır. */}
          <span className="hidden font-display text-xl font-semibold tracking-tight min-[360px]:inline">
            Harfiyen
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-sm sm:gap-5">
          {/* Mobilde Sıralama/Arşiv artık alt çubukta (bkz. BottomNav):
              etiketli, başparmak menzilinde ve başlığı 320 px'te sıkıştırmıyor.
              Burada yalnızca sm ve üstündeki metin linkleri kalır. */}
          <HeaderNav />
          {session
            ? (
              <Link href={`/profile/${session.user.name}`}
                className="flex items-center gap-2">
                <span className="sr-only">Profilim: {session.user.name}</span>
                {/* Profil, imza taş dilinde bir baş harf avatarı: gradyan
                    çerçeve + krem zemin — her ekran boyutunda görünür,
                    kullanıcı adı yalnızca geniş ekranda yanında yazar. */}
                <span className="block h-10 w-10 rounded-full transition-transform duration-500 ease-[var(--ease-expo)] hover:rotate-[-10deg] hover:scale-105 bg-gradient-to-br from-[var(--ladder-2-from)] to-[var(--ladder-2-to)] p-[2px] shadow-sm">
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--tile-face)] font-display text-sm font-bold text-[var(--ladder-2-ink)]">
                    {initial}
                  </span>
                </span>
                <span className="hidden max-w-[7rem] truncate font-medium sm:block">{session.user.name}</span>
              </Link>
            )
            : <Link href="/login" className="btn btn-secondary btn-sm shrink-0">Giriş</Link>}
          <ThemeToggle />
        </nav>
      </div>
      {/* Sayfanın ne kadarının okunduğu: kaydırmaya bağlı, saf CSS. */}
      <span aria-hidden className="scroll-progress" />
    </header>
  );
}
