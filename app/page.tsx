import { Archive, Trophy } from 'lucide-react';
import Link from 'next/link';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { Countdown } from '@/components/home/Countdown';
import { DailyCard } from '@/components/home/DailyCard';
import { StreakBadge } from '@/components/home/StreakBadge';
import { WeekStrip } from '@/components/home/WeekStrip';
import { Landing } from '@/components/landing/Landing';
import { KineticTitle } from '@/components/motion/KineticTitle';
import { auth } from '@/lib/auth';
import { TR_WEEKDAY_LONG, addDays, formatTrtDate, gameDay, weekdayIndex } from '@/lib/date';
import { getDb } from '@/lib/db';
import { guestHomePuzzles } from '@/lib/guestCache';
import { getCalendarDays } from '@/lib/game/calendar';
import { liveStreak } from '@/lib/game/streak';
import { playSessions, puzzles, users } from '@/lib/schema';
import { formatDuration } from '@/lib/share';
import { DIFFICULTIES } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const db = getDb();
  const today = gameDay();

  // Oturum çerezden okunur (JWT), veritabanına gitmez. Girişsiz ziyaret —
  // botlar dahil — bulmaca listesini önbellekten alır ve Neon'u hiç
  // uyandırmaz (bkz. lib/guestCache.ts). Oyuncu canlı sorguya gider.
  // `entries` JSONB'i eskiden yalnızca uzunluğu için TAMAMEN çekiliyordu;
  // 10×10'da bu, sayfa başına onlarca kilobayt boşa taşınan ipucu metniydi.
  const session = await auth();
  if (!session) {
    const guest = await guestHomePuzzles(today);
    return (
      <>
        <AutoRefresh />
        <Landing today={today} puzzles={guest.map((p) => ({ ...p, black: p.black as boolean[][] }))} />
      </>
    );
  }

  const userId = Number(session.user.id);
  const weekStart = addDays(today, -6);
  const [rows, [me], calendar] = await Promise.all([
    db.select({
      id: puzzles.id, difficulty: puzzles.difficulty, size: puzzles.size, black: puzzles.black,
      wordCount: sql<number>`jsonb_array_length(${puzzles.entries})`,
    }).from(puzzles).where(eq(puzzles.date, today)),
    db.select({
      currentStreak: users.currentStreak, bestStreak: users.bestStreak,
      lastStreakDate: users.lastStreakDate,
    }).from(users).where(eq(users.id, userId)),
    getCalendarDays(db, { from: weekStart, to: today, userId, maxDate: today }),
  ]);
  const mine = rows.length === 0 ? [] : await db.select({
    puzzleId: playSessions.puzzleId, status: playSessions.status,
    durationMs: playSessions.durationMs,
  }).from(playSessions).where(and(
    inArray(playSessions.puzzleId, rows.map((r) => r.id)),
    eq(playSessions.userId, userId),
  ));
  const sessionByPuzzle = new Map<number, { status: string; durationMs: number | null }>();
  for (const s of mine) {
    const prev = sessionByPuzzle.get(s.puzzleId);
    if (!prev || s.status === 'completed') {
      sessionByPuzzle.set(s.puzzleId, { status: s.status, durationMs: s.durationMs });
    }
  }
  const streak = me ? { ...liveStreak(me, today), best: me.bestStreak } : null;
  const doneByDate = new Map(calendar.map((d) => [d.date, d.doneCount]));
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, done: doneByDate.get(date) ?? 0 };
  });

  const doneCount = rows.filter((r) => sessionByPuzzle.get(r.id)?.status === 'completed').length;
  const allDone = rows.length > 0 && doneCount === rows.length;
  const totalMs = rows.reduce((sum, r) => sum + (sessionByPuzzle.get(r.id)?.durationMs ?? 0), 0);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-12">
      <AutoRefresh />
      <header className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <span aria-hidden className="hero-grid" />
        <div className="relative">
          <KineticTitle text="Günün Bulmacaları" className="page-title" />
          <p className="rise mt-2 text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
            {formatTrtDate(today)}, {TR_WEEKDAY_LONG[weekdayIndex(today)]}
          </p>
        </div>
        {streak && (
          <div className="rise relative" style={{ '--i': 3 } as React.CSSProperties}>
            <StreakBadge current={streak.current} best={streak.best} />
          </div>
        )}
      </header>

      {rows.length === 0 ? (
        <div className="panel mt-8 px-5 py-12 text-center">
          <p className="font-display text-2xl">Bugünün Bulmacaları Hazırlanıyor</p>
          <p className="mt-2 text-[var(--ink-soft)]">Birazdan yeniden bak. O arada arşivden bir bulmaca çözebilirsin.</p>
          <Link href="/archive" className="btn btn-primary mt-6">Arşive Git</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
          {DIFFICULTIES.map((d, i) => {
            const row = rows.find((r) => r.difficulty === d);
            if (!row) return null;
            const s = sessionByPuzzle.get(row.id);
            return (
              // Kartlar masaya dağıtılır gibi gelir: her biri biraz farklı açıyla.
              <div key={d} className="deal" style={{ '--i': i, '--tilt': (i - 1) * 2 } as React.CSSProperties}>
                <DailyCard difficulty={d} size={row.size} black={row.black as boolean[][]}
                  wordCount={Number(row.wordCount)} date={today}
                  status={s?.status === 'completed' ? 'bitti' : s ? 'devam' : 'yeni'}
                  durationMs={s?.durationMs ?? null} />
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-3 grid gap-3 md:mt-4 md:grid-cols-[1.35fr_1fr] md:gap-4">
        <section className="rise panel p-5 sm:p-6" style={{ '--i': 6 } as React.CSSProperties}>
          <h2 className="font-display text-2xl">Son Yedi Günün</h2>
          <p className="mb-5 mt-1 text-[var(--ink-soft)]">
            {streak?.atRisk
              ? 'Serini sürdürmek için bugünün bulmacalarından birini bitir.'
              : `Bugün 3 bulmacadan ${doneCount} tanesi bitti.`}
          </p>
          <WeekStrip days={week} today={today} />
        </section>
        {allDone ? (
          <section className="rise flex flex-col justify-between rounded-[1.4rem] bg-[var(--correct-soft)] p-5 sm:p-6" style={{ '--i': 7 } as React.CSSProperties}>
            <div>
              <h2 className="font-display text-2xl text-[var(--correct)]">Günün Üçlüsü Tamam</h2>
              <p className="mt-1 text-[var(--ink-soft)]">
                Toplam süren <span className="font-mono font-semibold tabular-nums text-[var(--ink)]">{formatDuration(totalMs)}</span>. Yenilerine <Countdown /> kaldı.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/leaderboard" className="btn btn-primary btn-sm flex-1"><Trophy aria-hidden className="h-4 w-4" /> Sıralama</Link>
              <Link href="/archive" className="btn btn-secondary btn-sm flex-1"><Archive aria-hidden className="h-4 w-4" /> Arşiv</Link>
            </div>
          </section>
        ) : (
          <section className="rise grid-paper flex flex-col justify-center rounded-[1.4rem] border border-[var(--line)] bg-[var(--wash)] p-5 text-center sm:p-6" style={{ '--i': 7 } as React.CSSProperties}>
            <h2 className="font-medium text-[var(--ink-soft)]">Yeni Bulmacalara Kalan Süre</h2>
            <p className="mt-2 text-5xl font-semibold leading-none tracking-tight"><Countdown /></p>
          </section>
        )}
      </div>
    </main>
  );
}
