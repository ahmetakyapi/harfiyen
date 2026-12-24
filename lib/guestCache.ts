import { unstable_cache } from 'next/cache';
import { desc, eq, lt, sql } from 'drizzle-orm';
import { getDb } from './db';
import { getCalendarDays } from './game/calendar';
import { getLeaderboard } from './game/leaderboard';
import { getDayShapes } from './game/puzzle';
import { getProfileStats } from './game/stats';
import { puzzles } from './schema';
import type { Difficulty } from './types';

/**
 * Misafir (girişsiz) ve bot ziyaretleri için önbellekli okumalar.
 *
 * Neden: Neon ücretsiz planda aylık 100 CU-saat işlem hakkı var ve compute,
 * son sorgudan 5 dakika sonra uykuya geçiyor. Hak SORGU SAYISIYLA değil,
 * veritabanının UYANIK kaldığı süreyle tükeniyor. Sayfalar force-dynamic
 * olduğu için girişsiz her ziyaret — arama motoru ve yapay zekâ tarayıcıları
 * dahil — veritabanını uyandırıp en az 5 dakika açık tutuyordu. Aralık
 * 2026'da hak ayın 19'unda %80'e ulaştı.
 *
 * Buradaki her şey kullanıcıya özel değildir; aynı yanıt herkese verilebilir.
 * Giriş yapmış oyuncu her zaman canlı sorguya gider (kendi oturumları, serisi,
 * sıralamadaki yeri), o yüzden oyuncu tarafında hiçbir şey bayatlamaz.
 *
 * Vercel Data Cache kalıcıdır: önbellek dolu olduğu sürece misafir isteği
 * Neon'a hiç gitmez ve compute uykuda kalır.
 */

/** Bugünün sıralaması: her bitirişte submit ucu bu etiketi geçersiz kılar. */
export const TODAY_LEADERBOARD_TAG = 'leaderboard-today';

const HOUR = 60 * 60;

/** Ana sayfa kartları: o günün bulmaca listesi gün boyu değişmez. */
export const guestHomePuzzles = unstable_cache(
  async (date: string) => getDb().select({
    id: puzzles.id, difficulty: puzzles.difficulty, size: puzzles.size, black: puzzles.black,
    wordCount: sql<number>`jsonb_array_length(${puzzles.entries})`,
  }).from(puzzles).where(eq(puzzles.date, date)),
  ['guest-home-puzzles-v2'],
  { revalidate: HOUR },
);

/**
 * Bugünün sıralaması. Bitirişte etiketle anında tazelenir; etiketin kaçtığı
 * bir durumda bile en çok 2 dakika bayat kalır.
 */
export const guestLeaderboardToday = unstable_cache(
  async (date: string, difficulty: Difficulty) =>
    getLeaderboard(getDb(), { date, difficulty, userId: null }),
  ['guest-leaderboard-today'],
  { revalidate: 120, tags: [TODAY_LEADERBOARD_TAG] },
);

/**
 * Geçmiş günlerin sıralaması: arşiv oyunları sıralamaya girmediği için o gün
 * kapandıktan sonra tablo değişmez (bkz. getLeaderboard → isRanked).
 */
export const guestLeaderboardPast = unstable_cache(
  async (date: string, difficulty: Difficulty) =>
    getLeaderboard(getDb(), { date, difficulty, userId: null }),
  ['guest-leaderboard-past'],
  { revalidate: 24 * HOUR },
);

/**
 * Arşiv sayfası: gün listesi günde bir büyür. Anahtar `today`i içerdiği için
 * gün dönünce yeni bir girdi oluşur, eskisi kendiliğinden düşer.
 */
export const guestArchiveDates = unstable_cache(
  async (today: string, offset: number, limit: number) => {
    const db = getDb();
    const [[{ total }], rows] = await Promise.all([
      db.select({ total: sql<number>`count(distinct ${puzzles.date})` })
        .from(puzzles).where(lt(puzzles.date, today)),
      db.selectDistinct({ date: puzzles.date })
        .from(puzzles).where(lt(puzzles.date, today))
        .orderBy(desc(puzzles.date))
        .limit(limit).offset(offset),
    ]);
    return { total: Number(total), dates: rows.map((r) => r.date) };
  },
  ['guest-archive-dates'],
  { revalidate: HOUR },
);

/** Başkasının profiline girişsiz bakış: seri ve takvim 10 dakika bayat olabilir. */
export const guestProfileStats = unstable_cache(
  async (username: string) => getProfileStats(getDb(), username),
  ['guest-profile-stats'],
  { revalidate: 10 * 60 },
);

/** Tarih seçicinin misafir işaretleri: yalnızca "o gün bulmaca var mı". */
export const guestCalendarDays = unstable_cache(
  // `today` anahtara girsin diye parametre: gün dönünce yeni bulmacalar
  // misafir takviminde bir saat beklemeden görünür.
  async (from: string, to: string, today: string) =>
    getCalendarDays(getDb(), { from, to, userId: null, maxDate: today }),
  ['guest-calendar-days'],
  { revalidate: HOUR },
);

/**
 * Geçmiş günlerin ızgara biçimleri. Yayınlanmış bir bulmaca değişmez, bu yüzden
 * bir gün boyunca taze sayılır; anahtar gün listesidir.
 */
export const guestDayShapes = unstable_cache(
  async (dates: string[]) => getDayShapes(getDb(), dates),
  ['guest-day-shapes'],
  { revalidate: 24 * HOUR },
);
