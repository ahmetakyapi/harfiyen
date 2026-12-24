import { Skeleton, SkeletonPage } from '@/components/ui/Skeleton';

// Kök yükleme sınırı: kendi loading.tsx'i olmayan rotalar (ana sayfa, giriş,
// kayıt, profil, nasıl oynanır) bunu kullanır. Ana sayfanın yerleşimini tutar,
// diğerlerinde de nötr bir sayfa kabuğu olarak durur.
//
// Başlığın yerinde küçük bir "yazılıyor" kelimesi: beş hücre, sırayla dolup
// boşalan; iskeletin oyunun diliyle konuşan tek parçası.
export default function Loading() {
  return (
    <SkeletonPage className="mx-auto max-w-3xl px-4 pb-20 pt-8 sm:pt-14">
      <div aria-hidden className="flex h-11 w-fit items-center gap-1.5 sm:h-16">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="loader-cell h-10 w-10 sm:h-14 sm:w-14" style={{ '--d': i * 110 } as React.CSSProperties} />
        ))}
      </div>
      <Skeleton className="mt-3 h-6 w-56 max-w-full" />
      <Skeleton className="mt-8 h-80 rounded-[1.25rem]" />
      <Skeleton className="mt-4 h-14" />
      <Skeleton className="mt-3 h-14" />
    </SkeletonPage>
  );
}
