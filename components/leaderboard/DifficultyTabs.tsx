'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';

// Zorluk sekmeleri. Etkin sekmenin zemini sekmeler arasında KAYAR (layoutId):
// sayfa sunucuda yeniden render edilse de bu bileşen ağaçta aynı yerde
// kaldığı için framer-motion eski konumdan yenisine geçişi çizer.
export function DifficultyTabs({ date, difficulty }: { date: string; difficulty: Difficulty }) {
  return (
    <nav aria-label="Zorluk" className="grid grid-cols-3 rounded-[0.9rem] bg-[color:color-mix(in_srgb,var(--line)_45%,transparent)] p-1">
      {DIFFICULTIES.map((d) => {
        const active = d === difficulty;
        return (
          <Link key={d} href={`/leaderboard?date=${date}&difficulty=${d}`}
            aria-current={active ? 'page' : undefined}
            className={`relative flex min-h-10 items-center justify-center rounded-[0.65rem] px-6 font-semibold transition-colors ${
              active ? 'text-[var(--ink)]' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}>
            {active && (
              <motion.span layoutId="difficulty-tab" aria-hidden
                className="absolute inset-0 rounded-[0.65rem] bg-[var(--cell)]"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
            )}
            <span className="relative">{DIFFICULTY_LABELS[d]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
