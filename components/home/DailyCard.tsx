import Link from 'next/link';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { Tilt } from '@/components/motion/Tilt';
import { GridShape } from '@/components/ui/GridShape';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { formatDuration } from '@/lib/share';
import type { Difficulty } from '@/lib/types';

const BLURB: Record<Difficulty, string> = {
  easy: 'Isınma Turu', medium: 'Kahve Molası', hard: 'Günün Sınavı',
};
const PANEL: Record<Difficulty, string> = {
  easy: 'bg-[var(--diff-easy-soft)]',
  medium: 'bg-[var(--diff-medium-soft)]',
  hard: 'bg-[var(--diff-hard-soft)]',
};
// Siluetin boyu zorlukla büyür: 6×6 küçük, 10×10 paneli doldurur.
const SHAPE: Record<Difficulty, string> = {
  easy: 'w-11 md:w-[7.5rem]', medium: 'w-[3.4rem] md:w-[9rem]', hard: 'w-16 md:w-[10.5rem]',
};

export function DailyCard({ difficulty, size, wordCount, black, date, status, durationMs, locked = false }: {
  difficulty: Difficulty; size: number; wordCount: number; black: boolean[][]; date: string;
  status: 'yeni' | 'devam' | 'bitti'; durationMs: number | null;
  /** Üye olmayan ziyaretçi: kart üyeliğe götürür ve bunu ÖNCEDEN söyler. */
  locked?: boolean;
}) {
  const done = !locked && status === 'bitti';
  const play = `/play/${date}/${difficulty}`;
  return (
    // Telefonda yatay satır, masaüstünde dikey poster: aynı işaretleme.
    <Tilt className="h-full">
      <Link href={locked ? `/register?next=${play}` : play}
        className="group flex h-full items-center gap-4 overflow-hidden rounded-[1.4rem] border border-[var(--line)] bg-[var(--paper-raised)] p-2.5 shadow-[0_18px_44px_-34px_var(--shade)] transition-[border-color,box-shadow] duration-300 hover:border-[color:color-mix(in_srgb,var(--accent)_55%,var(--line))] hover:shadow-[0_26px_54px_-30px_var(--shade)] md:flex-col md:items-stretch md:gap-0 md:p-3">
        <span className={`grid-paper flex h-[5.25rem] w-[5.25rem] shrink-0 items-center justify-center rounded-[1rem] md:h-52 md:w-full ${done ? 'bg-[var(--correct-soft)]' : PANEL[difficulty]}`}>
          <GridShape black={black} difficulty={difficulty} solved={done} wave className={SHAPE[difficulty]} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col md:px-2 md:pb-1.5 md:pt-4">
          <span className="flex items-baseline justify-between gap-2">
            <span className="font-display text-[1.6rem] leading-tight md:text-3xl">{DIFFICULTY_LABELS[difficulty]}</span>
            <span className="hidden font-mono text-sm font-semibold tabular-nums text-[var(--ink-soft)] md:inline">{size}×{size}</span>
          </span>
          <span className="mt-0.5 text-sm text-[var(--ink-soft)] md:text-base">
            <span className="block md:inline">{BLURB[difficulty]}<span className="hidden md:inline">, </span></span>
            <span className="block md:inline">{wordCount} kelime</span>
          </span>
        </span>
        <span className="shrink-0 pr-1.5 md:mt-3 md:px-2 md:pb-1.5">
          {done ? (
            <span className="flex min-h-11 items-center gap-1.5 rounded-[0.9rem] bg-[var(--correct-soft)] px-3 font-mono text-sm font-semibold tabular-nums text-[var(--correct)] md:justify-center">
              <Check aria-label="Çözüldü" className="h-4 w-4" strokeWidth={3} />
              {durationMs !== null && formatDuration(durationMs)}
            </span>
          ) : (
            <span className={`btn btn-sm md:w-full ${status === 'devam' && !locked ? 'btn-primary' : 'btn-secondary'} group-hover:border-transparent group-hover:bg-[var(--accent)] group-hover:text-[var(--on-accent)]`}>
              {locked && <Lock aria-label="Üyelik gerekir" className="h-4 w-4" />}
              {!locked && status === 'devam' ? 'Devam Et' : 'Oyna'}
              {!locked && <ArrowRight aria-hidden className="btn-arrow h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </span>
          )}
        </span>
      </Link>
    </Tilt>
  );
}
