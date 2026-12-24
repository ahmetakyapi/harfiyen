import { describe, expect, it } from 'vitest';
import { cellsOf } from '@/hooks/useGameState';
import { DEMO_PUZZLE, demoLetter } from './demo';
import { isTrLetter } from './tr';

describe('açılış bulmacası', () => {
  it('altı kelime de çözümde okunur ve kesişimleri tutar', () => {
    const words = DEMO_PUZZLE.entries.map((e) => cellsOf(e).map((c) => demoLetter(c.row, c.col)).join(''));
    expect(words).toEqual(['KALEM', 'TEMAS', 'PANEL', 'KİTAP', 'LİMON', 'MASAL']);
  });

  it('her açık hücre bir kelimeye ait ve Türk alfabesinden', () => {
    const covered = new Set(DEMO_PUZZLE.entries.flatMap(cellsOf).map((c) => `${c.row}:${c.col}`));
    DEMO_PUZZLE.black.forEach((row, r) => row.forEach((isBlack, c) => {
      expect(covered.has(`${r}:${c}`)).toBe(!isBlack);
      if (!isBlack) expect(isTrLetter(demoLetter(r, c))).toBe(true);
    }));
  });
});
