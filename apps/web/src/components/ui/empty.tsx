import type { ReactNode } from "react";

interface EmptyProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function Empty({ icon, title, description, action }: EmptyProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-sage-300 bg-paper-0 px-6 py-10 text-center">
      {icon ? (
        <span className="flex size-12 items-center justify-center rounded-full bg-paper-50 text-green-600">
          {icon}
        </span>
      ) : null}
      <div className="space-y-1">
        <p className="text-[15px] font-semibold text-ink-900">{title}</p>
        <p className="text-[13px] text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}
