import { Flame } from 'lucide-react';

// Seri rozeti. Sayı tablodaki değil BUGÜN geçerli olan seridir (liveStreak):
// kopmuş bir seriyi "5 günlük seri" diye göstermek, oyuncuya olmayan bir şeyi
// vaat ediyordu. "Bugün oynamazsan kopar" hatırlatması ana sayfada, yanındaki
// hafta şeridindedir.
export function StreakBadge({ current, best }: { current: number; best: number }) {
  return (
    <div className="flex items-center gap-3">
      {/* Alev her iki temada da sabit sıcak amber: seri = ateş, mavi alev olmaz. */}
      <Flame aria-hidden className={`h-9 w-9 ${current > 0 ? 'fill-[color:color-mix(in_srgb,var(--flame)_30%,transparent)] text-[var(--flame)]' : 'text-[var(--ink-soft)]'}`} strokeWidth={1.75} />
      <p>
        <span className="block font-display text-2xl leading-tight">
          {current > 0 ? `${current} Günlük Seri` : best > 0 ? 'Seri Koptu' : 'Henüz Seri Yok'}
        </span>
        <span className="block text-sm text-[var(--ink-soft)]">
          {best > 0 ? `En iyi serin ${best} gün` : 'Bugün bir bulmaca bitir, serin başlasın'}
        </span>
      </p>
    </div>
  );
}
