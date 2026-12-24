import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { SceneTile } from '@/components/howto/SceneTile';
import { ClockScene, CrossScene, DirectionScene, HintScene, TypeScene, WrongScene } from '@/components/howto/Scenes';
import { KineticTitle } from '@/components/motion/KineticTitle';

export const metadata = {
  title: 'Nasıl Oynanır',
  description: 'Harfiyen nasıl oynanır: ipuçları, kesişimler, harf açma ve süre.',
};

const KEYS = [
  ['Oklar', 'Kareler arasında gezinir'],
  ['Boşluk', 'Yönü değiştirir'],
  ['Enter', 'Sonraki kelimeye geçer'],
  ['Shift + Enter', 'Önceki kelimeye döner'],
] as const;

export default function HowToPlayPage() {
  return (
    <main className="page-enter mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-12">
      <KineticTitle text="Nasıl Oynanır?" className="page-title" />
      <p className="rise mt-2 max-w-[48ch] text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
        İpucunu oku, kelimeyi karelere yaz. Bulmaca, bütün kelimeler yeşile dönünce biter.
      </p>

      <ol className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-6 md:gap-4">
        <SceneTile as="li" className="grid-paper md:col-span-4" title="İpucunu Oku, Yaz"
          scene={<TypeScene size="clamp(2.3rem, 10.4vw, 4.4rem)" />}>
          İpucu tahtanın üstünde durur. Harf yazdıkça imleç sıradaki boş kareye geçer.
        </SceneTile>
        <SceneTile as="li" className="bg-[var(--paper-raised)] md:col-span-2" title="Yönü Değiştir" scene={<DirectionScene />}>
          Aynı kareye ikinci kez dokun, soldan sağa ile yukarıdan aşağıya arasında geç.
        </SceneTile>
        <SceneTile as="li" className="bg-[var(--wash)] md:col-span-3" title="Kesişimlerden Yararlan" scene={<CrossScene />}>
          Doğru biten kelime yeşile döner ve onu kesen kelimelere hazır harf bırakır.
        </SceneTile>
        <SceneTile as="li" className="bg-[var(--paper-raised)] md:col-span-3" title="Yanlıştan Korkma" scene={<WrongScene size="clamp(2.6rem, 6vw, 3.6rem)" />}>
          Hatalı kelime sarsılır ve boşalır. Açtığın harflerle doğru kelimelerin harfleri yerinde kalır.
        </SceneTile>
        <SceneTile as="li" className="bg-[var(--diff-easy-soft)] md:col-span-3" title="Takılınca Harf Aç" scene={<HintScene />}>
          Seçtiğin karenin harfi açılır, sürene 15 saniye eklenir. Açılan harf köşesindeki üçgenle işaretlenir.
        </SceneTile>
        <SceneTile as="li" className="grid-paper md:col-span-3" title="Süreni Yarıştır" scene={<ClockScene />}>
          Süre Başla dediğin an işler. Her sabah 09:00’da üç yeni bulmaca ve boş bir sıralama gelir.
        </SceneTile>
      </ol>

      {/* Yalnızca fareli cihazda: dokunmatikte bu tuşlar yok. */}
      <section className="reveal panel mt-4 hidden items-center justify-between gap-8 p-6 [@media(hover:hover)_and_(pointer:fine)]:lg:flex">
        <h2 className="shrink-0 font-display text-2xl">Klavye Kısayolları</h2>
        <dl className="grid grid-cols-[auto_auto] gap-x-10 gap-y-3">
          {KEYS.map(([key, what]) => (
            <div key={key} className="flex items-center gap-2.5">
              <dt><kbd className="kbd">{key}</kbd></dt>
              <dd className="text-sm text-[var(--ink-soft)]">{what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="reveal mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary text-base">
          Bugünün Bulmacaları <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
        </Link>
        <Link href="/archive" className="btn btn-secondary text-base">Arşivde Pratik Yap</Link>
      </div>
    </main>
  );
}
