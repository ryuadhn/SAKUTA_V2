# Sakuta

Aplikasi pencatat keuangan pribadi (**PWA mobile-first**) untuk pengguna Indonesia: catat pemasukan dan pengeluaran dalam hitungan detik, pantau sisa budget per kategori, dan pahami alur pengeluaran lewat laporan bulanan.

> Repositori publik ini berisi implementasi **frontend web** (`apps/web`) serta dokumentasi produk dan arsitektur (`docs/`).

## Tujuan Proyek

Aplikasi keuangan harian sering terasa berat karena terlalu banyak langkah dan istilah akuntansi. Sakuta berfokus pada tiga hal utama:

- **Input cepat** — catat transaksi manual maupun lewat chat berbahasa alami.
- **Budget terlihat** — pantau batas pengeluaran per kategori setiap bulan.
- **Laporan ringkas** — pahami ke mana uang pergi tanpa perlu belajar akuntansi.

## Fitur Utama

| Fitur | Status |
|---|---|
| Autentikasi (daftar, masuk, rotasi sesi) | Selesai |
| Catat pemasukan & pengeluaran + validasi | Selesai |
| Kategori bawaan & kategori kustom | Selesai |
| Budget bulanan per kategori | Selesai |
| Ringkasan bulanan, rincian kategori, & analisis | Selesai |
| Riwayat transaksi dengan filter & pagination | Selesai |
| Catat transaksi lewat chat (kalimat → transaksi) | Selesai |
| Mode privasi (sembunyikan nominal saldo) | Selesai |
| Antarmuka PWA mobile-first | Selesai |
| Mode offline dengan antrean sinkronisasi | Dalam rencana |

## Tech Stack (Web)

- **Framework**: Next.js (App Router) & React
- **Bahasa**: TypeScript (`strict`)
- **Styling**: Tailwind CSS + design tokens (`src/styles/tokens.css`)
- **State & Fetching**: TanStack Query
- **Testing & Linting**: Vitest, ESLint

## Menjalankan Web Secara Lokal

Prasyarat: **Node.js 20+** dan **npm**.

```powershell
cd apps\web
npm install
```

Buat file `.env.local` di dalam `apps/web` untuk mengarahkan ke URL API backend:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Lalu jalankan server pengembangan:

```powershell
npm run dev
```

Aplikasi web dapat diakses di `http://127.0.0.1:3000`.

### Perintah Berguna (`apps/web`)

```powershell
npm run lint        # Cek aturan ESLint
npm run typecheck   # Cek tipe TypeScript
npm test            # Jalankan unit test (Vitest)
npm run build       # Build produksi Next.js
```

## Struktur Repositori

```text
apps/
  web/              Frontend Next.js (App Router)
    public/         Aset statis, manifest PWA, ikon Figma
    src/
      app/          Route dan layout halaman ((public) & (app))
      components/   Primitif UI (ui/) dan komponen komposit (app/)
      features/     API client, hooks TanStack Query, & skema per domain
      lib/          Utilitas lintas fitur (format uang, periode, privasi)
      styles/       Design tokens dan stylesheet global
docs/               Dokumentasi produk, desain, data model, API, & kualitas
```

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [PRD.md](PRD.md) | Latar belakang, persona, cakupan, dan user story |
| [AGENTS.md](AGENTS.md) | Konvensi kode dan panduan pengembangan |
| [docs/DESIGN.md](docs/DESIGN.md) | Peta layar Figma → route, token, dan komponen |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Skema entitas dan aturan data |
| [docs/API.md](docs/API.md) | Kontrak endpoint dan format error |
| [docs/QUALITY.md](docs/QUALITY.md) | Standar kualitas, pengujian, aksesibilitas, dan performa |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Milestone dan status pengembangan |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Catatan keputusan teknis |
| [docs/RUNBOOK.md](docs/RUNBOOK.md) | Panduan operasional dan pemeliharaan |

## Lisensi

MIT — lihat [LICENSE](LICENSE).
