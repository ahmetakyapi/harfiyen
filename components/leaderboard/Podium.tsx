import { Lightbulb } from 'lucide-react';
import Link from 'next/link';
import { formatDuration } from '@/lib/share';
import type { LeaderboardRow } from '@/lib/game/leaderboard';

// İlk üç: 2-1-3 dizilişli basamaklar. Basamak yalnızca transform ile yükselir;
// ad ve süre basamağın üstünde durur ki dar telefonda da okunur kalsın.
const STEP: Record<number, { order: string; height: string; tone: string }> = {
  1: { order: 'order-2', height: 'h-32 sm:h-40', tone: 'bg-[var(--accent)] text-[var(--on-accent)]' },
  2: { order: 'order-1', height: 'h-24 sm:h-28', tone: 'bg-[var(--cell-word)] text-[var(--ink)]' },
  3: { order: 'order-3', height: 'h-16 sm:h-20', tone: 'bg-[var(--row-me)] text-[var(--ink)]' },
};
const RISE_ORDER: Record<number, number> = { 3: 0, 2: 1, 1: 2 };

export function Podium({ rows, myUsername, link = true }: {
  rows: LeaderboardRow[]; myUsername?: string | null;
  /** Açılış sayfasında adlar bağlantı değildir (ziyaretçi profile düşmesin). */
  link?: boolean;
}) {
  return (
    <ol className="grid grid-cols-3 items-end gap-2 sm:gap-3">
      {rows.slice(0, 3).map((r) => {
        const s = STEP[r.rank];
        const name = <span className="block truncate font-semibold">{r.username}</span>;
        return (
          <li key={r.rank} className={`min-w-0 text-center ${s.order}`} style={{ '--i': RISE_ORDER[r.rank] } as React.CSSProperties}>
            <div className="podium-face px-0.5 pb-3">
              <span aria-hidden className={`mx-auto mb-2 flex items-center justify-center rounded-full bg-[var(--tile-face)] font-display font-bold text-[var(--ladder-3-ink)] ring-2 ${
                r.rank === 1 ? 'h-14 w-14 text-2xl ring-[var(--accent)] sm:h-16 sm:w-16' : 'h-11 w-11 text-lg ring-[var(--cell-word)] sm:h-12 sm:w-12'
              }`}>
                {r.username.charAt(0).toLocaleUpperCase('tr-TR')}
              </span>
              {link ? <Link href={`/profile/${r.username}`} className="block rounded text-sm hover:underline sm:text-base">{name}</Link>
                : <span className="text-sm sm:text-base">{name}</span>}
              <span className="flex items-center justify-center gap-1.5 font-mono text-sm tabular-nums text-[var(--ink-soft)]">
                {formatDuration(r.durationMs)}
                {r.hintCount > 0 && (
                  <span className="flex items-center text-xs" title={`${r.hintCount} harf açıldı`}>
                    <Lightbulb aria-hidden className="h-3 w-3 text-[var(--flame)]" />{r.hintCount}<span className="sr-only"> harf açıldı</span>
                  </span>
                )}
              </span>
              {r.username === myUsername && (
                <span className="mt-1 inline-block rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-semibold text-[var(--on-accent)]">Sen</span>
              )}
            </div>
            <div className={`podium-step rounded-t-2xl ${s.height} ${s.tone}`}>
              <span className="block pt-2 font-display text-4xl font-semibold leading-none sm:text-5xl">{r.rank}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
