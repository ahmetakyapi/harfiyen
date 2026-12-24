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
      <span className="text-lg font-medium"><span className="mr-2 font-semibold">3</span>Günün ilk öğünü</span>
      <span className="flex gap-px bg-[var(--grid-line)] p-px">
        {Array.from('KAHVALTI').map((ch, i) => (
          <Cell key={i} ch={ch} no={i === 0 ? 3 : undefined} t={0.3 + i * 0.16} solve={0.3 + i * 0.05} size={`calc(${size} * 0.82)`} />
        ))}
      </span>
    </div>
  );
}

/** Yanlış kelime sarsılır, kırmızı yanar ve kendiliğinden temizlenir. */
export function WrongScene({ size = '2.9rem' }: { size?: string }) {
  return (
    <div aria-hidden className="scene">
      <span className="scene-shake flex gap-px bg-[var(--grid-line)] p-px">
        {Array.from('ŞEKER').map((ch, i) => <Cell key={i} ch={ch} no={i === 0 ? 5 : undefined} t={i * 0.14} vanish size={size} />)}
      </span>
    </div>
  );
}

/** Harf Aç: düğmeye basılır, harf köşesinde işaretiyle gelir. */
export function HintScene({ size = '2.9rem' }: { size?: string }) {
  return (
    <div aria-hidden className="scene gap-4">
      <span className="flex gap-px bg-[var(--grid-line)] p-px">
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
      <span className="scene-press flex items-center gap-2 font-semibold">
        <Lightbulb className="h-4 w-4 text-[var(--accent)]" /> Harf Aç
      </span>
    </div>
  );
}

/** Aynı kareye ikinci dokunuş: seçim yataydan dikeye döner. */
export function DirectionScene({ size = '2.9rem' }: { size?: string }) {
  return (
    <div aria-hidden className="scene">
      <span className="grid grid-cols-5 gap-px bg-[var(--grid-line)] p-px">
        {Array.from({ length: 15 }, (_, i) => {
          const r = Math.floor(i / 5);
          const c = i % 5;
          const row = r === 1;
          const col = c === 2;
          if (!row && !col) return <span key={i} className="cell-void" />;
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
