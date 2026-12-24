import type { Metadata } from 'next';
import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { auth, signOut } from '@/lib/auth';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { LetterTile } from '@/components/ui/LetterTile';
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
  const initial = stats.username.charAt(0).toLocaleUpperCase('tr-TR');

  return (
    <main className="page-enter mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-12">
      <AutoRefresh />
      <header className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <span className="avatar-pop block h-16 w-16 shrink-0 rounded-full bg-[var(--accent)] p-[3px] sm:h-24 sm:w-24">
          <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--tile-face)] font-display text-3xl font-bold text-[var(--ladder-3-ink)] sm:text-5xl">
            {initial}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          {/* 20 karaktere kadar tek sözcük: kelime ortasından kırılabilir. */}
          <KineticTitle text={stats.username}
            className={`font-display leading-tight tracking-[-0.02em] ${stats.username.length > 12 ? 'text-[1.45rem] sm:text-5xl' : 'text-4xl sm:text-6xl'}`} />
          <p className="rise text-[var(--ink-soft)] sm:text-lg" style={{ '--i': 2 } as React.CSSProperties}>
            {formatTrtDate(stats.memberSince)} tarihinden beri üye
          </p>
        </div>
        {isOwn && (
          <form className="w-full sm:w-auto" action={async () => { 'use server'; await signOut({ redirectTo: '/' }); }}>
            <button type="submit" className="btn btn-danger btn-sm">
              <LogOut aria-hidden className="h-4 w-4" /> Çıkış Yap
            </button>
          </form>
        )}
      </header>

      <div className="mt-8 grid grid-cols-1 gap-3 md:gap-4 lg:grid-cols-[1fr_1.35fr]">
        <div className="flex flex-col gap-3 md:gap-4">
          <dl className="grid grid-cols-2 gap-3 md:gap-4">
            <div className="deal col-span-2 flex items-end justify-between rounded-[1.4rem] bg-[var(--accent)] px-5 py-5 text-[var(--on-accent)] sm:px-6" style={{ '--i': 0, '--tilt': -1 } as React.CSSProperties}>
              <dt className="pb-1 text-lg font-medium">Çözülen Bulmaca</dt>
              <dd className="font-display text-6xl leading-none"><CountUp value={stats.totalSolved} /></dd>
            </div>
            {[
              { label: 'Günlük Seri', value: stats.currentStreak },
              { label: 'En İyi Seri', value: stats.bestStreak },
            ].map((s, i) => (
              <div key={s.label} className="deal panel flex flex-col-reverse px-5 py-4 sm:px-6"
                style={{ '--i': i + 1, '--tilt': i ? 1 : -1 } as React.CSSProperties}>
                <dt className="text-[var(--ink-soft)]">{s.label}</dt>
                <dd className="font-display text-4xl"><CountUp value={s.value} /></dd>
              </div>
            ))}
          </dl>

          <section className="reveal panel flex-1 overflow-hidden">
            <h2 className="px-5 pt-5 font-display text-2xl sm:px-6 sm:pt-6">Son Oyunlar</h2>
            {stats.recent.length === 0 ? (
              <div className="px-5 pb-6 pt-2 sm:px-6">
                <p className="text-[var(--ink-soft)]">Bitirilen bulmacalar burada listelenir.</p>
                <Link href="/" className="btn btn-primary mt-5">Bugünün Bulmacaları</Link>
              </div>
            ) : (
              <ul className="px-2 pb-3 pt-2 sm:px-3">
                {stats.recent.slice(0, 6).map((r) => (
                  <li key={`${r.date}:${r.difficulty}`}>
                    <Link href={`/leaderboard?date=${r.date}&difficulty=${r.difficulty}`}
                      className="flex min-h-12 items-center gap-3 rounded-[0.9rem] px-3 transition-colors hover:bg-[var(--row-hover)]">
                      <LetterTile difficulty={r.difficulty} size="sm" />
                      <span className="min-w-0 flex-1 truncate">{formatTrtDate(r.date)}</span>
                      <span className="hidden text-sm text-[var(--ink-soft)] sm:inline">{DIFFICULTY_LABELS[r.difficulty]}</span>
                      <span className="w-16 shrink-0 text-right font-mono tabular-nums">{formatDuration(r.durationMs)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="grid content-start gap-3 md:gap-4">
          <section className="reveal panel p-5 sm:p-6">
            <h2 className="font-display text-2xl">Son 8 Hafta</h2>
            <StreakCalendar calendar={stats.calendar} />
          </section>

          <section className="reveal panel p-5 sm:p-6">
            <h2 className="font-display text-2xl">Bölüm Süreleri</h2>
            <ul className="mt-4 grid gap-4">
              {DIFFICULTIES.map((d) => {
                const p = stats.perDifficulty[d];
                return (
                  <li key={d} className="flex items-center gap-3">
                    <LetterTile difficulty={d} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-tight">{DIFFICULTY_LABELS[d]}</span>
                      <span className="block text-sm text-[var(--ink-soft)]">
                        {p.solved > 0 ? `${p.solved} bulmaca` : 'Henüz çözülmedi'}
                      </span>
                    </span>
                    {p.bestMs !== null && (
                      <span className="shrink-0 text-right">
                        <span className="block text-sm">En iyi <span className="font-mono font-semibold tabular-nums">{formatDuration(p.bestMs)}</span></span>
                        {p.avgMs !== null && <span className="block text-sm text-[var(--ink-soft)]">Ortalama <span className="font-mono tabular-nums">{formatDuration(p.avgMs)}</span></span>}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {stats.practiceSolved > 0 && (
              // Süreleri günlük rekorları kirletmesin diye arşiv ayrı bir satır.
              <p className="mt-5 border-t border-[var(--line)] pt-4 text-sm text-[var(--ink-soft)]">
                Arşivden de <strong className="text-[var(--ink)]">{stats.practiceSolved}</strong> bulmaca çözüldü.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
