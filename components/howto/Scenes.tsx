import { Lightbulb } from 'lucide-react';

// Kuralları anlatan küçük, dönen oyun anları (globals.css → "Anlatım sahneleri").
// Hepsi CSS: istemciye JavaScript göndermez. Süsleme sayılırlar (aria-hidden);
// kuralın kendisi yanlarındaki metinde yazar.
const css = (vars: Record<string, string>): React.CSSProperties => vars as React.CSSProperties;

function Cell({ ch, no, t, solve = 0, vanish = false, size }: {
  ch?: string; no?: number; t?: number; solve?: number; vanish?: boolean; size: string;
}) {
  return (
    <span className="scene-cell" style={css({ '--s': size })}>
      {solve > 0 && <span className="scene-fill scene-solve bg-[var(--correct-soft)]" style={css({ '--t': `${solve}s` })} />}
      {vanish && <span className="scene-fill scene-wrong bg-[var(--wrong-soft)] ring-2 ring-inset ring-[var(--wrong)]" />}
      {no && <b>{no}</b>}
      {ch && <span className={t === undefined ? '' : vanish ? 'scene-vanish' : 'scene-type'} style={css({ '--t': `${t ?? 0}s` })}>{ch}</span>}
    </span>
  );
}

/** İpucunu oku, kelimeyi yaz: harfler sırayla düşer, kelime yeşile döner. */
export function TypeScene({ size = 'clamp(2.5rem, 11vw, 3.75rem)' }: { size?: string }) {
  return (
    <div aria-hidden className="scene gap-4">
      <span className="flex items-center gap-2.5 rounded-xl bg-[var(--ink)] py-2 pl-2 pr-4 text-[var(--paper)]">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] font-display text-sm font-semibold text-[var(--on-accent)]">3</span>
        <span className="text-sm font-medium">Günün ilk öğünü</span>
      </span>
      <span className="flex gap-[3px]">
        {Array.from('KAHVALTI').map((ch, i) => (
          <Cell key={i} ch={ch} no={i === 0 ? 3 : undefined} t={0.3 + i * 0.16} solve={0.3 + i * 0.05} size={`calc(${size} * 0.82)`} />
        ))}
      </span>
    </div>
  );
}

/** Kesişim: yatay kelimenin harfi dikey kelimede hazır gelir. */
export function CrossScene({ size = '2.6rem' }: { size?: string }) {
  const grid: (string | null)[][] = [
    [null, 'D', null, null, null],
    ['B', 'E', 'Y', 'A', 'Z'],
    [null, 'N', null, null, null],
    [null, 'İ', null, null, null],
    [null, 'Z', null, null, null],
  ];
  return (
    <div aria-hidden className="scene">
      <span className="grid grid-cols-5 gap-[3px]">
        {grid.flatMap((row, r) => row.map((ch, c) => (ch === null
          ? <span key={`${r}:${c}`} />
          : <Cell key={`${r}:${c}`} ch={ch} size={size}
              no={r === 0 ? 1 : r === 1 && c === 0 ? 2 : undefined}
              t={r === 1 ? 0.2 + c * 0.16 : 1.3 + r * 0.16}
              solve={r === 1 ? 0.01 : 1.1 + r * 0.05} />)))}
      </span>
    </div>
  );
}

/** Yanlış kelime sarsılır, kırmızı yanar ve kendiliğinden temizlenir. */
export function WrongScene({ size = '2.9rem' }: { size?: string }) {
  return (
    <div aria-hidden className="scene">
      <span className="scene-shake flex gap-[3px]">
        {Array.from('ŞEKER').map((ch, i) => <Cell key={i} ch={ch} no={i === 0 ? 5 : undefined} t={i * 0.14} vanish size={size} />)}
      </span>
    </div>
  );
}

/** Harf Aç: düğmeye basılır, harf köşesinde işaretiyle gelir. */
export function HintScene({ size = '2.9rem' }: { size?: string }) {
  return (
    <div aria-hidden className="scene gap-4">
      <span className="flex gap-[3px]">
        {['Y', 'A', null, 'M', 'U', 'R'].map((ch, i) => (ch
          ? <Cell key={i} ch={ch} size={size} />
          : (
            <span key={i} className="scene-cell" style={css({ '--s': size, background: 'var(--cell-active)' })}>
              <span className="scene-flag" style={css({ '--t': '0s' })}>Ğ</span>
              <span className="scene-fill scene-flag" style={css({ '--t': '0s' })}>
                <span className="absolute right-0 top-0 border-l-[0.6em] border-t-[0.6em] border-l-transparent border-t-[var(--hint-mark)]" />
              </span>
            </span>
          )))}
      </span>
      <span className="scene-press flex items-center gap-2 rounded-xl bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--ink)]">
        <Lightbulb className="h-4 w-4 text-[var(--accent)]" /> Harf Aç <span className="font-normal text-[var(--ink-soft)]">+15 sn</span>
      </span>
    </div>
  );
}

/** Aynı kareye ikinci dokunuş: seçim yataydan dikeye döner. */
export function DirectionScene({ size = '2.9rem' }: { size?: string }) {
  return (
    <div aria-hidden className="scene">
      <span className="grid grid-cols-5 gap-[3px]">
        {Array.from({ length: 15 }, (_, i) => {
          const r = Math.floor(i / 5);
          const c = i % 5;
          const row = r === 1;
          const col = c === 2;
          if (!row && !col) return <span key={i} />;
          return (
            <span key={i} className="scene-cell" style={css({ '--s': size })}>
              {row && !col && <span className="scene-fill scene-across bg-[var(--cell-word)]" />}
              {col && !row && <span className="scene-fill scene-down bg-[var(--cell-word)]" />}
              {row && col && <span className="scene-fill scene-tap bg-[var(--cell-active)] ring-[3px] ring-inset ring-[var(--accent)]" />}
            </span>
          );
        })}
      </span>
    </div>
  );
}

/** Yayın saati: her sabah 09:00. */
export function ClockScene({ size = '3.4rem' }: { size?: string }) {
  return (
    <div aria-hidden className="scene">
      <span className="flex items-center gap-[3px]">
        <Cell ch="0" t={0.2} size={size} /><Cell ch="9" t={0.4} size={size} />
        <span className="px-1 text-3xl font-semibold">:</span>
        <Cell ch="0" t={0.6} size={size} /><Cell ch="0" t={0.8} size={size} />
      </span>
    </div>
  );
}
