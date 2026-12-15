import Image from "next/image";

/**
 * Ikon kategori memakai aset SVG Figma apa adanya (ukuran & rasio asli),
 * lalu digambar dengan tinggi `size` agar tidak gepeng.
 */
const ASSETS: Record<string, { src: string; w: number; h: number }> = {
  utensils: { src: "/figma/icon/utensils.svg", w: 15.58, h: 15.58 },
  bus: { src: "/figma/icon/bus.svg", w: 14.22, h: 15.8 },
  "shopping-bag": { src: "/figma/icon/bag.svg", w: 15.58, h: 15.58 },
  gamepad: { src: "/figma/icon/gamepad.svg", w: 17.38, h: 12.64 },
  wallet: { src: "/figma/icon/wallet.svg", w: 12.6, h: 13.2644 },
  "hand-coins": { src: "/figma/icon/wallet.svg", w: 12.6, h: 13.2644 },
  tag: { src: "/figma/icon/tag.svg", w: 15.8, h: 15.8 },
};

/**
 * Warna tile persis Figma (solid, bukan turunan warna kategori).
 * Kunci memakai nama ikon karena itulah yang stabil antar layar.
 */
const TILE: Record<string, string> = {
  utensils: "#d7ff52",
  bus: "#dce9e2",
  "shopping-bag": "#fbefdc",
  gamepad: "#dde7e3",
  wallet: "#dce9e2",
  "hand-coins": "#d7ff52",
  tag: "#dce9e2",
};

/** Beberapa layar memakai glif dengan warna berbeda untuk tile yang sama. */
const TILE_GLYPH: Record<string, Record<string, string>> = {
  "#fbefdc": { "shopping-bag": "/figma/icon/bag-amber.svg" },
  "#dde7e3": { gamepad: "/figma/icon/gamepad-dark.svg" },
};

interface CategoryIconProps {
  name: string;
  /** Warna tile; default mengikuti peta Figma di atas. */
  color?: string;
  /** Ukuran tile dalam px. Tile hanya muncul kalau `tile` diisi. */
  tile?: number;
  /** Sisi kotak glif dalam px; glif diskalakan agar muat, rasio dijaga. Default 44% dari tile. */
  size?: number;
  /** Tile bulat penuh (dipakai baris riwayat). */
  round?: boolean;
  className?: string;
  glyphClassName?: string;
}

export function CategoryIcon({
  name,
  color,
  tile,
  size,
  round = false,
  className = "",
  glyphClassName = "",
}: CategoryIconProps) {
  const asset = ASSETS[name];
  const fill = color ?? TILE[name] ?? "#dce9e2";
  const src = asset ? (TILE_GLYPH[fill.toLowerCase()]?.[name] ?? asset.src) : null;
  const box = size ?? (tile ? Math.round(tile * 0.44) : 14);
  const scale = asset ? box / Math.max(asset.w, asset.h) : 1;
  const width = asset ? asset.w * scale : box;
  const height = asset ? asset.h * scale : box;

  const glyph = src ? (
    <Image
      src={src}
      alt=""
      width={Math.round(width * 100) / 100}
      height={Math.round(height * 100) / 100}
      aria-hidden
      className={[className, glyphClassName].filter(Boolean).join(" ")}
    />
  ) : (
    <span className="text-[11px] font-bold" style={{ color: "#10211d" }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );

  if (!tile) return glyph;

  return (
    <span
      aria-hidden
      className={[
        "flex shrink-0 items-center justify-center",
        round ? "rounded-full" : "rounded-[9px]",
      ].join(" ")}
      style={{ width: tile, height: tile, backgroundColor: fill }}
    >
      {glyph}
    </span>
  );
}
