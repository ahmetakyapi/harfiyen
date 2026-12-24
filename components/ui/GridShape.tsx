import type { Difficulty } from '@/lib/types';

// Bir bulmacanın siyah/beyaz düzeni, tek renk siluet olarak. Süs değil: o günün
// GERÇEK ızgarasıdır (`puzzles.black`), cevap taşımaz ve her gün değişir.
// Hücreler köşegen gruplar halinde tek `path`te toplanır; 10×10 bir bulmaca
// 100 öğe yerine en çok 19 öğe eder (`wave` kapalıyken 1).
const TONE: Record<Difficulty, string> = {
  easy: 'text-[var(--diff-easy)]',
  medium: 'text-[var(--diff-medium)]',
  hard: 'text-[var(--diff-hard)]',
};

// Yuvarlak köşe, yay komutlarıyla değil kalın ve yuvarlak birleşen konturla
// çizilir: hücre başına 130 karakter yerine 20. Arşiv sayfasında 36 ızgara
// var ve her biri HTML'e iki kez (işaretleme + RSC yükü) giriyor.
const UNIT = 10;
const INNER = 5;
const STROKE = 3.8;

function cellPath(r: number, c: number): string {
  const at = (n: number): number => n * UNIT + (UNIT - INNER) / 2;
  return `M${at(c)} ${at(r)}h${INNER}v${INNER}h-${INNER}z`;
}

export function GridShape({ black, difficulty, solved = false, wave = false, className = '' }: {
  black: boolean[][]; difficulty: Difficulty;
  /** Çözülmüş bulmaca oyundaki gibi yeşile döner. */
  solved?: boolean;
  /** Girişte ve üstüne gelince köşegen dalga (globals.css → .shape-wave). */
  wave?: boolean;
  className?: string;
}) {
  const size = black.length;
  const groups: string[] = Array.from({ length: wave ? size * 2 - 1 : 1 }, () => '');
  let voids = '';
  black.forEach((row, r) => row.forEach((isBlack, c) => {
    if (isBlack) voids += cellPath(r, c);
    else groups[wave ? r + c : 0] += cellPath(r, c);
  }));
  return (
    <svg viewBox={`0 0 ${size * UNIT} ${size * UNIT}`} aria-hidden focusable="false"
      fill="currentColor" stroke="currentColor" strokeWidth={STROKE} strokeLinejoin="round"
      className={`${wave ? 'shape-wave' : ''} ${solved ? 'text-[var(--correct)]' : TONE[difficulty]} ${className}`}>
      <g opacity="0.16"><path d={voids} style={{ animation: 'none' }} /></g>
      {groups.map((d, i) => d && <path key={i} d={d} style={{ '--d': i } as React.CSSProperties} />)}
    </svg>
  );
}
