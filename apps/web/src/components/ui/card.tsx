import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Padding bawaan Figma: 17px kiri-kanan, 13px atas-bawah. */
  flush?: boolean;
}

export function Card({ className = "", children, flush = false, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={[
        "rounded-card bg-paper-0 shadow-card",
        flush ? "" : "px-[17px] py-[13px]",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}
