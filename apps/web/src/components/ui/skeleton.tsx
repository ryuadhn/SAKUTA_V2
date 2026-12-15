interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div aria-hidden className={["animate-pulse rounded-control bg-sage-300/40", className].join(" ")} />;
}
