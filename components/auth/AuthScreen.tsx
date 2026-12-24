import Link from 'next/link';
import { AuthForm } from './AuthForm';
import { KineticTitle } from '@/components/motion/KineticTitle';
import { GridShape } from '@/components/ui/GridShape';
import { gameDay } from '@/lib/date';
import { guestHomePuzzles } from '@/lib/guestCache';
import { DIFFICULTIES } from '@/lib/types';

const COPY = {
  login: {
    title: 'Giriş Yap', lead: 'Serin ve sürelerin seni bekliyor.',
    other: 'Hesabın yok mu?', otherLabel: 'Üye Ol', otherHref: '/register',
  },
  register: {
    title: 'Üye Ol', lead: 'Bir kullanıcı adı ve şifre yeter.',
    other: 'Zaten üye misin?', otherLabel: 'Giriş Yap', otherHref: '/login',
  },
} as const;

const WIDTH = { easy: 'w-[24%]', medium: 'w-[31%]', hard: 'w-[38%]' } as const;

// Giriş ve üye olma aynı sahne: solda form, sağda (masaüstünde) o günün üç
// gerçek ızgarası. Izgaralar misafir önbelleğinden gelir; okunamazsa panel boş
// kâğıt olarak durur, form hiçbir durumda bundan etkilenmez.
export async function AuthScreen({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const copy = COPY[mode];
  const today = await guestHomePuzzles(gameDay()).catch(() => []);
  return (
    <main className="page-enter mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-4 pb-16 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
      <div className="mx-auto w-full max-w-md lg:py-8">
        <KineticTitle text={copy.title} className="page-title" />
        <p className="rise mb-7 mt-2 text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
          {next?.startsWith('/play/')
            ? mode === 'register' ? 'Üye olunca seçtiğin bulmacayla devam edersin.' : 'Girişten sonra seçtiğin bulmacayla devam edersin.'
            : copy.lead}
        </p>
        <AuthForm mode={mode} next={next} />
        <p className="mt-5 text-[var(--ink-soft)]">
          {copy.other}{' '}
          <Link className="ink-link font-semibold text-[var(--accent)]" href={next ? `${copy.otherHref}?next=${encodeURIComponent(next)}` : copy.otherHref}>
            {copy.otherLabel}
          </Link>
        </p>
      </div>
      <div aria-hidden className="grid-paper relative hidden min-h-[34rem] flex-col justify-between overflow-hidden rounded-[1.4rem] border border-[var(--line)] bg-[var(--wash)] p-10 lg:flex">
        <p className="max-w-[12ch] font-display text-5xl leading-[1.08] tracking-[-0.02em]">Bugünün Üçlüsü Hazır</p>
        <div className="flex items-end justify-between">
          {DIFFICULTIES.map((d) => {
            const p = today.find((x) => x.difficulty === d);
            return p && <GridShape key={d} black={p.black as boolean[][]} difficulty={d} wave className={WIDTH[d]} />;
          })}
        </div>
      </div>
    </main>
  );
}
