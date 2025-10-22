interface SkeletonLoaderProps {
  className?: string;
  count?: number;
}

export function SkeletonLoader({ className = '', count = 1 }: SkeletonLoaderProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`animate-pulse bg-gray-700/50 rounded ${className}`}
        />
      ))}
    </>
  );
}

export function ChartSkeleton() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="space-y-4 w-full px-4">
        <SkeletonLoader className="h-8 w-3/4 mx-auto" />
        <SkeletonLoader className="h-64 w-full" />
        <div className="flex gap-4 justify-center">
          <SkeletonLoader className="h-4 w-20" />
          <SkeletonLoader className="h-4 w-20" />
          <SkeletonLoader className="h-4 w-20" />
        </div>
      </div>
    </div>
  );
}
