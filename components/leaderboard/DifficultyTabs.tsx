'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';

// Zorluk sekmeleri. Etkin sekmenin zemini sekmeler arasında KAYAR (layoutId):
// sayfa sunucuda yeniden render edilse de bu bileşen ağaçta aynı yerde
// kaldığı için framer-motion eski konumdan yenisine geçişi çizer.
const PILL: Record<Difficulty, string> = {
  easy: 'bg-[var(--diff-easy-soft)]',
  medium: 'bg-[var(--diff-medium-soft)]',
  hard: 'bg-[var(--diff-hard-soft)]',
};

export function DifficultyTabs({ date, difficulty }: { date: string; difficulty: Difficulty }) {
  return (
    <nav aria-label="Zorluk" className="grid grid-cols-3 gap-1 rounded-[0.9rem] border border-[var(--line)] bg-[var(--paper-raised)] p-1">
      {DIFFICULTIES.map((d) => {
        const active = d === difficulty;
        return (
          <Link key={d} href={`/leaderboard?date=${date}&difficulty=${d}`}
            aria-current={active ? 'page' : undefined}
            className={`relative flex min-h-11 items-center justify-center rounded-[0.65rem] text-sm font-semibold transition-colors ${
              active ? 'text-[var(--ink)]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}>
            {active && (
              <motion.span layoutId="difficulty-tab" aria-hidden
                className={`absolute inset-0 rounded-[0.65rem] ${PILL[d]}`}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
            )}
            <span className="relative">{DIFFICULTY_LABELS[d]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
