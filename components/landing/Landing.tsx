import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Countdown } from '@/components/home/Countdown';
import { TypeScene } from '@/components/howto/Scenes';
import { KineticTitle } from '@/components/motion/KineticTitle';
import { GridShape } from '@/components/ui/GridShape';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';
import { DemoBoard } from './DemoBoard';

export type HomePuzzle = {
  difficulty: Difficulty; size: number; wordCount: number; black: boolean[][];
};

const css = (i: number): React.CSSProperties => ({ '--i': i } as React.CSSProperties);

// Üye olmayan ziyaretçinin ana sayfası. Dört an: oyunun kendisi, bugünün üç
// bulmacası, tek kural, sıradaki bulmacaya kalan süre. Veriler gerçektir ve
// önbellekten gelir (lib/guestCache.ts): ziyaret Neon'u uyandırmaz.
export function Landing({ today, puzzles }: { today: string; puzzles: HomePuzzle[] }) {
  const register = `/register?next=/play/${today}/easy`;
  const daily = DIFFICULTIES.flatMap((d) => puzzles.find((p) => p.difficulty === d) ?? []);

  return (
    <main className="mx-auto max-w-6xl px-4">
      <section className="grid grid-cols-1 items-center gap-10 pb-20 pt-8 sm:pt-14 lg:grid-cols-[1fr_25rem] lg:gap-24 lg:pb-36 lg:pt-16">
        <div>
          <KineticTitle text="Her Gün Üç Yeni Bulmaca"
            className="font-display-flourish max-w-[12ch] font-display text-[2.9rem] leading-[1.03] tracking-[-0.03em] sm:text-6xl lg:text-[5rem]" />
          <p className="rise mt-5 max-w-[32ch] text-lg leading-relaxed text-[var(--ink-soft)] sm:text-xl" style={css(3)}>
            Sabah 09:00’da herkes aynı Türkçe kare bulmacayı açar. En hızlı çözen sıralamanın başına geçer.
          </p>
          <div className="rise mt-8 flex flex-wrap items-center gap-2" style={css(4)}>
            <Link href={register} className="btn btn-primary text-base">Üye Ol</Link>
            <Link href="/how-to-play" className="btn btn-quiet text-base">Nasıl Oynanır?</Link>
          </div>
        </div>
        <div className="board-drop mx-auto w-full max-w-[25rem]">
          <DemoBoard playHref={register} />
        </div>
      </section>

      {/* Üç ızgaranın kareleri AYNI boydadır (sütunlar 6:8:10 paylaşır), bu
          yüzden zorluk kendiliğinden görünür: bulmaca büyür. */}
      {daily.length > 0 && (
        <section className="pb-24 lg:pb-40">
          <h2 className="section-title reveal">Bugünün Bulmacaları</h2>
          <ul className="mt-8 grid items-end gap-4 sm:gap-10 lg:mt-12 lg:gap-20"
            style={{ gridTemplateColumns: daily.map((p) => `minmax(0, ${p.size}fr)`).join(' ') }}>
            {daily.map((p) => (
              <li key={p.difficulty} className="reveal">
                <Link href={`/register?next=/play/${today}/${p.difficulty}`} className="group block">
                  <GridShape black={p.black} wave className="block w-full" />
                  <span className="mt-3 block font-display text-xl leading-tight group-hover:text-[var(--accent)] sm:mt-4 sm:text-3xl">{DIFFICULTY_LABELS[p.difficulty]}</span>
                  <span className="block text-sm text-[var(--ink-soft)] sm:text-base">{Number(p.wordCount)} kelime</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="reveal pb-24 text-center lg:pb-40">
        <TypeScene size="clamp(2.3rem, 9.6vw, 5.4rem)" />
        <h2 className="section-title mt-10 lg:mt-14">Doğru Kelime Yeşile Döner</h2>
        <p className="mx-auto mt-3 max-w-[40ch] text-lg leading-relaxed text-[var(--ink-soft)]">
          Onu kesen kelimelere de hazır harf bırakır. Yanlış kelime kendiliğinden boşalır.
        </p>
      </section>

      <section className="reveal flex flex-col gap-8 border-t border-[var(--line)] pb-20 pt-12 sm:flex-row sm:items-end sm:justify-between lg:pb-28 lg:pt-16">
        <div>
          <h2 className="text-lg text-[var(--ink-soft)]">Yeni Bulmacalara Kalan Süre</h2>
          <p className="mt-1 text-[3.2rem] font-semibold leading-none tracking-tight sm:text-7xl"><Countdown /></p>
        </div>
        <Link href={register} className="btn btn-primary self-start text-base sm:self-auto">
          Üye Ol <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
