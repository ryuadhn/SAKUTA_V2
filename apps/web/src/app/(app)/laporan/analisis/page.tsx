import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { AnalisisView } from "./analisis-view";

export const metadata = { title: "Analisis pengeluaran" };

export default function AnalisisPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3 px-5 pt-4">
          <Skeleton className="h-[156px] w-full rounded-[22px]" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <AnalisisView />
    </Suspense>
  );
}
