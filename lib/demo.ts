import type { ClientPuzzle, Entry } from '@/lib/types';

// Açılış sayfasındaki dene-gör bulmacası. UYDURMADIR: kelimeleri hiçbir günün
// bulmacasından alınmaz, bu yüzden cevapları istemcide durabilir (gerçek
// bulmacaların cevapları ASLA gönderilmez, bkz. lib/game/puzzle.ts).
export const DEMO_SOLUTION = ['KALEM', 'İ.İ.A', 'TEMAS', 'A.O.A', 'PANEL'] as const;

const entries: Entry[] = [
  { no: 1, dir: 'across', row: 0, col: 0, len: 5, clue: 'Yazı yazma aracı' },
  { no: 4, dir: 'across', row: 2, col: 0, len: 5, clue: 'Dokunma, değme' },
  { no: 5, dir: 'across', row: 4, col: 0, len: 5, clue: 'Dinleyicili tartışma' },
  { no: 1, dir: 'down', row: 0, col: 0, len: 5, clue: 'Okunan, sayfalı eser' },
  { no: 2, dir: 'down', row: 0, col: 2, len: 5, clue: 'Sarı, ekşi meyve' },
  { no: 3, dir: 'down', row: 0, col: 4, len: 5, clue: 'Bir varmış, bir yokmuş' },
];

export const DEMO_PUZZLE: ClientPuzzle = {
  id: 0, publicId: 'demo', date: '', difficulty: 'easy', size: 5,
  black: DEMO_SOLUTION.map((row) => Array.from(row, (ch) => ch === '.')),
  entries, wordHashes: {},
};

export function demoLetter(row: number, col: number): string {
  return DEMO_SOLUTION[row][col];
}
