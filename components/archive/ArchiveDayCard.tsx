import Link from 'next/link';
import { Check, Trophy } from 'lucide-react';
import { GridShape } from '@/components/ui/GridShape';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { formatDuration } from '@/lib/share';
import { trUpper } from '@/lib/tr';
import { DIFFICULTIES, type Difficulty } from '@/lib/types';

const PANEL: Record<Difficulty, string> = {
  easy: 'bg-[var(--diff-easy-soft)]',
  medium: 'bg-[var(--diff-medium-soft)]',
  hard: 'bg-[var(--diff-hard-soft)]',
};

// Arşiv kartı = bir gün. Üstte takvim yaprağı gibi büyük gün sayısı, altında o
// günün üç GERÇEK ızgarası yan yana. Çözülen ızgara yeşile döner; üçü de
// bittiyse köşeye hafif eğik bir mühür basılır.
export function ArchiveDayCard({
  date, dayNumber, weekday, monthName, shapes, doneMs, highlighted = false,
}: {
  date: string; dayNumber: string; weekday: string; monthName: string;
  shapes: Map<string, boolean[][]>; doneMs: Map<string, number | null>;
  /** Takvimden seçilerek gelinen gün: halka ile işaretlenir ve #gun-… ile
   *  tarayıcı buraya kaydırır (JS kapalıyken de çalışır). */
  highlighted?: boolean;
}) {
  const allDone = DIFFICULTIES.every((d) => doneMs.has(`${date}:${d}`));

  return (
    <section id={`gun-${date}`}
      className={`relative scroll-mt-20 rounded-[1.4rem] border bg-[var(--paper-raised)] p-3 ${
        highlighted
          ? 'border-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--paper)]'
          : 'border-[var(--line)]'
      }`}>
      <header className="flex items-center gap-3 px-1.5 pb-3 pt-1">
        <span className="font-display text-5xl font-semibold leading-none tracking-tight">{dayNumber}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold leading-tight">{monthName}</span>
          <span className="block text-sm text-[var(--ink-soft)]">{weekday}</span>
        </span>
        {allDone && (
          // Dekoratif: "çözüldü" bilgisi zaten aşağıdaki bağlantılarda okunuyor.
          <span aria-hidden
            className="stamp hidden -rotate-[7deg] select-none rounded-md border-2 border-[color:color-mix(in_srgb,var(--correct)_45%,transparent)] px-1.5 py-0.5 font-display text-xs font-bold tracking-[0.04em] text-[var(--correct)] min-[360px]:block">
            {trUpper('Tamam')}
          </span>
        )}
        <Link href={`/leaderboard?date=${date}&difficulty=easy`} aria-label={`${dayNumber} ${monthName} sıralaması`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.9rem] text-[var(--ink-soft)] transition-colors hover:bg-[var(--row-hover)] hover:text-[var(--ink)]">
          <Trophy aria-hidden className="h-[18px] w-[18px]" />
        </Link>
      </header>

      <div className="grid grid-cols-3 gap-2">
        {DIFFICULTIES.map((d) => {
          const key = `${date}:${d}`;
          const isDone = doneMs.has(key);
          const ms = doneMs.get(key) ?? null;
          const black = shapes.get(key);
          return (
            <Link key={d} href={`/play/${date}/${d}`}
              className="group block rounded-xl pb-1 text-center"
              aria-label={`${dayNumber} ${monthName} ${DIFFICULTY_LABELS[d]}${isDone ? ', çözüldü' : ''}`}>
              <span className={`flex aspect-square items-center justify-center rounded-xl ring-inset ring-[var(--accent)] transition-shadow duration-200 group-hover:ring-2 ${isDone ? 'bg-[var(--correct-soft)]' : PANEL[d]}`}>
                {black && <GridShape black={black} difficulty={d} solved={isDone} className="w-[72%] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-110" />}
              </span>
              <span className="mt-2 block text-sm font-semibold leading-tight">{DIFFICULTY_LABELS[d]}</span>
              <span className={`flex h-5 items-center justify-center gap-1 text-xs ${isDone ? 'font-semibold text-[var(--correct)]' : 'text-[var(--ink-soft)] group-hover:text-[var(--accent)]'}`}>
                {isDone
                  ? <><Check aria-hidden className="h-3 w-3" strokeWidth={3} />{ms !== null && <span className="font-mono tabular-nums">{formatDuration(ms)}</span>}</>
                  : 'Oyna'}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
