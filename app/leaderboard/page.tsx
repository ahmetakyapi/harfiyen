import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { auth } from '@/lib/auth';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { LAUNCH_DATE, addDays, formatTrtDate, gameDay } from '@/lib/date';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { getDb } from '@/lib/db';
import { getLeaderboard } from '@/lib/game/leaderboard';
import { guestLeaderboardPast, guestLeaderboardToday } from '@/lib/guestCache';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';
import { DateJump } from '@/components/calendar/DateJump';
import { DifficultyTabs } from '@/components/leaderboard/DifficultyTabs';
import { LeaderboardTable } from '@/components/leaderboard/LeaderboardTable';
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
  const me = board?.me ?? null;
  const dayHref = (n: number): string => `/leaderboard?date=${addDays(date, n)}&difficulty=${difficulty}`;
  const arrow = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.9rem]';

  return (
    <main className="page-enter mx-auto max-w-2xl px-4 pb-20 pt-8 sm:pt-14">
      <AutoRefresh />
      <KineticTitle text="Sıralama" className="page-title" />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DifficultyTabs date={date} difficulty={difficulty} />
        <div className="flex items-center justify-between">
          {date > LAUNCH_DATE
            ? <Link href={dayHref(-1)} aria-label="Önceki gün" className={`${arrow} transition-colors hover:bg-[var(--row-hover)]`}><ChevronLeft aria-hidden className="h-5 w-5" /></Link>
            : <span aria-hidden className={`${arrow} opacity-30`}><ChevronLeft className="h-5 w-5" /></span>}
          {/* Tarih etiketi takvimi açar: geçmişe gitmek günde bir tık değil, iki tık. */}
          <DateJump selected={date} today={today}
            hrefPattern={`/leaderboard?date={date}&difficulty=${difficulty}`}
            label={<span className="font-semibold">{date === today ? 'Bugün' : formatTrtDate(date)}</span>} />
          {date < today
            ? <Link href={dayHref(1)} aria-label="Sonraki gün" className={`${arrow} transition-colors hover:bg-[var(--row-hover)]`}><ChevronRight aria-hidden className="h-5 w-5" /></Link>
            : <span aria-hidden className={`${arrow} opacity-30`}><ChevronRight className="h-5 w-5" /></span>}
        </div>
      </div>

      {board === null ? (
        <div className="py-20 text-center">
          <p className="font-display text-2xl">Bu Gün İçin Bulmaca Yok</p>
          <Link href="/leaderboard" className="btn btn-primary mt-6">Bugünün Sıralaması</Link>
        </div>
      ) : (
        // Anahtar gün + zorluk: sekme değişince satırlar yeniden dizilir.
        <div key={`${date}:${difficulty}`} className="mt-8">
          {top.length > 0
            ? <LeaderboardTable rows={top} myUsername={session?.user?.name}
                me={me && me.rank > top.length ? me : null} />
            : (
              <div className="py-12 text-center">
                <p className="font-display text-2xl">{date === today ? 'Bugün Henüz Kimse Bitirmedi' : 'O Gün Kimse Bitirmedi'}</p>
                <p className="mt-2 text-[var(--ink-soft)]">
                  {date === today ? 'İlk bitirenin adı en üste yazılır.' : 'Bulmacayı yine çözebilirsin ama süren sıralamaya girmez.'}
                </p>
              </div>
            )}
          {!completed && (
            <p className="mt-8 text-center">
              <Link href={`/play/${date}/${difficulty}`} className="btn btn-primary">
                {DIFFICULTY_LABELS[difficulty]} Bulmacayı Oyna
              </Link>
            </p>
          )}
        </div>
      )}
    </main>
  );
}
