import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface ListRowProps {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  value?: ReactNode;
  onClick?: () => void;
  href?: string;
}

export function ListRow({ icon, title, subtitle, value, onClick, href }: ListRowProps) {
  const content = (
    <>
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium text-ink-900">{title}</span>
        {subtitle ? <span className="block truncate text-[13px] text-slate-500">{subtitle}</span> : null}
      </span>
      {value ? <span className="tabular shrink-0 text-right text-[15px]">{value}</span> : null}
      {href || onClick ? <ChevronRight className="size-4 shrink-0 text-slate-500" aria-hidden /> : null}
    </>
  );

  const className =
    "flex w-full min-h-14 items-center gap-3 rounded-control px-1 py-2 text-left hover:bg-paper-50";

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}
