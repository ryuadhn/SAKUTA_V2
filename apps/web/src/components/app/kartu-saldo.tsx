import Image from "next/image";

import { Amount } from "./amount";
import { EyeToggle } from "./eye-toggle";

interface KartuSaldoProps {
  balance: number;
  income: number;
  expense: number;
}

export function KartuSaldo({ balance, income, expense }: KartuSaldoProps) {
  return (
    <section
      aria-label="Total saldo"
      className="relative h-[148px] overflow-hidden rounded-[24px] bg-ink-900 shadow-saldo"
    >
      <Image
        src="/figma/brand/flower-outer.svg"
        alt=""
        width={240}
        height={240}
        aria-hidden
        className="pointer-events-none absolute -top-[92px] left-[215px]"
      />
      <Image
        src="/figma/brand/flower-mid.svg"
        alt=""
        width={171}
        height={171}
        aria-hidden
        className="pointer-events-none absolute -top-[57px] left-[250px]"
      />
      <Image
        src="/figma/brand/flower-core.svg"
        alt=""
        width={44}
        height={44}
        aria-hidden
        className="pointer-events-none absolute left-[313px] top-[6px]"
      />

      <div className="absolute left-[22px] top-[20px] flex items-center gap-[6px]">
        <p className="text-[11px] font-bold tracking-[1.1px] text-sage-500">TOTAL SALDO</p>
        <EyeToggle className="-my-1" />
      </div>
      <p className="tabular absolute left-[20px] top-[40px] text-[31px] font-extrabold leading-none tracking-[-1.3px] text-paper-0">
        <Amount value={balance} />
      </p>

      <div className="absolute left-[22px] top-[90px] flex w-[306px] gap-[10px]">
        <Stat label="Pemasukan" value={income} dot="bg-lime-400" valueClass="text-paper-0" />
        <Stat
          label="Pengeluaran"
          value={expense}
          dot="bg-sage-500"
          valueClass="text-sage-200"
        />
      </div>

      <Image
        src="/figma/brand/spark.svg"
        alt=""
        width={78}
        height={44}
        aria-hidden
        className="absolute left-[250px] top-[92px]"
      />
    </section>
  );
}

interface StatProps {
  label: string;
  value: number;
  dot: string;
  valueClass: string;
}

function Stat({ label, value, dot, valueClass }: StatProps) {
  return (
    <div className="w-[110px]">
      <div className="flex items-center gap-[5px]">
        <span aria-hidden className={["size-1 rounded-[2px]", dot].join(" ")} />
        <span className="text-[11px] font-semibold text-sage-500">{label}</span>
      </div>
      <p className={["tabular mt-[3px] text-[14px] font-bold tracking-[-0.3px]", valueClass].join(" ")}>
        <Amount value={value} />
      </p>
    </div>
  );
}
