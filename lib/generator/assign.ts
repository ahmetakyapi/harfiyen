import { and, asc, eq, gt, gte, lt, lte, ne, notExists } from 'drizzle-orm';
import type { BankEntry } from '@/lib/content';
import { addDays } from '@/lib/date';
import type { Db } from '@/lib/db';
import { wordHash } from '@/lib/hash';
import { playSessions, puzzles } from '@/lib/schema';
import { DIFFICULTIES, type Difficulty, hashKey } from '@/lib/types';
import { generateWithRetries, type GeneratedPuzzle } from './generator';

function seedFor(date: string, difficulty: Difficulty, baseSeed: number): number {
  const dateNum = Number(date.replaceAll('-', ''));
  return (dateNum % 1_000_003) * 3 + DIFFICULTIES.indexOf(difficulty) + baseSeed * 7919;
}

export async function buildPuzzleRow(
  generated: GeneratedPuzzle, date: string, difficulty: Difficulty,
): Promise<typeof puzzles.$inferInsert> {
  const publicId = crypto.randomUUID().replaceAll('-', '');
  const wordHashes: Record<string, string> = {};
  for (const w of generated.words) {
    wordHashes[hashKey(w.no, w.dir)] = await wordHash(publicId, w.no, w.dir, w.word);
  }
  return {
    publicId, date, difficulty, size: generated.size,
    black: generated.black, solution: generated.solution,
    entries: generated.words.map(({ no, dir, row, col, len, clue }) => ({ no, dir, row, col, len, clue })),
    wordHashes,
    words: generated.words.map((w) => w.word),
  };
}

export const REPEAT_WINDOW_DAYS = 21;
const FALLBACK_WINDOWS = [REPEAT_WINDOW_DAYS, 14, 7, 0] as const;

async function excludedWords(
  db: Db, date: string, windowDays: number, sameDay: Set<string>,
): Promise<Set<string>> {
  if (windowDays === 0) return new Set(sameDay);
  const recent = await db.select({ words: puzzles.words }).from(puzzles)
    .where(and(gte(puzzles.date, addDays(date, -windowDays)), lt(puzzles.date, date)));
  return new Set([...sameDay, ...recent.flatMap((r) => r.words as string[])]);
}

export async function assignPuzzles(db: Db, opts: {
  bank: BankEntry[]; startDate: string; days: number; baseSeed?: number;
}): Promise<{ created: number; skipped: number }> {
  const baseSeed = opts.baseSeed ?? 1;
  let created = 0;
  let skipped = 0;
  // Kelime → daha önce kaç bulmacada çıktı. İpucu varyantı bu sayaca göre
  // SIRAYLA seçilir: aynı kelime tekrar geldiğinde oyuncu farklı bir ipucu
  // görür. Eskiden varyant rastgele seçiliyordu, yani iki ipuçlu bir kelimenin
  // tekrarında %50 ihtimalle aynı soru çıkıyordu.
  const useCount = new Map<string, number>();
  for (const row of await db.select({ words: puzzles.words }).from(puzzles)) {
    for (const w of row.words as string[]) useCount.set(w, (useCount.get(w) ?? 0) + 1);
  }
  for (let d = 0; d < opts.days; d++) {
    const date = addDays(opts.startDate, d);
    // aynı gün içinde kelime tekrarı KESİNLİKLE yasak — önceki (yarım kalmış) bir
    // çalıştırmadan bu tarih için zaten kaydedilmiş satırlar varsa, onların
    // kelimeleriyle de tohumla (excludedWords `lt(date, date)` kullandığı için
    // günün kendisini kapsamaz, bu yüzden burada seed etmek gerekiyor)
    const persisted = await db.select({ words: puzzles.words }).from(puzzles)
      .where(eq(puzzles.date, date));
    const sameDay = new Set<string>(persisted.flatMap((r) => r.words as string[]));
    for (const difficulty of DIFFICULTIES) {
      const existing = await db.select({ id: puzzles.id }).from(puzzles)
        .where(and(eq(puzzles.date, date), eq(puzzles.difficulty, difficulty)));
      if (existing.length > 0) { skipped++; continue; }
      // tekrar penceresi 21 gün; banka yetmezse kademeli daralt (14 → 7 → 0)
      let generated: GeneratedPuzzle | null = null;
      for (const windowDays of FALLBACK_WINDOWS) {
        const exclude = await excludedWords(db, date, windowDays, sameDay);
        try {
          generated = generateWithRetries({
            difficulty, bank: opts.bank, seed: seedFor(date, difficulty, baseSeed), exclude,
            clueIndexFor: (w) => useCount.get(w) ?? 0,
          });
          break;
        } catch {
          // bu pencereyle üretilemedi; pencereyi daraltıp yeniden dene
        }
      }
      if (!generated) throw new Error(`üretim başarısız: ${date} ${difficulty}`);
      for (const w of generated.words) {
        sameDay.add(w.word);
        useCount.set(w.word, (useCount.get(w.word) ?? 0) + 1);
      }
      await db.insert(puzzles).values(await buildPuzzleRow(generated, date, difficulty));
      created++;
    }
  }
  return { created, skipped };
}

/**
 * Bankadan çıkarılmış bir kelimeyi taşıyan İLERİ günlerin bulmacalarını yeni
 * bankayla yerinde yeniler. Banka değişince üretilmiş günler eski kelimelerle
 * kalıyordu.
 *
 * Satır silinmez, güncellenir: üretim yarıda kalsa bile hiçbir gün boş kalmaz.
 * Bugün, geçmiş ve oynanmış bulmacalar değişmez; oynanmamışlık koşulu
 * güncellemenin içindedir, arada başlayan bir oyun da korunur.
 */
export async function refreshStalePuzzles(db: Db, opts: {
  bank: BankEntry[]; today: string; budgetMs: number;
}): Promise<{ stale: number; refreshed: number }> {
  const deadline = Date.now() + opts.budgetMs;
  const known = new Set(opts.bank.map((e) => e.word));
  const unplayed = notExists(
    db.select({ id: playSessions.id }).from(playSessions).where(eq(playSessions.puzzleId, puzzles.id)),
  );
  const future = await db.select({
    id: puzzles.id, date: puzzles.date, difficulty: puzzles.difficulty, words: puzzles.words,
  }).from(puzzles).where(and(gt(puzzles.date, opts.today), unplayed)).orderBy(asc(puzzles.date));
  const stale = future.filter((p) => (p.words as string[]).some((w) => !known.has(w)));

  let refreshed = 0;
  for (const p of stale) {
    if (Date.now() >= deadline) break;
    // Komşu günler zaten üretilmiş: tekrar penceresi iki yöne de bakar.
    const near = await db.select({ date: puzzles.date, words: puzzles.words }).from(puzzles)
      .where(and(
        gte(puzzles.date, addDays(p.date, -REPEAT_WINDOW_DAYS)),
        lte(puzzles.date, addDays(p.date, REPEAT_WINDOW_DAYS)),
        ne(puzzles.id, p.id),
      ));
    let generated: GeneratedPuzzle | null = null;
    for (const days of FALLBACK_WINDOWS) {
      const from = addDays(p.date, -days);
      const to = addDays(p.date, days);
      const exclude = new Set(
        near.filter((n) => n.date >= from && n.date <= to).flatMap((n) => n.words as string[]),
      );
      try {
        generated = generateWithRetries({
          difficulty: p.difficulty, bank: opts.bank, seed: seedFor(p.date, p.difficulty, 2), exclude,
        });
        break;
      } catch {
        // bu pencereyle üretilemedi; daraltıp yeniden dene
      }
    }
    if (!generated) continue; // eski bulmaca yerinde kalır, gün boşalmaz
    const updated = await db.update(puzzles)
      .set(await buildPuzzleRow(generated, p.date, p.difficulty))
      .where(and(eq(puzzles.id, p.id), unplayed)).returning({ id: puzzles.id });
    refreshed += updated.length;
  }
  return { stale: stale.length, refreshed };
}
