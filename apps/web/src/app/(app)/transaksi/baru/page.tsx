import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { TransactionForm } from "./form";

export default function NewTransactionPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      <TransactionForm />
    </Suspense>
  );
}
