import { Skeleton, SkeletonPage } from '@/components/ui/Skeleton';

// Kök yükleme sınırı: kendi loading.tsx'i olmayan rotalar (ana sayfa, giriş,
// kayıt, profil, nasıl oynanır) bunu kullanır. Ana sayfanın yerleşimini tutar,
// diğerlerinde de nötr bir sayfa kabuğu olarak durur.
//
// Başlığın yerinde küçük bir "yazılıyor" kelimesi: beş hücre, sırayla dolup
// boşalan; iskeletin oyunun diliyle konuşan tek parçası.
export default function Loading() {
  return (
    <SkeletonPage className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-12">
      <div aria-hidden className="flex h-11 w-fit items-center gap-1.5 sm:h-16">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="loader-cell h-10 w-10 sm:h-14 sm:w-14" style={{ '--d': i * 110 } as React.CSSProperties} />
        ))}
      </div>
      <Skeleton className="mt-3 h-6 w-56 max-w-full" />
      <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[6.6rem] rounded-[1.4rem] md:h-[23.5rem]" />
        ))}
      </div>
      <div className="mt-3 grid gap-3 md:mt-4 md:grid-cols-[1.35fr_1fr] md:gap-4">
        <Skeleton className="h-52 rounded-[1.4rem]" />
        <Skeleton className="h-52 rounded-[1.4rem]" />
      </div>
    </SkeletonPage>
  );
}
