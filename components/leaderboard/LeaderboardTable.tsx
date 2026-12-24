import Link from 'next/link';
import { Lightbulb } from 'lucide-react';
import { formatDuration } from '@/lib/share';
import type { LeaderboardRow } from '@/lib/game/leaderboard';

const ROW = 'flex min-h-12 items-center gap-4 rounded-[0.9rem] px-3 sm:px-4';

// Sıra, ad, süre. İlk üç yalnızca daha büyük sıra numarasıyla ayrılır;
// oyuncunun kendi satırı renklidir, listede tek renk odur.
export function LeaderboardTable({ rows, myUsername, me }: {
  rows: LeaderboardRow[]; myUsername?: string | null;
  /** Oyuncu listelenen ilk 100'ün dışındaysa kendi satırı en alta eklenir. */
  me: { rank: number; durationMs: number } | null;
}) {
  return (
    <ol>
      {rows.map((r, i) => {
        const isMe = r.username === myUsername;
        const lead = r.rank <= 3;
        return (
          <li key={r.rank} style={{ '--i': i } as React.CSSProperties}
            className={`${i < 12 ? 'row-in' : ''} ${ROW} ${isMe ? 'bg-[var(--row-me)]' : ''}`}>
            <span className={`w-9 shrink-0 text-center font-display tabular-nums ${lead ? 'text-2xl font-semibold' : 'text-lg text-[var(--ink-soft)]'}`}>{r.rank}</span>
            <Link href={`/profile/${r.username}`}
              className={`min-w-0 flex-1 truncate py-2 hover:underline ${lead || isMe ? 'font-semibold' : ''}`}>
              {r.username}{isMe && <span className="font-normal text-[var(--ink-soft)]"> (sen)</span>}
            </Link>
            {r.hintCount > 0 && (
              <span className="flex items-center gap-0.5 text-sm text-[var(--ink-soft)]" title={`${r.hintCount} harf açıldı`}>
                <Lightbulb aria-hidden className="h-3.5 w-3.5" />{r.hintCount}<span className="sr-only"> harf açıldı</span>
              </span>
            )}
            <span className={`font-mono tabular-nums ${lead || isMe ? 'font-semibold' : ''}`}>{formatDuration(r.durationMs)}</span>
          </li>
        );
      })}
      {me && (
        <li className={`${ROW} mt-4 bg-[var(--row-me)]`}>
          <span className="w-9 shrink-0 text-center font-display text-lg tabular-nums">{me.rank}</span>
          <span className="min-w-0 flex-1 truncate font-semibold">{myUsername} <span className="font-normal text-[var(--ink-soft)]">(sen)</span></span>
          <span className="font-mono font-semibold tabular-nums">{formatDuration(me.durationMs)}</span>
        </li>
      )}
    </ol>
  );
}
