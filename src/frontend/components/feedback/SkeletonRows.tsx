import { Skeleton } from '@/frontend/components/ui/skeleton';

export const SkeletonRows = ({ rows = 6, height = 44, label = 'Loading' }: { rows?: number; height?: number; label?: string }) => (
  <div className="grid gap-2 p-3" role="status" aria-label={label}>
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} style={{ height }} />
    ))}
  </div>
);
