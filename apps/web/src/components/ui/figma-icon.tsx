import Image from "next/image";

/**
 * Ikon diambil apa adanya dari Figma (public/figma/icon|nav|brand).
 * Warna sudah menyatu di dalam SVG, jadi tidak ada pewarnaan ulang di sini.
 */
export type IconName =
  | "back"
  | "more"
  | "chevron-right"
  | "chevron-right-sm"
  | "check-circle"
  | "plus-circle"
  | "pencil"
  | "info"
  | "lock"
  | "eye"
  | "arrow-circle"
  | "arrow-in"
  | "bulb"
  | "coffee"
  | "settings"
  | "logout"
  | "x"
  | "swap"
  | "calendar"
  | "clock"
  | "chart"
  | "list"
  | "search"
  | "utensils"
  | "wallet"
  | "car"
  | "bag"
  | "gamepad"
  | "chat";

const SIZES: Record<IconName, number> = {
  back: 40,
  more: 40,
  "chevron-right": 18,
  "chevron-right-sm": 12,
  "check-circle": 16,
  "plus-circle": 16,
  pencil: 16,
  info: 16,
  lock: 16,
  eye: 16,
  "arrow-circle": 18,
  "arrow-in": 26,
  bulb: 20,
  coffee: 20,
  settings: 16,
  logout: 16,
  x: 30,
  swap: 20,
  calendar: 24,
  clock: 22,
  chart: 22,
  list: 14,
  search: 16,
  utensils: 16,
  wallet: 14,
  car: 16,
  bag: 16,
  gamepad: 16,
  chat: 22,
};

interface FigmaIconProps {
  name: IconName;
  /** Ukuran gambar dalam px; default mengikuti ukuran asli di Figma. */
  size?: number;
  className?: string;
}

export function FigmaIcon({ name, size, className = "" }: FigmaIconProps) {
  const px = size ?? SIZES[name];
  return (
    <Image
      src={`/figma/icon/${name}.svg`}
      alt=""
      width={px}
      height={px}
      aria-hidden
      className={className}
    />
  );
}
