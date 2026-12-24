// Bir bulmacanın siyah/beyaz düzeni, gazetede basıldığı gibi. Süs değil: o
// günün GERÇEK ızgarasıdır (`puzzles.black`), cevap taşımaz ve her gün değişir.
// Çizgiler zemin rengidir; beyaz kareler tek, siyah kareler köşegen gruplar
// halinde path'e toplanır (10×10 bulmaca en çok 21 öğe eder).
const UNIT = 20;
const GAP = 0.9;

const cellPath = (r: number, c: number): string =>
  `M${c * UNIT + GAP} ${r * UNIT + GAP}h${UNIT - GAP}v${UNIT - GAP}h-${UNIT - GAP}z`;

export function GridShape({ black, solved = false, wave = false, className = '' }: {
  black: boolean[][];
  /** Çözülmüş bulmaca oyundaki gibi yeşile döner. */
  solved?: boolean;
  /** Siyah kareler girişte köşegen sırayla oturur (globals.css → .shape-wave). */
  wave?: boolean;
  className?: string;
}) {
  const size = black.length;
  const voids: string[] = Array.from({ length: wave ? size * 2 - 1 : 1 }, () => '');
  let cells = '';
  black.forEach((row, r) => row.forEach((isBlack, c) => {
    if (isBlack) voids[wave ? r + c : 0] += cellPath(r, c);
    else cells += cellPath(r, c);
  }));
  const side = size * UNIT + GAP;
  return (
    <svg viewBox={`0 0 ${side} ${side}`} aria-hidden focusable="false"
      className={`${wave ? 'shape-wave' : ''} ${className}`}>
      <rect width={side} height={side} fill="var(--grid-line)" />
      <path d={cells} fill={solved ? 'var(--correct-soft)' : 'var(--cell)'} style={{ animation: 'none' }} />
      {voids.map((d, i) => d && <path key={i} d={d} fill="var(--void)" style={{ '--d': i } as React.CSSProperties} />)}
    </svg>
  );
}
