import type { Metadata } from 'next';
import { LogOut } from 'lucide-react';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { auth, signOut } from '@/lib/auth';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { getDb } from '@/lib/db';
import { CALENDAR_DAYS, getProfileStats } from '@/lib/game/stats';
import { guestProfileStats } from '@/lib/guestCache';
import { formatDuration } from '@/lib/share';
import { TR_WEEKDAY_SHORT, addDays, formatTrtDate, gameDay, weekdayIndex } from '@/lib/date';
import { normalizeUsername } from '@/lib/tr';
import { DIFFICULTIES } from '@/lib/types';
import { CountUp } from '@/components/motion/CountUp';
import { KineticTitle } from '@/components/motion/KineticTitle';

export const dynamic = 'force-dynamic';

// generateMetadata ve sayfa aynı isteği paylaşsın diye önbelleklenir.
// Girişsiz bakış (botlar dahil) Vercel önbelleğinden gelir ve Neon'u
// uyandırmaz (bkz. lib/guestCache.ts); giriş yapmış oyuncu canlı veriyi görür.
const loadStats = cache(async (username: string) => (
  (await auth()) ? getProfileStats(getDb(), username) : guestProfileStats(username)
));

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const stats = await loadStats(normalizeUsername((await params).username));
  if (!stats) return { title: 'Profil' };
  return {
    title: stats.username,
    description: `${stats.username}: ${stats.totalSolved} bulmaca, ${stats.currentStreak} günlük seri`,
  };
}

/**
 * Isı takvimi: sütun başına bir hafta, satır başına bir gün adı.
 *
 * Eskiden hücreler haftaya HİZALANMIYORDU (grid-flow-col ile 56 hücre akıyordu),
 * yani satırlar hiçbir güne karşılık gelmiyordu — "takvim" görünen ama takvim
 * olmayan bir ızgaraydı. Ayrıca yatay kaydırma kutusu içindeydi ve içeriği
 * zaten sığdığı için o kutu yalnızca kaydırmayı yutan bir tuzaktı.
 */
function StreakCalendar({ calendar }: { calendar: Record<string, number> }) {
  const today = gameDay();
  // İlk sütun Pazartesi'den başlasın: geriye doğru en yakın pazartesiye hizala.
  const rawStart = addDays(today, -(CALENDAR_DAYS - 1));
  const start = addDays(rawStart, -weekdayIndex(rawStart));
  const weeks = Math.ceil((weekdayIndex(rawStart) + CALENDAR_DAYS) / 7);

  const tone = (n: number): string =>
    n >= 3 ? 'bg-[var(--correct)]'
      : n === 2 ? 'bg-[color:color-mix(in_srgb,var(--correct)_65%,transparent)]'
        : n === 1 ? 'bg-[color:color-mix(in_srgb,var(--correct)_35%,transparent)]'
          : 'bg-[color:color-mix(in_srgb,var(--line)_70%,transparent)]';

  return (
    <div className="mt-5">
      <div className="flex gap-2">
        <div aria-hidden className="flex flex-col gap-1">
          {TR_WEEKDAY_SHORT.map((d) => (
            <span key={d} className="flex h-6 items-center text-xs sm:h-8 font-medium leading-none text-[var(--ink-soft)]">
              {d}
            </span>
          ))}
        </div>
        <div className="grid flex-1 grid-flow-col grid-rows-7 gap-1">
          {Array.from({ length: weeks * 7 }, (_, i) => {
            // grid-flow-col: index sütun sütun ilerler, satır = haftanın günü.
            const date = addDays(start, i);
            if (date > today) {
              return <span key={date} aria-hidden className="h-6 rounded-[4px] sm:h-8" />;
            }
            const n = calendar[date] ?? 0;
            // Takvim soldan sağa, haftadan haftaya dalga halinde dolar.
            return (
              <span key={date} title={`${formatTrtDate(date)}: ${n}/3`}
                style={{ '--d': Math.floor(i / 7) * 45 + (i % 7) * 12 } as React.CSSProperties}
                className={`cal-cell h-6 rounded-[4px] sm:h-8 ${tone(n)}`}>
                <span className="sr-only">{formatTrtDate(date)}: {n} bulmaca</span>
              </span>
            );
          })}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-[var(--ink-soft)]">
        <span>Az</span>
        {[0, 1, 2, 3].map((n) => (
          <span key={n} aria-hidden className={`h-3 w-3 rounded-[3px] ${tone(n)}`} />
        ))}
        <span>Çok</span>
      </div>
    </div>
  );
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const stats = await loadStats(normalizeUsername((await params).username));
  if (!stats) notFound();
  const session = await auth();
  const isOwn = session?.user?.name === stats.username;

  const numbers = [
    { label: 'Bulmaca', value: stats.totalSolved },
    { label: 'Günlük Seri', value: stats.currentStreak },
    { label: 'En Uzun Seri', value: stats.bestStreak },
  ];

  return (
    <main className="page-enter mx-auto max-w-2xl px-4 pb-20 pt-8 sm:pt-14">
      <AutoRefresh />
      <header>
        {/* 20 karaktere kadar tek sözcük: kelime ortasından kırılabilir. */}
        <KineticTitle text={stats.username}
          className={`page-title ${stats.username.length > 12 ? '!text-[1.7rem] sm:!text-5xl' : ''}`} />
        <p className="rise mt-2 text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
          {formatTrtDate(stats.memberSince)} tarihinden beri üye
        </p>
      </header>

      <dl className="rise mt-10 grid grid-cols-3 gap-4" style={{ '--i': 3 } as React.CSSProperties}>
        {numbers.map((n) => (
          <div key={n.label} className="flex flex-col-reverse">
            <dt className="text-sm text-[var(--ink-soft)] sm:text-base">{n.label}</dt>
            <dd className="font-display text-5xl leading-tight sm:text-6xl"><CountUp value={n.value} /></dd>
          </div>
        ))}
      </dl>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Son 8 Hafta</h2>
        <StreakCalendar calendar={stats.calendar} />
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Süreler</h2>
        {stats.totalSolved === 0 ? (
          <p className="mt-2 text-[var(--ink-soft)]">Bitirilen ilk bulmacadan sonra süreler burada görünür.</p>
        ) : (
          <table className="mt-4 w-full">
            <thead>
              <tr className="text-right text-sm text-[var(--ink-soft)]">
                <th className="sr-only">Zorluk</th>
                <th className="pb-2 font-normal">Bulmaca</th><th className="pb-2 font-normal">Ortalama</th><th className="pb-2 font-normal">En İyi</th>
              </tr>
            </thead>
            <tbody>
              {DIFFICULTIES.map((d) => {
                const p = stats.perDifficulty[d];
                return (
                  <tr key={d} className="h-12 text-right tabular-nums">
                    <th scope="row" className="text-left font-semibold">{DIFFICULTY_LABELS[d]}</th>
                    <td>{p.solved}</td>
                    <td className="font-mono text-[var(--ink-soft)]">{p.avgMs !== null ? formatDuration(p.avgMs) : 'Yok'}</td>
                    <td className="font-mono font-semibold">{p.bestMs !== null ? formatDuration(p.bestMs) : 'Yok'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {stats.practiceSolved > 0 && (
          // Süreleri günlük rekorları kirletmesin diye arşiv ayrı bir satır.
          <p className="mt-3 text-[var(--ink-soft)]">Arşivden de {stats.practiceSolved} bulmaca çözüldü.</p>
        )}
      </section>

      {isOwn && (
        <form className="mt-14" action={async () => { 'use server'; await signOut({ redirectTo: '/' }); }}>
          <button type="submit" className="btn btn-danger btn-sm">
            <LogOut aria-hidden className="h-4 w-4" /> Çıkış Yap
          </button>
        </form>
      )}
    </main>
  );
}
