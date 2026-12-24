import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Countdown } from '@/components/home/Countdown';
import { DailyCard } from '@/components/home/DailyCard';
import { WeekStrip } from '@/components/home/WeekStrip';
import { CrossScene, HintScene, TypeScene, WrongScene } from '@/components/howto/Scenes';
import { SceneTile } from '@/components/howto/SceneTile';
import { Podium } from '@/components/leaderboard/Podium';
import { KineticTitle } from '@/components/motion/KineticTitle';
import { GridShape } from '@/components/ui/GridShape';
import { LAUNCH_DATE, TR_WEEKDAY_LONG, addDays, formatTrtDate, formatTrtDayMonth, weekdayIndex } from '@/lib/date';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import type { LeaderboardRow } from '@/lib/game/leaderboard';
import { guestDayShapes, guestLeaderboardPast } from '@/lib/guestCache';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';
import { DemoBoard } from './DemoBoard';

export type HomePuzzle = {
  difficulty: Difficulty; size: number; wordCount: number; black: boolean[][];
};

const SHOWCASE_DAYS = 7;

/** Dünün ilk üçü: en zor bölümden başlayıp üç kişinin bitirdiği ilk tabloyu al. */
async function yesterdayPodium(date: string): Promise<{ difficulty: Difficulty; rows: LeaderboardRow[] } | null> {
  if (date < LAUNCH_DATE) return null;
  const boards = await Promise.all((['hard', 'medium', 'easy'] as const).map(async (difficulty) => ({
    difficulty, rows: (await guestLeaderboardPast(date, difficulty))?.top.slice(0, 3) ?? [],
  })));
  return boards.find((b) => b.rows.length === 3) ?? null;
}

// Üye olmayan ziyaretçinin ana sayfası. Buradaki her veri gerçektir ve
// önbellekten gelir (lib/guestCache.ts): ziyaret Neon'u uyandırmaz.
export async function Landing({ today, puzzles }: { today: string; puzzles: HomePuzzle[] }) {
  const pastDays = Array.from({ length: SHOWCASE_DAYS }, (_, i) => addDays(today, -1 - i))
    .filter((d) => d >= LAUNCH_DATE);
  const [podium, shapes] = await Promise.all([
    yesterdayPodium(addDays(today, -1)), guestDayShapes(pastDays),
  ]);
  const showcase = pastDays.flatMap((date) => {
    const hard = shapes.find((s) => s.date === date && s.difficulty === 'hard');
    return hard ? [{ date, black: hard.black }] : [];
  });
  const register = `/register?next=/play/${today}/easy`;

  return (
    <main className="mx-auto max-w-6xl px-4">
      {/* Kahraman: solda söz, sağda oyunun kendisi. */}
      <section className="relative grid grid-cols-1 items-center gap-8 pb-14 pt-8 sm:pt-12 lg:grid-cols-[1.12fr_1fr] lg:gap-16 lg:pb-20 lg:pt-14">
        <span aria-hidden className="hero-grid" />
        <div className="relative">
          <KineticTitle text="Her Gün Üç Yeni Bulmaca"
            className="font-display-flourish font-display text-[2.9rem] leading-[1.03] tracking-[-0.03em] text-[var(--ink)] sm:text-6xl lg:text-[4.6rem]" />
          <p className="rise mt-5 max-w-[34ch] text-lg leading-relaxed text-[var(--ink-soft)] sm:text-xl" style={{ '--i': 3 } as React.CSSProperties}>
            Sabah 09:00’da herkes aynı Türkçe kare bulmacayı açar. En hızlı çözen sıralamanın başına geçer.
          </p>
          <div className="rise mt-7 flex flex-wrap gap-3" style={{ '--i': 4 } as React.CSSProperties}>
            <Link href={register} className="btn btn-primary text-base">
              Üye Ol <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
            <Link href="/how-to-play" className="btn btn-secondary text-base">Nasıl Oynanır?</Link>
          </div>
        </div>
        <div className="board-drop panel relative mx-auto w-full max-w-[27rem] p-3 shadow-[0_40px_80px_-50px_var(--shade)] sm:p-4 lg:mr-0">
          <DemoBoard playHref={register} />
        </div>
      </section>

      <section className="pb-20 lg:pb-28">
        <h2 className="section-title reveal">Bugünün Bulmacaları</h2>
        <p className="reveal mt-2 text-lg text-[var(--ink-soft)]">{formatTrtDate(today)}, {TR_WEEKDAY_LONG[weekdayIndex(today)]}</p>
        {puzzles.length === 0 ? (
          <p className="panel mt-7 px-6 py-10 text-center">Bugünün bulmacaları birazdan burada olacak.</p>
        ) : (
          // Sütunlar bulmacayla birlikte büyür: 6×6, 8×8, 10×10.
          <div className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-[5fr_6fr_7fr] md:gap-4">
            {DIFFICULTIES.map((d) => {
              const p = puzzles.find((x) => x.difficulty === d);
              return p && (
                <div key={d} className="reveal">
                  <DailyCard difficulty={d} size={p.size} wordCount={Number(p.wordCount)} black={p.black}
                    date={today} status="yeni" durationMs={null} locked />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="pb-20 lg:pb-28">
        <h2 className="section-title reveal max-w-[16ch]">İpucunu Oku, Harfleri Yerleştir</h2>
        <div className="mt-8 grid gap-3 md:grid-cols-3 md:gap-4">
          <SceneTile className="grid-paper md:col-span-2" title="Kelimeyi Yaz" scene={<TypeScene size="clamp(2.3rem, 10.4vw, 4.4rem)" />}>
            Doğru biten kelime yeşile döner, sıradaki ipucu kendiliğinden gelir.
          </SceneTile>
          <SceneTile className="bg-[var(--wash)] md:row-span-2" title="Kesişimlerden Yararlan" scene={<CrossScene size="clamp(2.5rem, 4.4vw, 3.5rem)" />}>
            Çözdüğün her kelime, onu kesen kelimelere hazır harf bırakır.
          </SceneTile>
          <SceneTile className="bg-[var(--paper-raised)]" title="Yanlıştan Korkma" scene={<WrongScene />}>
            Hatalı kelime sarsılır, kareleri kendiliğinden boşalır.
          </SceneTile>
          <SceneTile className="bg-[var(--diff-easy-soft)]" title="Takılınca Harf Aç" scene={<HintScene size="2.6rem" />}>
            Seçtiğin karenin harfi açılır, sürene 15 saniye eklenir.
          </SceneTile>
        </div>
      </section>

      <section className="reveal panel mb-20 grid items-end gap-10 overflow-hidden px-5 pt-9 sm:px-10 lg:mb-28 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-14 lg:pt-14">
        <div className="self-center lg:pb-14">
          <h2 className="section-title">{podium ? 'Dünün En Hızlıları' : 'Serin Bugün Başlasın'}</h2>
          <p className="mt-3 max-w-[38ch] text-lg leading-relaxed text-[var(--ink-soft)]">
            {podium
              ? `Dünkü ${DIFFICULTY_LABELS[podium.difficulty]} bulmacasını en kısa sürede bitirenler. Tablo her sabah yeniden kurulur.`
              : 'Her gün en az bir bulmaca bitir, serin bir gün daha uzasın. Üçünü de bitirdiğin gün yeşile döner.'}
          </p>
          <Link href="/leaderboard" className="btn btn-secondary mt-6">
            Sıralamayı Gör <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        </div>
        {podium
          ? <Podium rows={podium.rows} link={false} />
          : (
            <div className="self-center pb-9 lg:pb-14">
              <WeekStrip today={today} days={Array.from({ length: 7 }, (_, i) => ({ date: addDays(today, i), done: 0 }))} />
            </div>
          )}
      </section>

      {showcase.length > 0 && (
        <section className="pb-20 lg:pb-28">
          <h2 className="section-title reveal">Kaçırdığın Gün Arşivde</h2>
          <p className="reveal mt-2 max-w-[46ch] text-lg text-[var(--ink-soft)]">Eski bulmacaları istediğin zaman çöz. Bu oyunlar sıralamaya girmez.</p>
          <ul className="snap-strip -mx-4 mt-7 px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-7 lg:px-0">
            {showcase.map(({ date, black }) => (
              <li key={date}>
                <Link href="/archive" className="group block w-40 lg:w-auto">
                  <span className="grid-paper flex aspect-square items-center justify-center rounded-[1.4rem] border border-[var(--line)] bg-[var(--diff-hard-soft)]">
                    <GridShape black={black} difficulty="hard" wave className="w-[74%]" />
                  </span>
                  <span className="mt-3 block font-semibold">{formatTrtDayMonth(date)}</span>
                  <span className="block text-sm text-[var(--ink-soft)]">{TR_WEEKDAY_LONG[weekdayIndex(date)]}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/archive" className="btn btn-secondary mt-6">
            Arşive Git <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        </section>
      )}

      <section className="reveal grid-paper mb-16 rounded-[1.4rem] border border-[var(--line)] bg-[var(--wash)] px-5 py-14 text-center sm:py-20">
        <h2 className="text-lg font-medium text-[var(--ink-soft)] sm:text-xl">Yeni Bulmacalara Kalan Süre</h2>
        <p className="mt-2 text-[3.4rem] font-semibold leading-none tracking-tight sm:text-8xl"><Countdown /></p>
        <Link href={register} className="btn btn-primary mt-8 text-base">
          Üye Ol <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
