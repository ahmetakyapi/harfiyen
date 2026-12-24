import Link from 'next/link';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { DateJump } from '@/components/calendar/DateJump';
import { KineticTitle } from '@/components/motion/KineticTitle';
import {
  formatTrtDayMonth, formatTrtDayNumber, formatTrtMonth, formatTrtWeekday, monthOf, TR_WEEKDAY_SHORT, weekdayIndex,
} from '@/lib/date';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { formatDuration } from '@/lib/share';
import { DIFFICULTIES } from '@/lib/types';

const ROW = 'grid grid-cols-[1fr_repeat(3,3.5rem)] min-[360px]:grid-cols-[1fr_repeat(3,3.9rem)] items-center sm:grid-cols-[1fr_repeat(3,7rem)]';

// Arşiv tek bir çizelgedir: satır gün, sütun zorluk. Her hücre doğrudan oyunu
// açar: çözülmüş olan soluk süresini, oynanmamış olan boş bir bulmaca karesini
// gösterir. Hücreye "Oyna" yazılmaz, misafirde sayfa boyu tekrar ediyordu.
// Görsel katman veriden ayrıdır, sayfa yalnızca sorgu atar.
export function ArchiveGallery({
  dates, doneMs, page, pageCount, today, highlight, latest,
}: {
  dates: string[];
  doneMs: Map<string, number | null>;
  page: number; pageCount: number;
  /** Oyun günü: takvimde bundan sonrası "henüz yayınlanmadı". */
  today: string;
  /** Takvimden seçilerek gelinen gün: satırı işaretlenir. */
  highlight: string | null;
  /** Arşivin en yeni günü: takvim bu güne kadar seçilebilir. */
  latest: string;
}) {
  const pageHref = (p: number): string => (p <= 1 ? '/archive' : `/archive?sayfa=${p}`);
  const months = [...new Set(dates.map(monthOf))];

  return (
    <>
      <header>
        <div className="flex items-center justify-between gap-4">
          <KineticTitle text="Arşiv" className="page-title" />
          {/* Sayfa sayfa ay öncesine gitmek onlarca tık ediyordu. */}
          {dates.length > 0 && (
            <div className="-mr-3 shrink-0 text-[var(--accent)]">
              <DateJump selected={highlight ?? latest} today={today} maxSelectable={latest}
                hrefPattern="/archive?gun={date}#gun-{date}"
                label={<span className="font-semibold">Güne Git</span>} />
            </div>
          )}
        </div>
        <p className="rise mt-2 text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
          Boş kareye dokun, o bulmacayı oyna. Sıralamaya girmez.
        </p>
      </header>
      {highlight && !dates.includes(highlight) && (
        <p role="status" className="mt-4 text-[var(--ink-soft)]">
          {formatTrtDayMonth(highlight)} için bulmaca yok. En yakın günler aşağıda.
        </p>
      )}

      {dates.length === 0 && (
        <div className="py-20 text-center">
          <p className="font-display text-2xl">Arşiv Henüz Boş</p>
          <p className="mt-2 text-[var(--ink-soft)]">Bugünün bulmacaları yarın sabah buraya taşınır.</p>
          <Link href="/" className="btn btn-primary mt-6">Bugünün Bulmacaları</Link>
        </div>
      )}

      {months.map((month, m) => (
        <section key={month} className="mt-10">
          <div className={`${ROW} px-3 pb-2 sm:px-4`}>
            <h2 className="whitespace-nowrap font-display text-lg sm:text-2xl">{formatTrtMonth(`${month}-01`)}</h2>
            {m === 0 && DIFFICULTIES.map((d) => (
              <span key={d} aria-hidden className="text-center text-sm text-[var(--ink-soft)]">{DIFFICULTY_LABELS[d]}</span>
            ))}
          </div>
          <ul>
            {dates.filter((date) => monthOf(date) === month).map((date) => (
              <li key={date} id={`gun-${date}`}
                className={`${ROW} min-h-14 scroll-mt-24 rounded-[0.9rem] px-3 sm:px-4 ${date === highlight ? 'bg-[var(--row-me)]' : ''}`}>
                <span className="flex min-w-0 items-baseline gap-2.5">
                  <span className="w-7 shrink-0 font-display text-2xl font-semibold tabular-nums">{formatTrtDayNumber(date)}</span>
                  <span className="text-[var(--ink-soft)] max-[359px]:hidden">{formatTrtWeekday(date)}</span>
                  <span aria-hidden className="text-[var(--ink-soft)] min-[360px]:hidden">{TR_WEEKDAY_SHORT[weekdayIndex(date)]}</span>
                </span>
                {DIFFICULTIES.map((d) => {
                  const key = `${date}:${d}`;
                  const ms = doneMs.get(key) ?? null;
                  const done = doneMs.has(key);
                  return (
                    <Link key={d} href={`/play/${date}/${d}`}
                      aria-label={`${formatTrtDayMonth(date)} ${DIFFICULTY_LABELS[d]}${done ? ', çözüldü' : ', oyna'}`}
                      className={`group flex min-h-11 items-center justify-center gap-1 rounded-[0.65rem] transition-colors hover:bg-[var(--row-hover)] ${
                        done ? 'font-mono text-sm tabular-nums text-[var(--ink-soft)] sm:text-base' : ''
                      }`}>
                      {done
                        ? <>{ms !== null ? formatDuration(ms) : <Check className="h-4 w-4" strokeWidth={3} />}</>
                        : <span aria-hidden className="h-[1.15rem] w-[1.15rem] border-[1.5px] border-[var(--accent)] bg-[var(--cell)] transition-colors group-hover:bg-[var(--accent)]" />}
                    </Link>
                  );
                })}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {pageCount > 1 && (
        <nav aria-label="Arşiv sayfaları" className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {page > 1
            ? <Link href={pageHref(page - 1)} rel="prev" className="btn btn-quiet btn-sm justify-self-start">
                <ChevronLeft aria-hidden className="h-4 w-4" /> Daha Yeni
              </Link>
            : <span />}
          <span className="text-sm tabular-nums text-[var(--ink-soft)]">{page} / {pageCount}</span>
          {page < pageCount
            ? <Link href={pageHref(page + 1)} rel="next" className="btn btn-quiet btn-sm justify-self-end">
                Daha Eski <ChevronRight aria-hidden className="h-4 w-4" />
              </Link>
            : <span />}
        </nav>
      )}
    </>
  );
}
