import Link from 'next/link';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { auth } from '@/lib/auth';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { LAUNCH_DATE, addDays, formatTrtDate, formatTrtWeekday, gameDay } from '@/lib/date';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { getDb } from '@/lib/db';
import { getLeaderboard } from '@/lib/game/leaderboard';
import { guestLeaderboardPast, guestLeaderboardToday } from '@/lib/guestCache';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';
import { DateJump } from '@/components/calendar/DateJump';
import { DifficultyTabs } from '@/components/leaderboard/DifficultyTabs';
import { Podium } from '@/components/leaderboard/Podium';
import { LeaderboardTable } from '@/components/leaderboard/LeaderboardTable';
import { formatDuration } from '@/lib/share';
import { KineticTitle } from '@/components/motion/KineticTitle';

export const metadata = {
  title: 'Sıralama',
  description: 'Günün Harfiyen bulmacalarını en hızlı bitirenler: Kolay, Orta ve Zor için ayrı tablolar.',
};
export const dynamic = 'force-dynamic';

export default async function LeaderboardPage(props: {
  searchParams: Promise<{ date?: string; difficulty?: string }>;
}) {
  const searchParams = await props.searchParams;
  const today = gameDay();
  // Tarih iki uçtan da kırpılır: geleceğe bakılamaz (yayınlanmamış bulmaca
  // sızmasın) ve lansmandan öncesine gidilemez (eskiden "önceki gün" oku
  // sonsuza kadar boş günlere götüren bir ölü uçtu).
  const raw = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.date ?? '') ? (searchParams.date as string) : today;
  const date = raw > today ? today : raw < LAUNCH_DATE ? LAUNCH_DATE : raw;
  const difficulty = (DIFFICULTIES as readonly string[]).includes(searchParams.difficulty ?? '')
    ? (searchParams.difficulty as Difficulty) : 'easy';
  const session = await auth();
  const userId = session ? Number(session.user.id) : null;
  // Girişsiz bakış (botlar dahil) önbellekten gelir, Neon'u uyandırmaz.
  // Oyuncunun kendi sırası kişiye özel olduğundan o yol canlı kalır.
  const board = userId !== null
    ? await getLeaderboard(getDb(), { date, difficulty, userId })
    : date === today
      ? await guestLeaderboardToday(date, difficulty)
      : await guestLeaderboardPast(date, difficulty);

  // Bu bölümü henüz bitirmemiş oyuncuya doğrudan oynama çağrısı gösterilir:
  // sıralamaya bakmanın en doğal devamı "ben de deneyeyim"dir, oysa oyuncu
  // bunun için ana sayfaya geri dönmek zorunda kalıyordu. Üye olmayanda da
  // görünür — /play girişi zorunlu kıldığından bağlantı login'e taşır.
  // Oynanmışlık YALNIZCA tamamlanmışlığa bakar; yarım kalmış oturumda da
  // "devam et" anlamında çağrı görünmeye devam eder. Bu bilgi sıralama
  // sorgusuyla PARALEL çekiliyor (bkz. getLeaderboard) — ayrı bir tur değil.
  const completed = board?.meCompleted ?? false;

  const top = board?.top ?? [];
  const hasPodium = top.length >= 3;
  const dayHref = (n: number): string => `/leaderboard?date=${addDays(date, n)}&difficulty=${difficulty}`;
  const arrow = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.9rem] border border-[var(--line)] bg-[var(--paper-raised)]';

  return (
    <main className="page-enter mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 pb-16 pt-8 sm:pt-12 lg:grid-cols-[21rem_1fr] lg:gap-14">
      <AutoRefresh />
      {/* Solda "hangi gün, hangi bölüm"; masaüstünde liste uzadıkça yerinde kalır. */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <KineticTitle text="Sıralama" className="page-title" />
        <div className="rise mt-5 flex items-center gap-2" style={{ '--i': 1 } as React.CSSProperties}>
          {date > LAUNCH_DATE
            ? <Link href={dayHref(-1)} aria-label="Önceki gün" className={`${arrow} transition-colors hover:bg-[var(--row-hover)]`}><ChevronLeft aria-hidden className="h-5 w-5" /></Link>
            : <span aria-hidden className={`${arrow} opacity-40`}><ChevronLeft className="h-5 w-5" /></span>}
          {/* Tarih etiketi takvimi açar: geçmişe gitmek günde bir tık değil, iki tık. */}
          <div className="flex min-w-0 flex-1 justify-center">
            <DateJump selected={date} today={today}
              hrefPattern={`/leaderboard?date={date}&difficulty=${difficulty}`}
              label={
                <span className="text-center">
                  <span className="block font-semibold leading-tight">{formatTrtDate(date)}</span>
                  <span className="block text-sm text-[var(--ink-soft)]">
                    {date === today ? 'Bugün' : formatTrtWeekday(date)}
                  </span>
                </span>
              } />
          </div>
          {date < today
            ? <Link href={dayHref(1)} aria-label="Sonraki gün" className={`${arrow} transition-colors hover:bg-[var(--row-hover)]`}><ChevronRight aria-hidden className="h-5 w-5" /></Link>
            : <span aria-hidden className={`${arrow} opacity-40`}><ChevronRight className="h-5 w-5" /></span>}
        </div>
        <div className="rise mt-3" style={{ '--i': 2 } as React.CSSProperties}>
          <DifficultyTabs date={date} difficulty={difficulty} />
        </div>
        {board !== null && !completed && (
          <Link href={`/play/${date}/${difficulty}`} className="btn btn-primary rise mt-4 w-full" style={{ '--i': 3 } as React.CSSProperties}>
            <Play aria-hidden className="h-4 w-4 fill-current" /> {DIFFICULTY_LABELS[difficulty]} Bulmacayı Oyna
          </Link>
        )}
        {board?.me && (
          <p className="rise mt-4 flex items-baseline justify-between rounded-[1.4rem] bg-[var(--row-me)] px-5 py-4" style={{ '--i': 3 } as React.CSSProperties}>
            <span><span className="font-display text-3xl">{board.me.rank}.</span> sıradasın</span>
            <span className="font-mono font-semibold tabular-nums">{formatDuration(board.me.durationMs)}</span>
          </p>
        )}
        {board !== null && board.total > 0 && (
          <p className="mt-4 text-sm text-[var(--ink-soft)]">
            {board.total} oyuncu bitirdi.{date < today && ' Bu günün sıralaması kapandı.'}
          </p>
        )}
      </div>

      {board === null ? (
        <div className="panel grid-paper px-5 py-16 text-center">
          <p className="font-display text-2xl">Bu Gün İçin Bulmaca Yok</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/leaderboard" className="btn btn-primary">Bugünün Sıralaması</Link>
            <Link href="/archive" className="btn btn-secondary">Arşive Git</Link>
          </div>
        </div>
      ) : (
        // Anahtar gün + zorluk: sekme değişince satırlar yeniden dizilir.
        <div key={`${date}:${difficulty}`} className="min-w-0">
          {hasPodium && (
            <div className="panel grid-paper overflow-hidden px-3 pt-7 sm:px-10 sm:pt-9">
              <Podium rows={top} myUsername={session?.user?.name} />
            </div>
          )}
          {(!hasPodium || top.length > 3) && (
            <div className={hasPodium ? 'mt-3 md:mt-4' : ''}>
              <LeaderboardTable rows={hasPodium ? top.slice(3) : top} myUsername={session?.user?.name} isToday={date === today} />
            </div>
          )}
        </div>
      )}
    </main>
  );
}
