import { Skeleton, SkeletonPage } from '@/components/ui/Skeleton';

// Gerçek yerleşimin ölçüleri: solda başlık, sağda "Güne Git", altında gün kartları.
export default function Loading() {
  return (
    <SkeletonPage className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Skeleton className="h-11 w-40 sm:h-16" />
          <Skeleton className="mt-3 h-6 w-80 max-w-full" />
        </div>
        <Skeleton className="h-11 w-36" />
      </div>
      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[15.5rem] rounded-[1.4rem] lg:h-[17rem]" />
        ))}
      </div>
    </SkeletonPage>
  );
}
