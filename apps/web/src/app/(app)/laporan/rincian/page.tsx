import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { RincianView } from "./rincian-view";

export const metadata = { title: "Rincian pengeluaran" };

export default function RincianPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3 px-5 pt-4">
          <Skeleton className="h-[132px] w-full rounded-[22px]" />
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      }
    >
      <RincianView />
    </Suspense>
  );
}
