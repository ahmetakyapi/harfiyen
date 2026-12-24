import { Skeleton, SkeletonPage } from '@/components/ui/Skeleton';

// Gerçek yerleşimin ölçüleri: başlık, ay adı, gün satırları.
export default function Loading() {
  return (
    <SkeletonPage className="mx-auto max-w-2xl px-4 pb-20 pt-8 sm:pt-14">
      <Skeleton className="h-11 w-40 sm:h-14" />
      <Skeleton className="mt-3 h-6 w-72 max-w-full" />
      <Skeleton className="mt-10 h-8 w-40" />
      <div className="mt-3 grid gap-3">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-11" />)}
      </div>
    </SkeletonPage>
  );
}
