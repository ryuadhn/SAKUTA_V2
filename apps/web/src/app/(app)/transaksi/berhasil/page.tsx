import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { SuccessView } from "./success";

export default function TransactionSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 pt-10">
          <Skeleton className="mx-auto h-20 w-20 rounded-full" />
          <Skeleton className="mx-auto h-6 w-40" />
          <Skeleton className="h-32 w-full" />
        </div>
      }
    >
      <SuccessView />
    </Suspense>
  );
}
