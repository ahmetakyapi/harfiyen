import { Flame } from 'lucide-react';
import Link from 'next/link';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { Countdown } from '@/components/home/Countdown';
import { type Daily, NextPuzzle, PuzzleRow } from '@/components/home/DailyCard';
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

  const daily: Daily[] = DIFFICULTIES.flatMap((d) => {
    const row = rows.find((r) => r.difficulty === d);
    if (!row) return [];
    const played = sessionByPuzzle.get(row.id);
    return [{
      difficulty: d, size: row.size, black: row.black as boolean[][],
      wordCount: Number(row.wordCount), href: `/play/${today}/${d}`,
      status: played?.status === 'completed' ? 'bitti' : played ? 'devam' : 'yeni',
      durationMs: played?.durationMs ?? null,
    }];
  });
  // Yarım kalan oyunun süresi işlediği için önce o; yoksa sıradaki en kolay.
  const next = daily.find((p) => p.status === 'devam') ?? daily.find((p) => p.status === 'yeni');
  const totalMs = daily.reduce((sum, p) => sum + (p.durationMs ?? 0), 0);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-8 sm:pt-14">
      <AutoRefresh />
      <KineticTitle text={daily.length > 0 && !next ? 'Bugünlük Bu Kadar' : 'Günün Bulmacaları'} className="page-title" />
      <p className="rise mt-2 text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
        {daily.length > 0 && !next
          ? <>Üçünü <span className="font-mono font-semibold tabular-nums text-[var(--ink)]">{formatDuration(totalMs)}</span> sürede bitirdin. Yenilerine <Countdown /> var.</>
          : <>{formatTrtDate(today)}, {TR_WEEKDAY_LONG[weekdayIndex(today)]}</>}
      </p>

      {daily.length === 0 ? (
        <div className="panel mt-8 px-5 py-12 text-center">
          <p className="font-display text-2xl">Bugünün Bulmacaları Hazırlanıyor</p>
          <p className="mt-2 text-[var(--ink-soft)]">Birazdan yeniden bak. O arada arşivden bir bulmaca çözebilirsin.</p>
          <Link href="/archive" className="btn btn-primary mt-6">Arşive Git</Link>
        </div>
      ) : (
        <div className="rise mt-8" style={{ '--i': 3 } as React.CSSProperties}>
          {next && <NextPuzzle puzzle={next} />}
          <ul className={next ? 'mt-3' : '-mx-3 sm:-mx-4'}>
            {daily.filter((p) => p !== next).map((p) => <li key={p.difficulty}><PuzzleRow puzzle={p} /></li>)}
          </ul>
          {!next && <Link href="/leaderboard" className="btn btn-primary mt-5">Sıralamayı Gör</Link>}
        </div>
      )}

      <section className="rise mt-14 sm:mt-16" style={{ '--i': 5 } as React.CSSProperties}>
        <h2 className="flex items-center gap-2 font-display text-2xl">
          {streak && streak.current > 0
            ? <><Flame aria-hidden className="h-6 w-6 text-[var(--flame)]" strokeWidth={2} />{streak.current} Günlük Seri</>
            : 'Son Yedi Gün'}
        </h2>
        <p className="mb-5 mt-1 text-[var(--ink-soft)]">
          {streak?.atRisk
            ? 'Bugün bir bulmaca bitir, serin sürsün.'
            : streak && streak.best > 0 ? `En uzun serin ${streak.best} gün.` : 'Bir bulmaca bitir, serin başlasın.'}
        </p>
        <WeekStrip days={week} today={today} />
      </section>
    </main>
  );
}
