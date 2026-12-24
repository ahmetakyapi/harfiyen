import { Check } from 'lucide-react';
import { TR_WEEKDAY_SHORT, formatTrtDate, weekdayIndex } from '@/lib/date';

// Son yedi gün, yedi bulmaca hücresi. Doluluk o gün bitirilen bölüm sayısıdır;
// üçü de bittiyse hücre oyundaki doğru kelime gibi yeşile döner.
export function WeekStrip({ days, today }: {
  days: { date: string; done: number }[]; today: string;
}) {
  return (
    <ol className="grid grid-cols-7 gap-1.5 sm:gap-2">
      {days.map(({ date, done }, i) => {
        const full = done >= 3;
        return (
          <li key={date} className="text-center">
            <span className={`week-cell relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-lg border font-mono text-sm font-semibold tabular-nums ${
              full ? 'border-transparent bg-[var(--correct)] text-[var(--paper)]'
                : done > 0 ? 'border-transparent bg-[var(--correct-soft)] text-[var(--correct)]'
                  : 'border-[var(--line)] bg-[var(--paper)] text-[var(--ink-soft)]'
            } ${date === today ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--paper-raised)]' : ''}`}
              style={{ '--i': i } as React.CSSProperties}>
              <span className="sr-only">{formatTrtDate(date)}: 3 bulmacadan {done} tanesi bitti</span>
              <span aria-hidden>{full ? <Check className="h-4 w-4" strokeWidth={3} /> : done > 0 ? `${done}/3` : ''}</span>
            </span>
            <span aria-hidden className={`mt-1.5 block text-xs ${date === today ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-soft)]'}`}>
              {TR_WEEKDAY_SHORT[weekdayIndex(date)]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
