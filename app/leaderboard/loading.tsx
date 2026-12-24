import { Skeleton, SkeletonPage } from '@/components/ui/Skeleton';

// Sıralama sayfanın en ağır sorgusu; iskelet gerçek yerleşime oturur ki veri
// geldiğinde hiçbir şey yerinden oynamasın.
export default function Loading() {
  return (
    <SkeletonPage className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 pb-16 pt-8 sm:pt-12 lg:grid-cols-[21rem_1fr] lg:gap-14">
      <div>
        <Skeleton className="h-11 w-56 sm:h-16" />
        <div className="mt-5 flex items-center justify-between gap-2">
          <Skeleton className="h-11 w-11" />
          <Skeleton className="h-11 w-44" />
          <Skeleton className="h-11 w-11" />
        </div>
        <Skeleton className="mt-3 h-[3.4rem]" />
        <Skeleton className="mt-4 h-12" />
      </div>
      <div>
        <Skeleton className="h-[19.5rem] rounded-[1.4rem] sm:h-[22rem]" />
        <Skeleton className="mt-3 h-80 rounded-[1.4rem] md:mt-4" />
      </div>
    </SkeletonPage>
  );
}
