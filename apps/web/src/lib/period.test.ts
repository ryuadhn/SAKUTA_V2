import { describe, expect, it } from "vitest";

import {
  addDays,
  addMonths,
  currentMonth,
  dayKey,
  dayLabel,
  formatDate,
  monthLabel,
  shortMonthLabel,
  timeOfDay,
  todayIso,
} from "./period";

describe("todayIso", () => {
  it("memakai tanggal WIB, bukan UTC", () => {
    // 17:30 UTC = 00:30 WIB keesokan harinya.
    expect(todayIso(new Date("2026-12-15T17:30:00Z"))).toBe("2026-12-16");
  });

  it("tetap di hari yang sama sebelum tengah malam WIB", () => {
    expect(todayIso(new Date("2026-12-15T16:59:00Z"))).toBe("2026-12-15");
  });
});

describe("currentMonth", () => {
  it("mengambil bulan berjalan dalam WIB", () => {
    expect(currentMonth(new Date("2026-12-31T18:00:00Z"))).toBe("2027-01");
  });
});

describe("addMonths", () => {
  it("mundur melewati tahun", () => {
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });

  it("maju melewati tahun", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
  });

  it("tidak berubah saat delta nol", () => {
    expect(addMonths("2026-06", 0)).toBe("2026-06");
  });

  it("menangani lompatan dua belas bulan", () => {
    expect(addMonths("2026-03", 12)).toBe("2027-03");
  });
});

describe("label bulan", () => {
  it("nama bulan penuh bahasa Indonesia", () => {
    expect(monthLabel("2026-03")).toBe("Maret 2026");
  });

  it("nama bulan singkat", () => {
    expect(shortMonthLabel("2026-03")).toBe("Mar");
  });
});

describe("formatDate", () => {
  it("menampilkan tanggal WIB", () => {
    expect(formatDate("2026-12-15T04:35:00Z")).toBe("15 Des 2026");
  });

  it("memakai tanggal WIB saat UTC masih hari sebelumnya", () => {
    expect(formatDate("2026-12-14T18:30:00Z")).toBe("15 Des 2026");
  });
});

describe("dayKey", () => {
  it("memotong berdasarkan tengah malam WIB", () => {
    expect(dayKey("2026-12-14T18:30:00Z")).toBe("2026-12-15");
  });
});

describe("dayLabel", () => {
  const now = new Date("2026-12-15T04:00:00Z");

  it("menandai hari ini", () => {
    expect(dayLabel("2026-12-15", now)).toBe("Hari ini");
  });

  it("menandai kemarin", () => {
    expect(dayLabel("2026-12-14", now)).toBe("Kemarin");
  });

  it("menulis tanggal lain dengan hari", () => {
    expect(dayLabel("2026-12-10", now)).toContain("10 Des");
  });
});

describe("addDays", () => {
  it("menambah hari melewati batas bulan", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
  });

  it("mengurangi hari melewati batas tahun", () => {
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });
});

describe("timeOfDay", () => {
  it("mengembalikan jam WIB dua digit", () => {
    expect(timeOfDay("2026-12-15T04:35:00Z")).toBe("11:35");
  });

  it("memakai jam 00 untuk tengah malam WIB", () => {
    expect(timeOfDay("2026-12-15T17:05:00Z")).toBe("00:05");
  });
});
