import Link from 'next/link';
import { DirectionScene, HintScene, TypeScene, WrongScene } from '@/components/howto/Scenes';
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

const RULES = [
  { title: 'İpucunu Oku, Yaz', scene: <TypeScene size="2.35rem" />, text: 'İpucu tahtanın üstünde durur. Harf yazdıkça sıradaki boş kareye geçersin.' },
  { title: 'Yönü Değiştir', scene: <DirectionScene size="2.35rem" />, text: 'Aynı kareye ikinci kez dokununca yatay kelimeden dikey kelimeye geçersin.' },
  { title: 'Doğru Yeşil, Yanlış Boş', scene: <WrongScene size="2.35rem" />, text: 'Doğru kelime yeşile döner ve kilitlenir. Yanlış kelime kendiliğinden boşalır.' },
  { title: 'Takılınca Harf Aç', scene: <HintScene size="2.35rem" />, text: 'Seçtiğin karenin harfi açılır, sürene 15 saniye eklenir.' },
];

export default function HowToPlayPage() {
  return (
    <main className="page-enter mx-auto max-w-3xl px-4 pb-20 pt-8 sm:pt-14">
      <KineticTitle text="Nasıl Oynanır?" className="page-title" />
      <p className="rise mt-2 max-w-[46ch] text-lg text-[var(--ink-soft)]" style={{ '--i': 2 } as React.CSSProperties}>
        Bütün kelimeler yeşile dönünce bulmaca biter. Süren, Başla dediğin an işler.
      </p>

      <ol className="mt-12 grid gap-14 sm:mt-16 sm:gap-20">
        {RULES.map(({ title, scene, text }) => (
          <li key={title} className="reveal grid items-center gap-5 sm:grid-cols-[21rem_1fr] sm:gap-12">
            <div className="justify-self-start">{scene}</div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl">{title}</h2>
              <p className="mt-1.5 max-w-[40ch] text-lg leading-relaxed text-[var(--ink-soft)]">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Yalnızca fareli cihazda: dokunmatikte bu tuşlar yok. */}
      <section className="mt-20 hidden [@media(hover:hover)_and_(pointer:fine)]:lg:block">
        <h2 className="font-display text-3xl">Klavye Kısayolları</h2>
        <dl className="mt-4 grid grid-cols-2 gap-x-12 gap-y-3">
          {KEYS.map(([key, what]) => (
            <div key={key} className="flex items-center gap-3">
              <dt><kbd className="kbd">{key}</kbd></dt>
              <dd className="text-[var(--ink-soft)]">{what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Link href="/" className="btn btn-primary mt-14 text-base sm:mt-20">Bugünün Bulmacaları</Link>
    </main>
  );
}
