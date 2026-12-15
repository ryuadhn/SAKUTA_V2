"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { AddSheet } from "@/components/app/add-sheet";
import { BottomNav } from "@/components/app/bottom-nav";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-provider";

const TABS = ["/riwayat", "/budget", "/laporan", "/profil"];

export default function AppLayout({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    if (status === "anonymous") router.replace("/masuk");
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="space-y-4 px-5 pt-10">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const active = TABS.find((tab) => pathname.startsWith(tab)) ?? "/";
  const bare = pathname.startsWith("/transaksi/chat");

  return (
    <>
      <main className={bare ? "" : "pb-28"}>{children}</main>
      {bare ? null : <BottomNav active={active} onAdd={() => setAddOpen(true)} />}
      <AddSheet open={addOpen} onClose={() => setAddOpen(false)} />
    </>
  );
}
