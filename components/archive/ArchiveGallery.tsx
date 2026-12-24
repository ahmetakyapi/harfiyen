import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ArchiveDayCard } from '@/components/archive/ArchiveDayCard';
import { DateJump } from '@/components/calendar/DateJump';
import {
  formatTrtDayMonth, formatTrtDayNumber, formatTrtMonth, formatTrtWeekday,
} from '@/lib/date';
import { DIFFICULTIES } from '@/lib/types';
import { KineticTitle } from '@/components/motion/KineticTitle';

// Arşivin görsel katmanı, veri katmanından ayrı: sayfa yalnızca sorgu atar,
// yerleşim/tipografi burada. Böylece tasarım gerçek veriye ihtiyaç duymadan
// da render edilip doğrulanabiliyor.
export function ArchiveGallery({
  dates, doneMs, shapes, page, pageCount, totalDays, today, highlight, latest,
}: {
  dates: string[];
  doneMs: Map<string, number | null>;
  /** `${date}:${difficulty}` → o bulmacanın siyah/beyaz düzeni. */
  shapes: Map<string, boolean[][]>;
  page: number; pageCount: number; totalDays: number;
  /** Oyun günü — takvimde bundan sonrası "henüz yayınlanmadı". */
  today: string;
  /** Takvimden seçilerek gelinen gün: kartı işaretlenir. */
  highlight: string | null;
  /** Arşivin en yeni günü — takvim bu güne kadar seçilebilir. */
  latest: string;
}) {
  const pageHref = (p: number): string => (p <= 1 ? '/archive' : `/archive?sayfa=${p}`);
  const solvedOnPage = dates.filter((d) => DIFFICULTIES.every((x) => doneMs.has(`${d}:${x}`))).length;

  return (
    <>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <KineticTitle text="Arşiv" className="page-title" />
          <p className="rise mt-2 max-w-[44ch] text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
            {totalDays > 0 && `${totalDays} günde ${totalDays * 3} bulmaca. `}Buradaki oyunlar sıralamaya girmez.
          </p>
        </div>
        {/* 12'şer sayfalarda ay öncesine gitmek onlarca tık ediyordu. */}
        {totalDays > 0 && (
          <div className="rise w-fit rounded-[0.9rem] border border-[var(--line)] bg-[var(--paper-raised)]" style={{ '--i': 3 } as React.CSSProperties}>
            <DateJump selected={highlight ?? latest} today={today} maxSelectable={latest}
              hrefPattern="/archive?gun={date}#gun-{date}"
              label={<span className="text-sm font-semibold">Güne Git</span>} />
          </div>
        )}
      </header>
      {(highlight || solvedOnPage > 0) && (
        <p role="status" className="mt-4 text-sm text-[var(--ink-soft)]">
          {highlight
            ? dates.includes(highlight)
              ? `${formatTrtDayMonth(highlight)} aşağıda işaretlendi.`
              : `${formatTrtDayMonth(highlight)} için bulmaca yok. En yakın günler aşağıda.`
            : `Bu sayfadaki ${solvedOnPage} günü eksiksiz bitirdin.`}
        </p>
      )}

      {dates.length === 0 && (
        <div className="panel mt-8 px-5 py-14 text-center">
          <p className="font-display text-2xl">Arşiv Henüz Boş</p>
          <p className="mt-2 text-[var(--ink-soft)]">Bugünün bulmacaları yarın sabah buraya taşınır.</p>
          <Link href="/" className="btn btn-primary mt-6">Bugünün Bulmacaları</Link>
        </div>
      )}

      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {/* İlk sıra sayfa açılırken dağıtılır; sonrakiler kaydırdıkça gazete
            sayfası gibi üst kenarından katlanarak açılır (saf CSS, bkz.
            .reveal-fold). Animasyon sarmalayıcıda: kartın kendi hover
            transform'u ile çakışmasın. */}
        {dates.map((date, i) => (
          <div key={date} className={i < 3 ? 'deal' : 'reveal-fold'}
            style={{ '--i': i, '--tilt': (i % 3) - 1 } as React.CSSProperties}>
            <ArchiveDayCard date={date} highlighted={date === highlight}
              dayNumber={formatTrtDayNumber(date)}
              weekday={formatTrtWeekday(date)}
              monthName={formatTrtMonth(date)}
              shapes={shapes} doneMs={doneMs} />
          </div>
        ))}
      </div>

      {pageCount > 1 && (
        <nav aria-label="Arşiv sayfaları" className="mt-10 flex items-center justify-center gap-3">
          {page > 1
            ? <Link href={pageHref(page - 1)} rel="prev"
                className="btn btn-secondary btn-sm sm:w-[8.5rem] sm:px-0">
                <ChevronLeft aria-hidden className="h-4 w-4" /> Daha Yeni
              </Link>
            : <span aria-hidden className="hidden sm:block sm:h-11 sm:w-[8.5rem]" />}

          <span className="shrink-0 text-center font-mono text-sm tabular-nums text-[var(--ink-soft)]">
            {page} / {pageCount}
          </span>

          {page < pageCount
            ? <Link href={pageHref(page + 1)} rel="next"
                className="btn btn-secondary btn-sm sm:w-[8.5rem] sm:px-0">
                Daha Eski <ChevronRight aria-hidden className="h-4 w-4" />
              </Link>
            : <span aria-hidden className="hidden sm:block sm:h-11 sm:w-[8.5rem]" />}
        </nav>
      )}
    </>
  );
}
