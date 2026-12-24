import { Skeleton, SkeletonPage } from '@/components/ui/Skeleton';

// Sıralama sayfanın en ağır sorgusu; iskelet gerçek yerleşime oturur ki veri
// geldiğinde hiçbir şey yerinden oynamasın.
export default function Loading() {
  return (
    <SkeletonPage className="mx-auto max-w-2xl px-4 pb-20 pt-8 sm:pt-14">
      <Skeleton className="h-11 w-56 sm:h-14" />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <Skeleton className="h-12 sm:w-72" />
        <Skeleton className="h-12 sm:w-52" />
      </div>
      <div className="mt-8 grid gap-2">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-10" />)}
      </div>
    </SkeletonPage>
  );
}
