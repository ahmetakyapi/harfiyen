'use client';

import { Check, ChevronLeft, ChevronRight, Eraser } from 'lucide-react';
import type { Entry } from '@/lib/types';

const DIR_LABEL = { across: 'Soldan Sağa', down: 'Yukarıdan Aşağıya' } as const;

const ARROW_BTN =
  'flex min-w-11 items-center justify-center rounded-lg px-2 max-[359px]:min-w-8 max-[359px]:px-1 opacity-70 transition-opacity hover:opacity-100';

// Tüm düğmelerde onPointerDown preventDefault: gizli input'un odağı düşmesin,
// yoksa mobilde native klavye her düğmeye dokunuşta kapanır.
const keepFocus = (e: React.PointerEvent): void => e.preventDefault();

export function ClueBar({ entry, solved, onPrev, onNext, onToggleDir, onClearWord }: {
  entry: Entry; solved: boolean;
  onPrev: () => void; onNext: () => void; onToggleDir: () => void; onClearWord: () => void;
}) {
  return (
    <div className="flex min-h-[3.25rem] shrink-0 items-stretch gap-1 rounded-[0.9rem] bg-[var(--cell-word)] px-1 lg:min-h-[4rem] lg:px-1.5">
      <button type="button" onClick={onPrev} onPointerDown={keepFocus} aria-label="Önceki ipucu" className={ARROW_BTN}>
        <ChevronLeft aria-hidden className="h-5 w-5 lg:h-6 lg:w-6" />
      </button>
      <button type="button" onClick={onToggleDir} onPointerDown={keepFocus}
        aria-label={`${entry.clue}, yönü değiştir`}
        className="flex min-w-0 flex-1 items-center gap-2.5 py-1.5 text-left lg:gap-3 lg:py-2">
        {/* Şerit, ızgaradaki aktif kelimeyle AYNI mavidir: ikisinin aynı
            kelime olduğu renkten okunur. */}
        <span className="flex w-7 shrink-0 justify-center font-display text-2xl font-semibold lg:w-9 lg:text-3xl" aria-hidden>
          {solved ? <Check className="h-5 w-5 text-[var(--correct)]" strokeWidth={3} /> : entry.no}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs text-[color:color-mix(in_srgb,var(--ink)_92%,transparent)] lg:text-sm">
            {`${DIR_LABEL[entry.dir]}, ${entry.len} harf`}
          </span>
          {/* İpuçları uzun olabiliyor; iki satıra izin verilir, fazlası kırpılır
              (tam metin her zaman ipucu listesinde görünür). `block` KOYMA:
              line-clamp `display:-webkit-box` gerektirir, `block` onu ezip
              kırpmayı devre dışı bırakıyor ve şerit 4-5 satıra uzayıp grid'in
              yerini yiyordu — dar ekranda hücreler 20 px'e düşüyordu. */}
          {/* Grid büyük ekranda büyüdüğü için ipucu da büyür — aksi halde
              şerit grid'in yanında cılız kalıyor. */}
          <span className="line-clamp-2 text-[0.9375rem] max-[359px]:line-clamp-3 max-[359px]:text-sm font-medium leading-snug sm:text-base lg:text-lg xl:text-[1.1875rem]">
            {entry.clue}
          </span>
        </span>
      </button>
      <button type="button" onClick={onClearWord} onPointerDown={keepFocus}
        aria-label="Bu kelimeyi temizle (doğrular korunur)" title="Kelimeyi temizle"
        className={ARROW_BTN}>
        <Eraser aria-hidden className="h-4 w-4 lg:h-5 lg:w-5" />
      </button>
      <button type="button" onClick={onNext} onPointerDown={keepFocus} aria-label="Sonraki ipucu" className={ARROW_BTN}>
        <ChevronRight aria-hidden className="h-5 w-5 lg:h-6 lg:w-6" />
      </button>
    </div>
  );
}
