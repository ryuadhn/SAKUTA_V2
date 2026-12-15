"use client";

import { useMemo, useState } from "react";

import { Amount } from "@/components/app/amount";
import { EyeToggle } from "@/components/app/eye-toggle";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { useGoals } from "@/features/goals/hooks";
import type { SavingGoal } from "@/lib/api/types";

import { ContributeSheet, GoalFormSheet } from "./goal-sheets";

export default function TargetPage() {
  const goals = useGoals();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SavingGoal | null>(null);
  const [contributing, setContributing] = useState<SavingGoal | null>(null);

  const list = useMemo(() => goals.data ?? [], [goals.data]);
  const totalSaved = useMemo(() => list.reduce((sum, g) => sum + g.current_amount, 0), [list]);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  return (
    <div className="pb-6">
      <div className="px-5 pt-5">
        <PageHeader title="Target tabungan" subtitle="Wujudkan rencana keuanganmu" back />
      </div>

      <section className="relative mx-5 mt-4 overflow-hidden rounded-[22px] bg-ink-900 p-5 text-paper-0 shadow-saldo">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium text-sage-300">Total tabungan terkumpul</p>
          <EyeToggle />
        </div>
        <p className="tabular mt-1.5 text-[28px] font-extrabold tracking-[-1px] text-lime-400">
          <Amount value={totalSaved} />
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={openNew}
            className="w-full rounded-[12px] bg-lime-400 py-2.5 text-[12px] font-bold text-ink-900"
          >
            + Buat target baru
          </button>
        </div>
      </section>

      <div className="px-5 pt-5">
        {goals.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full rounded-[18px]" />
            <Skeleton className="h-28 w-full rounded-[18px]" />
          </div>
        ) : goals.isError ? (
          <Empty
            title="Target gagal dimuat"
            description="Periksa koneksi lalu coba lagi."
            action={<Button variant="secondary" size="sm" onClick={() => goals.refetch()}>Coba lagi</Button>}
          />
        ) : list.length === 0 ? (
          <Empty
            title="Belum ada target tabungan"
            description="Buat target pertamamu untuk dana darurat, gadget, atau liburan."
            action={<Button size="sm" onClick={openNew}>Buat target</Button>}
          />
        ) : (
          <div className="space-y-3">
            {list.map((goal) => {
              const pct = Math.min(
                100,
                Math.round((goal.current_amount / Math.max(1, goal.target_amount)) * 100),
              );
              const done = goal.current_amount >= goal.target_amount;
              return (
                <div
                  key={goal.id}
                  className="rounded-[18px] border border-line bg-paper-0 p-4 shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(goal);
                        setFormOpen(true);
                      }}
                      className="min-w-0 text-left"
                    >
                      <p className="truncate text-[14.5px] font-bold tracking-[-0.2px] text-ink-700">
                        {goal.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        <Amount value={goal.current_amount} /> dari <Amount value={goal.target_amount} />
                      </p>
                    </button>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        done ? "bg-lime-400 text-ink-900" : "bg-paper-100 text-green-700"
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-3">
                    <ProgressBar percent={pct} tone={done ? "lime" : "solid"} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      {goal.target_date ? `Target: ${goal.target_date}` : "Tanpa tenggat"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setContributing(goal)}
                      className="rounded-[10px] bg-paper-100 px-3 py-1.5 text-[11.5px] font-bold text-ink-700"
                    >
                      + Setor
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <GoalFormSheet
        key={formOpen ? `goal-${editing?.id ?? "new"}` : "goal-closed"}
        open={formOpen}
        editing={editing}
        onClose={() => setFormOpen(false)}
      />
      <ContributeSheet
        key={contributing ? `contrib-${contributing.id}` : "contrib-closed"}
        goal={contributing}
        onClose={() => setContributing(null)}
      />
    </div>
  );
}
