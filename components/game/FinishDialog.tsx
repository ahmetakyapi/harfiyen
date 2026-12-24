'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Share2, X } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LetterBurst } from '@/components/motion/LetterBurst';
import { useCountUp } from '@/components/motion/useCountUp';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { DIFFICULTY_LABELS } from '@/lib/difficulty';
import { buildShareText, formatDuration } from '@/lib/share';
import { percentAblative } from '@/lib/tr';
import { DIFFICULTIES, type Difficulty, type Entry } from '@/lib/types';

export type FinishStats = {
  medianMs: number | null; fasterThanPct: number | null; solverCount: number;
  previousBestMs: number | null; isPersonalBest: boolean;
};

type SolvedEntry = Entry & { word: string };

export function FinishDialog({
  open, onClose, durationMs, rank, isRanked, hintCount, puzzleNumber, difficulty, date,
  streak, stats, sessionId, siblings, gridLines, celebrate = false, isArchive = false,
}: {
  open: boolean;
  /** Verilmezse diyalog kapatılamaz (arşiv "revisit" akışında kapatılacak bir
   *  oyun ekranı yok). Verildiğinde X + Escape + arka plana dokunuş çalışır. */
  onClose?: () => void;
  durationMs: number; rank: number | null; isRanked: boolean;
  hintCount: number; puzzleNumber: number; difficulty: Difficulty; date: string;
  streak?: { current: number; best: number } | null;
  stats?: FinishStats;
  /** "Bugünün Kelimeleri" dökümü bu oturumdan çekilir. */
  sessionId?: number | null;
  /** Aynı günün öbür zorluklarının süresi (bitmemişse alan yok/null). */
  siblings?: Partial<Record<Difficulty, number | null>>;
  /** Spoiler'sız paylaşım ızgarası. */
  gridLines?: string[];
  /** Bulmaca ŞİMDİ bitti: harf yağmuru oynar. Sonradan geri dönülen sonuç
   *  ekranında (revisit) kutlama yapılmaz — o an çoktan geçti. */
  celebrate?: boolean;
  /** Geçmiş günün bulmacası: "Bugün çözenlerin…" ve "Bugünün Kelimeleri"
   *  arşivde yanlıştı — o gün çoktan kapandı. */
  isArchive?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [words, setWords] = useState<SolvedEntry[] | null>(null);
  const [wordsOpen, setWordsOpen] = useState(false);
  const [wordsError, setWordsError] = useState(false);
  const shareRef = useRef<HTMLButtonElement | null>(null);
  // Süre sıfırdan sayarak gelir: bitirme anının "skor tabelası" hissi.
  const shownMs = useCountUp(open ? durationMs : 0);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Açılışta odak diyaloğa girer ve Tab içeride döner; kapanışta odak geri
  // verilir. aria-modal="true" ilan edip bunu kurmamak, ekran okuyucu
  // kullanıcısını arkadaki grid'i okumaya bırakıyordu.
  useFocusTrap(panelRef, open);
  useEffect(() => {
    if (open) shareRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open || !onClose) return;
    const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  // Kelime dökümü YALNIZCA istendiğinde çekilir ve yalnızca oyuncunun kendi
  // TAMAMLANMIŞ oturumu için döner (sunucu tarafı sahiplik kontrolü).
  const loadWords = useCallback(async () => {
    setWordsOpen((v) => !v);
    if (words !== null || !sessionId) return;
    try {
      const res = await fetch('/api/session/words', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      if (!res.ok) throw new Error('kelime dökümü alınamadı');
      const body = (await res.json()) as { words: SolvedEntry[] };
      setWords(body.words);
    } catch {
      setWordsError(true);
    }
  }, [words, sessionId]);

  async function share(): Promise<void> {
    const text = buildShareText({
      number: puzzleNumber, difficulty, durationMs, rank, hintCount,
      isPersonalBest: stats?.isPersonalBest, fasterThanPct: stats?.fasterThanPct, gridLines,
    });
    // Mobilde işletim sisteminin kendi paylaşım sayfası açılır (WhatsApp dahil
    // doğrudan hedef listesiyle) — bu, ekran görüntüsü almaktan çok daha
    // sorunsuz bir "arkadaşına gönder" deneyimi. Masaüstünde (Web Share API
    // yok) panoya kopyalayıp kısa bir "Kopyalandı" geri bildirimi gösteririz.
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text });
      } catch {
        // kullanıcı paylaşım sayfasını iptal etti — bu bir hata değil
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // pano izni yoksa sessizce geç: metin zaten ekranda paylaşılabilir
    }
  }

  const others = DIFFICULTIES.filter((d) => d !== difficulty);
  const next = others.find((d) => siblings?.[d] === undefined);
  // Süreyi anlama çeviren TEK cümle: rekor > günün sırası > dağılım > arşiv.
  const verdict = stats?.isPersonalBest && stats.previousBestMs !== null
    ? `Yeni rekorun. Öncekinden ${formatDuration(stats.previousBestMs - durationMs)} hızlı.`
    : isRanked && rank === 1
      ? 'Bugün birincisin.'
    : isRanked && rank !== null
      ? stats && stats.fasterThanPct !== null && stats.fasterThanPct > 0
        ? `Bugün ${rank}. sıradasın, çözenlerin ${percentAblative(stats.fasterThanPct)} hızlısın.`
        : `Bugün ${rank}. sıradasın.`
      : 'Arşiv oyunu, sıralamaya girmedi.';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog" aria-modal="true" aria-label="Bulmaca tamamlandı"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
          style={{ backgroundColor: 'var(--overlay)' }}
          onClick={onClose ? (e) => { if (e.target === e.currentTarget) onClose(); } : undefined}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {celebrate && <LetterBurst />}
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            // my-auto + max-h: kısa ekranda (yatay telefon) kart taşarsa
            // kendi içinde kaydırılır, düğmeler erişilemez kalmaz.
            className="relative z-10 my-auto w-full max-w-sm overflow-hidden rounded-[1.25rem] bg-[var(--paper-raised)] text-center shadow-2xl">
            {onClose && (
              // Kapatınca altta ÇÖZÜLMÜŞ grid kalır. Kare bulmacanın en doyurucu
              // anı — "hangi kelimeler çıkmış" — eskiden tamamen kapalıydı:
              // diyaloğun kapatma yolu hiç yoktu.
              <button type="button" onClick={onClose} aria-label="Kapat, çözülmüş bulmacaya bak"
                className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-[var(--ink-soft)] transition-colors hover:bg-[var(--paper)]">
                <X aria-hidden className="h-5 w-5" />
              </button>
            )}
            <div className="finish-card px-6 pb-6 pt-12">
              <p className="finish-title font-display-flourish font-display text-4xl">{DIFFICULTY_LABELS[difficulty]} Bitti!</p>
              <p className="finish-time mt-3 font-mono text-6xl font-semibold tabular-nums tracking-tight">
                {/* Ekran okuyucu sayan ara değerleri değil, gerçek süreyi okur. */}
                <span className="sr-only">{formatDuration(durationMs)}</span>
                <span aria-hidden>{formatDuration(shownMs)}</span>
              </p>
              <p className="mx-auto mt-4 max-w-[28ch] text-lg leading-snug">{verdict}</p>
              {(hintCount > 0 || (streak && streak.current > 1)) && (
                <p className="mt-1 text-[var(--ink-soft)]">
                  {[
                    streak && streak.current > 1 ? `${streak.current} günlük seri` : null,
                    hintCount > 0 ? `${hintCount} harf açıldı` : null,
                  ].filter(Boolean).join(', ')}
                </p>
              )}

              <div className="finish-actions mt-8 flex flex-col gap-2">
                <button type="button" onClick={share} ref={shareRef} className="btn btn-primary text-base">
                  {copied ? <Check aria-hidden className="h-4 w-4" /> : <Share2 aria-hidden className="h-4 w-4" />}
                  {copied ? 'Kopyalandı' : 'Sonucu Paylaş'}
                </button>
                {next
                  ? (
                    <Link href={`/play/${date}/${next}`} className="btn btn-secondary text-base">
                      Sıradaki: {DIFFICULTY_LABELS[next]}
                    </Link>
                  )
                  : <Link href={isArchive ? '/archive' : '/'} className="btn btn-secondary text-base">{isArchive ? 'Arşive Dön' : 'Ana Sayfa'}</Link>}
              </div>
              <div className="mt-2 flex justify-center">
                <Link href={`/leaderboard?date=${date}&difficulty=${difficulty}`} className="btn btn-quiet btn-sm">Sıralama</Link>
                {/* Kelime dökümü: cevaplar yalnızca oyuncunun kendi
                    tamamlanmış oturumuna açılır. */}
                {sessionId != null && (
                  <button type="button" onClick={loadWords} aria-expanded={wordsOpen} className="btn btn-quiet btn-sm">
                    Kelimeler
                  </button>
                )}
              </div>
              {wordsOpen && (
                <div className="mt-3 max-h-60 overflow-y-auto overscroll-contain text-left">
                  {wordsError && <p className="py-2 text-center text-[var(--ink-soft)]">Kelimeler alınamadı.</p>}
                  {!wordsError && words === null && <p className="py-2 text-center text-[var(--ink-soft)]">Yükleniyor…</p>}
                  {words !== null && (
                    <ul className="grid gap-3">
                      {words.map((w) => (
                        <li key={`${w.no}:${w.dir}`}>
                          <span className="block font-semibold">{w.word}</span>
                          <span className="block text-sm leading-snug text-[var(--ink-soft)]">{w.clue}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
