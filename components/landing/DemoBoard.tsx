'use client';

import { Check, Lightbulb } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClueBar } from '@/components/game/ClueBar';
import { GRID_GAP, GRID_PAD, Grid, cellSizeOf } from '@/components/game/Grid';
import { activeEntry, cellsOf, entryString, useGameState } from '@/hooks/useGameState';
import { DEMO_PUZZLE, demoLetter } from '@/lib/demo';
import { isTrLetter, trUpper } from '@/lib/tr';
import { hashKey } from '@/lib/types';

// Açılış sayfasının kahramanı: oyunun kendisi. Ekran görüntüsü ya da taklit
// değil; gerçek Grid, gerçek ClueBar ve gerçek oyun durumu, uydurma bir 5×5
// bulmacayla (lib/demo.ts). İlk kelime kendi kendine yazılır, sonra sıra
// ziyaretçide: dokunduğu an yazım durur.
const CTX = { size: DEMO_PUZZLE.size, black: DEMO_PUZZLE.black, entries: DEMO_PUZZLE.entries };
const FIRST = 'KALEM';
const TYPE_START_MS = 1500;
const TYPE_STEP_MS = 190;
const WRONG_MS = 650;
// Boş alanda backspace olay üretmeyen mobil klavyeler için dolgu.
const PAD = '\u200b\u200b';
const EMPTY: Set<string> = new Set();

export function DemoBoard({ playHref }: { playHref: string }) {
  const [state, dispatch] = useGameState(CTX);
  const [hints, setHints] = useState<Set<string>>(EMPTY);
  const [wrong, setWrong] = useState<Set<string>>(EMPTY);
  const [cellPx, setCellPx] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const touched = useRef(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCellPx(cellSizeOf(el.clientWidth, DEMO_PUZZLE.size)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const solved = useMemo(() => {
    const keys = new Set<string>();
    const cells = new Set<string>();
    for (const e of DEMO_PUZZLE.entries) {
      const word = cellsOf(e).map((c) => demoLetter(c.row, c.col)).join('');
      if (entryString(state.letters, e) !== word) continue;
      keys.add(hashKey(e.no, e.dir));
      cellsOf(e).forEach((c) => cells.add(`${c.row}:${c.col}`));
    }
    return { keys, cells };
  }, [state.letters]);
  const locked = useMemo(() => new Set([...solved.cells, ...hints]), [solved.cells, hints]);
  const lockedRef = useRef(locked);
  lockedRef.current = locked;

  const entry = activeEntry(CTX, state.sel);
  const activeKey = hashKey(entry.no, entry.dir);
  const done = solved.keys.size === DEMO_PUZZLE.entries.length;
  const activeCells = useMemo(
    () => new Set(cellsOf(entry).map((c) => `${c.row}:${c.col}`)), [entry],
  );

  // İlk kelime kendi kendine yazılır: oyunun ne olduğunu tek bakışta anlatır.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = Array.from(FIRST, (letter, i) => window.setTimeout(() => {
      if (!touched.current) dispatch({ type: 'TYPE', letter });
    }, reduce ? 0 : TYPE_START_MS + i * TYPE_STEP_MS));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [dispatch]);

  // Doğru biten kelimeden sıradaki eksiğe geç.
  const prevSolved = useRef(solved.keys);
  useEffect(() => {
    const prev = prevSolved.current;
    prevSolved.current = solved.keys;
    if (solved.keys.has(activeKey) && !prev.has(activeKey)) dispatch({ type: 'NEXT_INCOMPLETE' });
  }, [solved.keys, activeKey, dispatch]);

  // Yanlış biten kelime oyundaki gibi sarsılır ve temizlenir.
  useEffect(() => {
    const bad = DEMO_PUZZLE.entries.find((e) =>
      !solved.keys.has(hashKey(e.no, e.dir)) && entryString(state.letters, e) !== null);
    if (!bad) return;
    setWrong(new Set(cellsOf(bad).map((c) => `${c.row}:${c.col}`).filter((k) => !lockedRef.current.has(k))));
    const id = window.setTimeout(() => {
      dispatch({ type: 'CLEAR_ENTRY', no: bad.no, dir: bad.dir, protectedCells: lockedRef.current });
      setWrong(EMPTY);
    }, WRONG_MS);
    return () => window.clearTimeout(id);
  }, [state.letters, solved.keys, dispatch]);

  const push = useCallback((text: string) => {
    for (const ch of text) {
      const letter = trUpper(ch);
      if (isTrLetter(letter)) dispatch({ type: 'TYPE', letter, protectedCells: lockedRef.current });
    }
  }, [dispatch]);
  const erase = useCallback(() => {
    dispatch({ type: 'DELETE', protectedCells: lockedRef.current });
  }, [dispatch]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const onBefore = (ev: Event): void => {
      const e = ev as InputEvent;
      if (e.inputType.startsWith('delete')) { e.preventDefault(); erase(); }
      else if (e.inputType === 'insertText') { e.preventDefault(); push(e.data ?? ''); }
    };
    el.addEventListener('beforeinput', onBefore);
    return () => el.removeEventListener('beforeinput', onBefore);
  }, [done, erase, push]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const move: Record<string, [number, number]> = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
    };
    if (e.key === 'Backspace') { e.preventDefault(); erase(); }
    else if (e.key === 'Enter') { e.preventDefault(); dispatch({ type: 'NEXT_ENTRY', delta: e.shiftKey ? -1 : 1 }); }
    else if (e.key === ' ') { e.preventDefault(); dispatch({ type: 'SELECT', row: state.sel.row, col: state.sel.col }); }
    else if (move[e.key]) {
      e.preventDefault();
      dispatch({ type: 'MOVE', dRow: move[e.key][0], dCol: move[e.key][1] });
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLInputElement>): void => {
    if (!boxRef.current || cellPx === null) return;
    touched.current = true;
    const rect = boxRef.current.getBoundingClientRect();
    const at = (px: number): number =>
      Math.min(DEMO_PUZZLE.size - 1, Math.max(0, Math.floor((px - GRID_PAD) / (cellPx + GRID_GAP))));
    dispatch({ type: 'SELECT', row: at(e.clientY - rect.top), col: at(e.clientX - rect.left) });
  };

  const reveal = (): void => {
    touched.current = true;
    const target = cellsOf(entry).find((c) => state.letters[c.row][c.col] === null);
    if (!target) return;
    setHints((prev) => new Set(prev).add(`${target.row}:${target.col}`));
    dispatch({ type: 'REVEAL', ...target, letter: demoLetter(target.row, target.col) });
  };
  const step = (delta: 1 | -1) => (): void => { touched.current = true; dispatch({ type: 'NEXT_ENTRY', delta }); };

  return (
    <div className="w-full">
      {done ? (
        <div role="status" className="rise flex min-h-[4rem] items-center gap-3 rounded-2xl bg-[var(--correct-soft)] py-2 pl-3 pr-2" style={{ '--intro-delay': '0s' } as React.CSSProperties}>
          <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--correct)] text-[var(--paper)]">
            <Check className="h-4 w-4" strokeWidth={3} />
          </span>
          <span className="flex-1 font-medium">Çözdün. Bugünküler seni bekliyor.</span>
          <Link href={playHref} className="btn btn-primary btn-sm">Üye Ol</Link>
        </div>
      ) : (
        <ClueBar entry={entry} solved={solved.keys.has(activeKey)}
          onPrev={step(-1)} onNext={step(1)}
          onToggleDir={() => { touched.current = true; dispatch({ type: 'SELECT', row: state.sel.row, col: state.sel.col }); }}
          onClearWord={() => { touched.current = true; dispatch({ type: 'CLEAR_WORD', protectedCells: locked }); }} />
      )}
      <div ref={boxRef} className="play-surface relative mt-2.5 aspect-square w-full">
        <Grid puzzle={DEMO_PUZZLE} letters={state.letters}
          sel={done ? { row: -1, col: -1, dir: 'across' } : state.sel}
          activeCells={done ? EMPTY : activeCells} correctCells={solved.cells}
          hintCells={hints} wrongCells={wrong} cellPx={cellPx} />
        {!done && (
          <input ref={inputRef} type="text" lang="tr" defaultValue={PAD}
            aria-label="Deneme bulmacası, harf gir"
            className="absolute inset-0 z-10 h-full w-full cursor-pointer rounded-2xl bg-transparent text-transparent"
            // 16 px altı yazı iOS'te sayfayı yakınlaştırır. Odak göstergesi
            // seçili hücredir; ayrıca çerçeve de korunur (klavyeyle gelen için).
            style={{ fontSize: 16, caretColor: 'transparent' }}
            autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="next"
            onPointerDown={onPointerDown} onKeyDown={onKeyDown}
            onFocus={() => { touched.current = true; }}
            onInput={(e) => {
              // Yalnızca bileşim yapan klavyeler buraya düşer (beforeinput iptal edilemez).
              const el = e.currentTarget;
              const typed = el.value.replaceAll('\u200b', '');
              if (typed) push(typed);
              else if (el.value.length < PAD.length) erase();
              el.value = PAD;
            }} />
        )}
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--ink-soft)]">
          {done ? 'Altı kelimenin altısı doğru.' : 'Kareye dokun ve yaz.'}
        </p>
        <button type="button" onClick={reveal} disabled={done} onPointerDown={(e) => e.preventDefault()}
          className="btn btn-sm bg-[var(--accent-soft)] text-[var(--ink)]">
          <Lightbulb aria-hidden className="h-4 w-4 text-[var(--accent)]" /> Harf Aç
        </button>
      </div>
    </div>
  );
}
