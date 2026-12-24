import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { GridShape } from '@/components/ui/GridShape';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { formatDuration } from '@/lib/share';
import type { Difficulty } from '@/lib/types';

export type Daily = {
  difficulty: Difficulty; size: number; wordCount: number; black: boolean[][]; href: string;
  status: 'yeni' | 'devam' | 'bitti'; durationMs: number | null;
};

/** Sıradaki bulmaca: ana sayfanın tek kartı ve tek dolu düğmesi. */
export function NextPuzzle({ puzzle: p }: { puzzle: Daily }) {
  return (
    <Link href={p.href} className="group panel grid grid-cols-[8.5rem_1fr] items-center gap-5 p-5 sm:grid-cols-[16rem_1fr] sm:gap-x-10 sm:gap-y-6 sm:p-8">
      <GridShape black={p.black} wave className="w-full sm:row-span-2" />
      <span className="sm:self-end">
        <span className="section-title block">{DIFFICULTY_LABELS[p.difficulty]}</span>
        <span className="mt-1 block text-[var(--ink-soft)] sm:text-lg">{p.size}×{p.size}, {p.wordCount} kelime</span>
      </span>
      <span className="btn btn-primary col-span-2 text-base sm:col-span-1 sm:self-start sm:justify-self-start sm:px-8">
          {p.status === 'devam' ? 'Devam Et' : 'Oyna'} <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
      </span>
    </Link>
  );
}

/** Günün öbür bulmacaları: ad, boy ve durum tek satırda. */
export function PuzzleRow({ puzzle: p }: { puzzle: Daily }) {
  return (
    <Link href={p.href}
      className="group flex min-h-16 items-center gap-4 rounded-[0.9rem] px-3 transition-colors hover:bg-[var(--row-hover)] sm:px-4">
      <GridShape black={p.black} solved={p.status === 'bitti'} className="w-9 shrink-0" />
      <span className="flex-1">
        <span className="block font-semibold leading-tight">{DIFFICULTY_LABELS[p.difficulty]}</span>
        <span className="block text-sm text-[var(--ink-soft)]">{p.size}×{p.size}, {p.wordCount} kelime</span>
      </span>
      {p.status === 'bitti' ? (
        <span className="flex items-center gap-1.5 font-mono font-semibold tabular-nums text-[var(--correct)]">
          <Check aria-label="Çözüldü" className="h-4 w-4" strokeWidth={3} />
          {p.durationMs !== null && formatDuration(p.durationMs)}
        </span>
      ) : (
        <span className="font-semibold text-[var(--accent)]">{p.status === 'devam' ? 'Devam Et' : 'Oyna'}</span>
      )}
    </Link>
  );
}
