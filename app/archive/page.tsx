import { and, desc, eq, inArray, lt, sql } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { AutoRefresh } from '@/components/layout/AutoRefresh';
import { ArchiveGallery } from '@/components/archive/ArchiveGallery';
import { LAUNCH_DATE, addDays, gameDay, isValidGameDate } from '@/lib/date';
import { getDb } from '@/lib/db';
import { guestArchiveDates, guestDayShapes } from '@/lib/guestCache';
import { archivePageOf } from '@/lib/game/calendar';
import { playSessions, puzzles } from '@/lib/schema';

export const metadata = {
  title: 'Arşiv',
  description: 'Harfiyen’in geçmiş bulmacaları. İstediğin günü seç ve çöz.',
};
export const dynamic = 'force-dynamic';

// Sayfa başına gün: 3 sütunlu ızgarada tam 4 sıra, 2 sütunda 6 sıra.
const PAGE_SIZE = 12;

export default async function ArchivePage(props: {
  searchParams: Promise<{ sayfa?: string; gun?: string }>;
}) {
  const searchParams = await props.searchParams;
  const db = getDb();
  const today = gameDay();
  // `gun` verilmişse `sayfa`yı EZER: takvimden bir gün seçmek, o günün
  // bulunduğu sayfaya gitmek demektir. Bağlantı paylaşılabilir ve kendini
  // anlatır ("arşivde 12 Ağustos'un olduğu sayfa").
  const jumpTo = searchParams.gun && isValidGameDate(searchParams.gun)
    && searchParams.gun >= LAUNCH_DATE && searchParams.gun < today
    ? searchParams.gun : null;
  const requested = Math.max(1, Number.parseInt(searchParams.sayfa ?? '1', 10) || 1);
  const page = jumpTo
    ? await archivePageOf(db, { date: jumpTo, pageSize: PAGE_SIZE })
    : requested;

  // Sayfalama SQL'de: eskiden tüm geçmiş günler tek seferde çekiliyordu; arşiv
  // her gün bir satır büyüdüğünden hem sorgu hem DOM sınırsız şişerdi.
  //
  // Toplam ve gün listesi birbirinden bağımsız, o yüzden PARALEL. Gün listesi
  // normalde `safePage`i (yani toplam sayfa sayısını) beklemek zorundaydı; onun
  // yerine istenen sayfa iyimser biçimde çekiliyor. Sıra dışı tek durum — URL'de
  // var olmayan bir sayfa numarası — aşağıda tek ek sorguyla toparlanıyor.
  const pageOffset = (p: number): number => (p - 1) * PAGE_SIZE;
  const datesQuery = (p: number): Promise<{ date: string }[]> => db
    .selectDistinct({ date: puzzles.date })
    .from(puzzles).where(lt(puzzles.date, today))
    .orderBy(desc(puzzles.date))
    .limit(PAGE_SIZE).offset(pageOffset(p));

  const session = await auth();
  let totalDays: number;
  let safePage: number;
  let dates: string[];
  if (!session) {
    // Girişsiz ziyaret (botlar dahil) gün listesini önbellekten alır ve
    // Neon'u uyandırmaz (bkz. lib/guestCache.ts). Gün listesi kişiye özel
    // değil; oyuncunun ✓ işaretleri aşağıda yalnızca girişte çekiliyor.
    const first = await guestArchiveDates(today, pageOffset(page), PAGE_SIZE);
    totalDays = first.total;
    safePage = Math.min(page, Math.max(1, Math.ceil(totalDays / PAGE_SIZE)));
    dates = safePage === page
      ? first.dates
      : (await guestArchiveDates(today, pageOffset(safePage), PAGE_SIZE)).dates;
  } else {
    const [[{ total }], firstTry] = await Promise.all([
      db.select({ total: sql<number>`count(distinct ${puzzles.date})` })
        .from(puzzles).where(lt(puzzles.date, today)),
      datesQuery(page),
    ]);
    totalDays = Number(total);
    safePage = Math.min(page, Math.max(1, Math.ceil(totalDays / PAGE_SIZE)));
    const dateRows = safePage === page ? firstTry : await datesQuery(safePage);
    dates = dateRows.map((r) => r.date);
  }
  const pageCount = Math.max(1, Math.ceil(totalDays / PAGE_SIZE));

  // `${date}:${difficulty}` → tamamlanan oturumun süresi. Yalnızca bu
  // sayfadaki günler sorgulanır.
  const doneMs = new Map<string, number | null>();
  if (session && dates.length > 0) {
    const mine = await db.select({
      date: puzzles.date, difficulty: puzzles.difficulty, durationMs: playSessions.durationMs,
    })
      .from(playSessions)
      .innerJoin(puzzles, eq(puzzles.id, playSessions.puzzleId))
      .where(and(
        eq(playSessions.userId, Number(session.user.id)),
        eq(playSessions.status, 'completed'),
        inArray(puzzles.date, dates),
      ));
    // Arşivde aynı bulmaca tekrar oynanabildiği için bir gün/zorluk için
    // birden çok tamamlanmış oturum olabilir — kartta EN İYİ süre gösterilir
    // (eskiden sıra rastgeleydi).
    for (const m of mine) {
      const key = `${m.date}:${m.difficulty}`;
      const prev = doneMs.get(key);
      if (prev === undefined || (m.durationMs ?? 0) < (prev ?? Number.MAX_SAFE_INTEGER)) {
        doneMs.set(key, m.durationMs);
      }
    }
  }

  // Yayınlanmış bir ızgaranın biçimi değişmez: oyuncu da misafir de önbellekten.
  const shapes = new Map((await guestDayShapes(dates))
    .map((s) => [`${s.date}:${s.difficulty}`, s.black] as const));

  return (
    <main className="page-enter mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-12">
      <AutoRefresh />
      <ArchiveGallery dates={dates} doneMs={doneMs} shapes={shapes}
        page={safePage} pageCount={pageCount} totalDays={totalDays}
        today={today} highlight={jumpTo} latest={dates[0] ?? addDays(today, -1)} />
    </main>
  );
}
