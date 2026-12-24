import Link from 'next/link';
import { KineticTitle } from '@/components/motion/KineticTitle';

export const metadata = { title: 'Sayfa Bulunamadı' };

// "404" üç bulmaca hücresi olarak yukarıdan düşer; ortadaki sıfır, yanlış
// tamamlanmış bir kelime gibi sarsılır ve kırmızıya döner — oyunun kendi
// "bu doğru değil" dili.
const TILES = [
  { ch: '4', r: -14 },
  { ch: '0', r: 10, wrong: true },
  { ch: '4', r: -6 },
];

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[72vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <div aria-hidden className="flex gap-2">
        {TILES.map((t, i) => (
          <span key={i} style={{ '--i': i, '--r': t.r } as React.CSSProperties}
            className={`${t.wrong ? 'drop-tile-shake border-[var(--wrong)] bg-[var(--wrong-soft)] text-[var(--wrong)]' : 'drop-tile border-[var(--line)] bg-[var(--cell)] text-[var(--ink)]'} relative flex h-[5.5rem] w-[5.5rem] items-center justify-center rounded-xl border-2 font-display font-semibold shadow-[0_18px_40px_-28px_var(--shade)] sm:h-32 sm:w-32`}>
            {i === 0 && <span className="absolute left-1.5 top-1 font-sans text-[0.65rem] font-bold text-[var(--ink-soft)]">1</span>}
            <span className="text-[2.6rem] leading-none sm:text-7xl">{t.ch}</span>
          </span>
        ))}
      </div>
      <p className="sr-only">404</p>
      <KineticTitle text="Bu Sayfa Basılmamış" className="section-title mt-8" />
      <p className="rise mt-3 text-lg text-[var(--ink-soft)]" style={{ '--i': 4 } as React.CSSProperties}>
        Aradığın bulmaca ya da profil burada değil.
      </p>
      <div className="rise mt-7 flex flex-wrap justify-center gap-3" style={{ '--i': 5 } as React.CSSProperties}>
        <Link href="/" className="btn btn-primary">Bugünün Bulmacaları</Link>
        <Link href="/archive" className="btn btn-secondary">Arşive Git</Link>
      </div>
    </main>
  );
}
