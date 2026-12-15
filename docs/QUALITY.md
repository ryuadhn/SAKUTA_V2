# Kualitas

Definition of Done ada di [AGENTS.md](../AGENTS.md). Dokumen ini menjelaskan **cara mengukur**.

## Strategi tes

| Lapisan | Alat | Yang diuji | Target |
|---|---|---|---|
| Unit web | Vitest | `money.ts`, `period.ts`, `format.ts`, parser chat | semua kasus batas |
| Unit API | pytest | service: transaksi, budget, laporan, parser | semua aturan bisnis |
| Integrasi API | pytest + httpx | endpoint + auth + validasi | semua endpoint |
| E2E | Playwright | 3 alur kritis | lulus tanpa flaky |
| Eval LLM | pytest + `tests/evals/chat_cases.yaml` | 40 kalimat → draft benar | ≥ 90% |

### Kasus wajib untuk uang dan tanggal

- `35000` → `"Rp35.000"`; `0` → `"Rp0"`; `999999999999` tetap presisi.
- Parsing `"35rb"`, `"35 k"`, `"3jt"`, `"Rp 35.000"`, `"35.000"`, `"dua puluh ribu"` (boleh gagal,
  tapi harus gagal dengan pesan jelas, bukan `null`).
- Transaksi 31 Januari 2026 → masuk Januari, bukan Februari.
- Transaksi 1 Februari 00:30 WIB (= 31 Jan 17:30 UTC) → masuk Februari.
- Bulan tanpa transaksi → angka 0, bukan error.
- Budget dengan `amount = 0` ditolak; `spent > amount` menghasilkan `state = "lewat"`.

## Aksesibilitas (WCAG 2.2 AA)

- Kontras teks ≥ 4.5:1; teks besar ≥ 3:1. Wajib dicek untuk `--sage-300` di atas `--ink-900` dan
  teks di atas `--lime-400`.
- Semua kontrol bisa dijangkau keyboard; urutan fokus masuk akal; `focus-visible` terlihat.
- Target sentuh ≥ 44 × 44 px, termasuk ikon chevron dan tombol tutup sheet.
- Sheet dan dialog: fokus terperangkap, `Esc` menutup, fokus kembali ke pemicu.
- Form: setiap input punya `label` yang terhubung; pesan error diumumkan lewat `aria-live`.
- Grafik punya alternatif teks (tabel tersembunyi atau ringkasan kalimat).
- Hormati `prefers-reduced-motion`.

## Performa

| Metrik | Target | Cara ukur |
|---|---|---|
| Lighthouse mobile (Performance) | ≥ 95 | Lighthouse CI |
| LCP | < 2.5 s | Lighthouse, 4G terbatas |
| CLS | < 0.1 | Lighthouse |
| Bundle awal (JS, gzip) | < 200 KB | `next build` |
| API p95 (endpoint baca) | < 150 ms | timezone: lokal, 1k transaksi |

Aturan praktis: tidak ada import library grafik di halaman yang tidak menampilkan grafik;
komponen chart dimuat dengan `dynamic(..., { ssr: false })`.

## Pemeriksaan sebelum commit

```powershell
cd apps\api ; uv run ruff check . ; uv run pytest
cd ..\web  ; npm run lint ; npm run typecheck ; npm test
```

CI menjalankan semua di atas plus `next build`. Pull request merah tidak digabung.

## Tinjauan manual (5 menit per layar)

1. Keempat keadaan tampil: loading, kosong, error, berisi.
2. Angka uang memakai format `id-ID` dan `tabular-nums`.
3. Tidak ada teks terpotong di 320 px.
4. Keyboard: bisa menyelesaikan alur tanpa mouse.
5. Warna tidak keluar dari token.
