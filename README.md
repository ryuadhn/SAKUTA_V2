# Sakuta

Aplikasi pencatat keuangan pribadi untuk pengguna Indonesia: catat pengeluaran dalam hitungan detik, lihat sisa budget per kategori, dan pahami ke mana uang pergi lewat laporan bulanan.

Tampilan diambil dari desain Figma 67 layar, lalu diimplementasikan sebagai **PWA mobile-first** dengan **FastAPI + PostgreSQL** di belakangnya.

> Status: M1â€“M7 selesai (API + web). Sisa: mode offline dan rilis. Lihat [docs/ROADMAP.md](docs/ROADMAP.md).

## Kenapa proyek ini ada

Aplikasi keuangan pribadi yang umum dipakai terasa berat untuk pencatatan harian: terlalu banyak langkah, terlalu banyak istilah akuntansi, dan laporan yang tidak menjawab pertanyaan sederhana â€” "bulan ini aku boros di mana?". Sakuta dirancang untuk tiga hal: input cepat, budget yang terlihat, dan laporan yang bisa dibaca tanpa belajar akuntansi.

## Fitur

| Fitur | Status |
|---|---|
| Daftar, masuk, sesi yang bisa diperpanjang | Selesai |
| Catat pemasukan & pengeluaran + validasi | Selesai |
| Kategori bawaan + kategori buatan sendiri | Selesai |
| Budget per kategori per bulan | Selesai |
| Ringkasan bulanan, laporan per kategori, analisis | Selesai |
| Riwayat + filter + pagination | Selesai |
| Chat catat (kalimat â†’ transaksi) | Selesai, LLM opsional |
| Antarmuka PWA | Selesai (login, home, riwayat, budget, laporan, profil, tambah) |
| Mode offline dengan antrean sinkronisasi | Belum |

## Stack

- **Web** â€” Next.js (App Router), TypeScript strict, Tailwind CSS, TanStack Query
- **API** â€” FastAPI, SQLAlchemy 2 async, Alembic, Pydantic v2
- **Database** â€” PostgreSQL (SQLite untuk uji cepat lokal)
- **Auth** â€” JWT access token + refresh token rotasi di cookie httpOnly
- **Test** â€” pytest (API), Vitest (web)
- **Tooling** â€” uv (Python), npm (Node), GitHub Actions

## Mulai

Prasyarat: Python 3.11+, [uv](https://docs.astral.sh/uv/), Node 20+, PostgreSQL.

```powershell
# 1. Database (pakai Postgres lokal atau Neon, lalu isi DATABASE_URL)
cd apps\api
Copy-Item .env.example .env
uv sync
uv run alembic upgrade head
uv run python -m sakuta.seed        # akun demo + data contoh

# 2. API
uv run uvicorn sakuta.main:app --reload --port 8000   # docs: http://127.0.0.1:8000/docs

# 3. Web (terminal terpisah)
cd apps\web
Copy-Item .env.example .env.local
npm install
npm run dev                         # http://127.0.0.1:3000
```

Atau jalankan keduanya sekaligus: `.\scripts\dev.ps1`.

Akun demo: `demo@sakuta.app` / `demo12345`.

## Struktur

```
apps/api/   FastAPI: models, schemas, services, routers
apps/web/   Next.js: app/, components/, features/, lib/
docs/       PRD, desain, data model, API, kualitas, roadmap, ADR, runbook
```

Aturan penempatan file ada di [AGENTS.md](AGENTS.md). Dokumen produk ada di [PRD.md](PRD.md).

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [PRD.md](PRD.md) | masalah, persona, scope, user story |
| [docs/DESIGN.md](docs/DESIGN.md) | peta layar Figma â†’ route, token, komponen |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | tabel, kolom, aturan data |
| [docs/API.md](docs/API.md) | endpoint dan format error |
| [docs/QUALITY.md](docs/QUALITY.md) | definition of done, tes, a11y, performa |
| [docs/ROADMAP.md](docs/ROADMAP.md) | milestone dan status |
| [docs/DECISIONS.md](docs/DECISIONS.md) | catatan keputusan teknis |
| [docs/RUNBOOK.md](docs/RUNBOOK.md) | deploy, seed, reset demo, kuota LLM |

## Lisensi

MIT â€” lihat [LICENSE](LICENSE).

