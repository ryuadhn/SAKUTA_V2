# Runbook

Panduan operasional: menyiapkan, menjalankan, menerbitkan, dan merawat Sakuta.

## Variabel lingkungan

### `apps/api/.env`

| Variabel | Wajib | Default | Keterangan |
|---|---|---|---|
| `DATABASE_URL` | ya | â€” | `postgresql+asyncpg://user:pass@host:5432/db` |
| `APP_ENV` | tidak | `development` | `development` \| `production` |
| `SECRET_KEY` | ya | â€” | minimal 32 karakter acak, untuk menandatangani JWT |
| `ACCESS_TOKEN_MINUTES` | tidak | `15` | masa berlaku access token |
| `REFRESH_TOKEN_DAYS` | tidak | `30` | masa berlaku refresh token |
| `COOKIE_SECURE` | tidak | `false` | wajib `true` di produksi |
| `CORS_ORIGINS` | tidak | `http://localhost:3000` | dipisah koma |
| `LLM_PROVIDER` | tidak | kosong | `openai` \| `gemini`; kosong = parser rule-based saja |
| `LLM_API_KEY` | tidak | kosong | kunci provider |
| `LLM_MODEL` | tidak | `gpt-4o-mini` | model yang dipakai |
| `CHAT_RATE_LIMIT_PER_HOUR` | tidak | `30` | kuota per pengguna |

### `apps/web/.env.local`

| Variabel | Wajib | Keterangan |
|---|---|---|
| `API_BASE_URL` | ya | `http://127.0.0.1:8000` di lokal, URL API di produksi |

## Menyiapkan lokal

```powershell
# Database: pakai Postgres lokal atau Neon
psql -U postgres -c "CREATE DATABASE sakuta_dev;"

cd apps\api
Copy-Item .env.example .env      # isi DATABASE_URL dan SECRET_KEY
uv sync
uv run alembic upgrade head
uv run python -m sakuta.seed
uv run uvicorn sakuta.main:app --reload --port 8000
```

Kalau Docker tersedia, `docker compose up -d db` membuat Postgres di port 5433 dengan kredensial
dari `.env` root.

## Seed dan reset data demo

```powershell
cd apps\api
uv run python -m sakuta.seed            # aman dijalankan berulang
uv run python -m sakuta.seed --reset    # hapus data akun demo lalu isi ulang
```

Akun demo: `demo@sakuta.app` / `demo12345`. Data: 30 transaksi tersebar 3 bulan, 5 budget, 6 kategori.

## Deploy

1. **Database** â€” buat proyek di Neon, ambil connection string `postgresql+asyncpg://...`.
2. **API** â€” Railway atau Fly.io. `Dockerfile` di `apps/api` sudah siap. Set variabel:
   `DATABASE_URL`, `SECRET_KEY`, `APP_ENV=production`, `COOKIE_SECURE=true`, `CORS_ORIGINS=https://<domain-web>`.
   Jalankan migrasi sekali: `uv run alembic upgrade head`.
3. **Web** â€” Vercel. Set `API_BASE_URL=https://<domain-api>`.
4. **Verifikasi** â€” buka `/docs`, lalu `GET /health`, lalu login demo dari web.
5. **Perbarui** link demo di `README.md`.

## Kuota dan biaya LLM

- Rate limit 30 permintaan/jam/pengguna ada di `services/chat.py`.
- Pantau pemakaian di dashboard provider; pasang batas keras pada kunci API.
- Kalau kunci dicabut atau kuota habis, aplikasi otomatis memakai parser rule-based â€” tidak ada
  fitur yang mati total.

## Backup dan pemulihan

- Neon: aktifkan point-in-time recovery; uji restore setiap bulan ke database sementara.
- Data pengguna asli tidak boleh dipakai untuk demo. Demo memakai akun seed.
- Jangan menyalin dump produksi ke mesin lokal.

## Kalau terjadi masalah

| Gejala | Periksa |
|---|---|
| Web 401 terus | cookie `sakuta_refresh` terblokir; pastikan `COOKIE_SECURE` sesuai skema URL |
| `alembic upgrade` gagal | `DATABASE_URL` salah atau migrasi bentrok; cek `alembic current` |
| Angka laporan aneh | zona waktu data; pastikan klien mengirim ISO 8601 dengan zona |
| Chat selalu memakai parser | `LLM_PROVIDER`/`LLM_API_KEY` kosong atau provider menolak (lihat log) |
| Build web gagal karena tipe API | jalankan `npm run api:types` saat API menyala |

