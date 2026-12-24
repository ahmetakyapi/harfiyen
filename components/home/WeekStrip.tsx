import { TR_WEEKDAY_SHORT, formatTrtDate, weekdayIndex } from '@/lib/date';

// Son yedi gün, yedi bulmaca karesi: boş, başlanmış (açık yeşil), üçü de
// bitmiş (dolu yeşil).
export function WeekStrip({ days, today }: {
  days: { date: string; done: number }[]; today: string;
}) {
  return (
    <ol className="grid grid-cols-7 gap-1.5 sm:gap-2">
      {days.map(({ date, done }) => (
        <li key={date} className="text-center">
          <span className={`block h-9 rounded-[4px] sm:h-10 ${
            done >= 3 ? 'bg-[var(--correct)]'
              : done > 0 ? 'bg-[color:color-mix(in_srgb,var(--correct)_38%,var(--paper))]'
                : 'bg-[color:color-mix(in_srgb,var(--line)_55%,transparent)]'
          }`}>
            <span className="sr-only">{formatTrtDate(date)}: 3 bulmacadan {done} tanesi bitti</span>
          </span>
          <span aria-hidden className={`mt-1.5 block text-sm ${date === today ? 'font-semibold' : 'text-[var(--ink-soft)]'}`}>
            {date === today ? 'Bugün' : TR_WEEKDAY_SHORT[weekdayIndex(date)]}
          </span>
        </li>
      ))}
    </ol>
  );
}
