import { describe, expect, it } from "vitest";

import { formatNumber, formatRupiah, parseAmountInput } from "./money";

describe("formatRupiah", () => {
  it("memformat ribuan dengan titik", () => {
    expect(formatRupiah(35_000)).toBe("Rp35.000");
  });

  it("menangani nol", () => {
    expect(formatRupiah(0)).toBe("Rp0");
  });

  it("mempertahankan tanda negatif", () => {
    expect(formatRupiah(-5_000)).toBe("-Rp5.000");
  });

  it("membulatkan nilai pecahan", () => {
    expect(formatRupiah(1_500.6)).toBe("Rp1.501");
  });

  it("memformat nominal batas atas", () => {
    expect(formatRupiah(999_999_999_999)).toBe("Rp999.999.999.999");
  });

  it("mengembalikan Rp0 untuk nilai tidak valid", () => {
    expect(formatRupiah(Number.NaN)).toBe("Rp0");
  });
});

describe("formatNumber", () => {
  it("memakai pemisah ribuan tanpa mata uang", () => {
    expect(formatNumber(1_250_000)).toBe("1.250.000");
  });
});

describe("parseAmountInput", () => {
  it.each([
    ["35rb", 35_000],
    ["35 rb", 35_000],
    ["50k", 50_000],
    ["2,5jt", 2_500_000],
    ["3juta", 3_000_000],
    ["35.000", 35_000],
    ["Rp 35.000", 35_000],
    ["rp25000", 25_000],
    ["1.250.000", 1_250_000],
    ["100000", 100_000],
  ])("membaca %s sebagai %d", (input, expected) => {
    expect(parseAmountInput(input)).toBe(expected);
  });

  it.each([[""], ["   "], ["0"], ["abc"], ["12abc"], ["-5000"], ["1,2,3"]])(
    "menolak masukan %j",
    (input) => {
      expect(parseAmountInput(input)).toBeNull();
    },
  );
});
