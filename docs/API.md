# API

Base URL development: `http://127.0.0.1:8000`. Dokumentasi interaktif: `/docs`.
Semua request dan response berformat JSON. Waktu memakai ISO 8601 dengan zona (`...Z`).

## Autentikasi

- `POST /auth/register` → `201` membuat pengguna, kategori bawaan, dan sesi.
- `POST /auth/login` → `200` dengan access token + cookie refresh.
- `POST /auth/refresh` → `200` access token baru, refresh token dirotasi.
- `POST /auth/logout` → `204`, sesi dicabut dan cookie dihapus.

Access token dikirim sebagai `Authorization: Bearer <token>`, berlaku 15 menit.
Refresh token ada di cookie `sakuta_refresh` (httpOnly, sameSite=lax, path=/).

`path=/` dipakai karena web mem-proxy `/api/*` ke API: dari sisi browser endpoint-nya menjadi
`/api/auth/refresh`, jadi cookie dengan `path=/auth` tidak akan terkirim. Satu API dipakai
langsung maupun lewat proxy tanpa konfigurasi ganda.

## Chat catat

- `POST /chat/parse` → `200` draft (tidak menyimpan apa pun).
- `POST /chat/confirm` → `201` transaksi (`source=chat`).

`/chat/parse` mengembalikan `draft` (tipe, nominal, kategori, catatan, waktu, keyakinan),
`needs_category` untuk meminta pengguna memilih kategori, dan `message` siap tampil.
Kalau nominal tidak terbaca, jawabannya `422` dengan pesan cara menulis ulang.

## Format error

Satu bentuk untuk semua kegagalan:

```json
{
  "error": {
    "code": "validation_error",
    "message": "Nominal harus lebih besar dari 0.",
    "fields": { "amount": "Nominal harus lebih besar dari 0." }
  }
}
```

Kode yang dipakai: `validation_error` (422), `unauthorized` (401), `forbidden` (403),
`not_found` (404), `conflict` (409), `rate_limited` (429), `internal_error` (500).

## Endpoint

### Pengguna

| Method | Path | Keterangan |
|---|---|---|
| GET | `/me` | profil + preferensi |
| PATCH | `/me` | ubah `display_name` |
| POST | `/me/password` | ubah kata sandi (butuh kata sandi lama) |
| GET | `/me/prefs` | preferensi notifikasi dan format |
| PATCH | `/me/prefs` | ubah preferensi |

### Kategori

| Method | Path | Keterangan |
|---|---|---|
| GET | `/categories?kind=expense` | daftar kategori aktif |
| POST | `/categories` | buat kategori (`kind`, `name`, `icon`, `color`) |
| PATCH | `/categories/{id}` | ubah nama/ikon/warna |
| DELETE | `/categories/{id}` | arsipkan; `409` kalau masih dipakai budget berjalan |

### Transaksi

| Method | Path | Keterangan |
|---|---|---|
| GET | `/transactions?from&to&type&category_id&q&cursor&limit` | riwayat, urut terbaru |
| POST | `/transactions` | buat transaksi |
| GET | `/transactions/{id}` | detail |
| PATCH | `/transactions/{id}` | ubah nominal, kategori, catatan, tanggal |
| DELETE | `/transactions/{id}` | soft delete |

Contoh `POST /transactions`:

```json
{
  "client_id": "b0f1c2d3-4e5f-4a6b-8c9d-0e1f2a3b4c5d",
  "type": "expense",
  "amount": 35000,
  "category_id": "0f9c1e2a-...",
  "note": "Makan siang",
  "occurred_at": "2026-10-18T04:35:00Z"
}
```

Respons `201`:

```json
{
  "id": "5c1a...",
  "type": "expense",
  "amount": 35000,
  "category": { "id": "0f9c...", "name": "Makanan", "icon": "utensils", "color": "#D7FF52" },
  "note": "Makan siang",
  "occurred_at": "2026-10-18T04:35:00Z",
  "source": "manual",
  "created_at": "2026-10-18T04:35:02Z"
}
```

Pengiriman ulang dengan `client_id` yang sama mengembalikan transaksi yang sudah ada (`200`),
bukan membuat duplikat.

Pagination memakai cursor: response berisi `items`, `next_cursor` (`null` kalau habis).

### Budget

| Method | Path | Keterangan |
|---|---|---|
| GET | `/budgets?month=2026-10` | budget + terpakai per kategori |
| PUT | `/budgets/{category_id}?month=2026-10` | buat atau ubah nominal |
| DELETE | `/budgets/{category_id}?month=2026-10` | hapus budget bulan itu |

Contoh item:

```json
{
  "category_id": "0f9c...",
  "category_name": "Makanan",
  "amount": 260000,
  "spent": 174000,
  "remaining": 86000,
  "percent": 66.9,
  "state": "aman"
}
```

`state` bernilai `aman` (< 80%), `hampir` (80–100%), atau `lewat` (> 100%).

### Laporan

| Method | Path | Keterangan |
|---|---|---|
| GET | `/reports/summary?month=2026-10` | ringkasan untuk Home |
| GET | `/reports/monthly?month=2026-10` | laporan bulanan + per kategori |
| GET | `/reports/analysis?months=6` | tren dan kategori terbesar |

`/reports/summary` mengembalikan:

```json
{
  "month": "2026-10",
  "income": 2000000,
  "expense": 1355000,
  "balance": 645000,
  "budget": { "total": 2000000, "spent": 645000, "percent": 32.2 },
  "daily": [{ "date": "2026-10-12", "expense": 0 }, { "date": "2026-10-13", "expense": 45000 }],
  "recent": []
}
```

### Chat catat

| Method | Path | Keterangan |
|---|---|---|
| POST | `/chat/parse` | kalimat → draft (tidak menyimpan) |
| POST | `/chat/confirm` | draft yang sudah dikonfirmasi → transaksi |

```json
// request /chat/parse
{ "text": "makan siang 35rb" }

// response 200
{
  "draft": {
    "type": "expense",
    "amount": 35000,
    "category_id": "0f9c...",
    "note": "makan siang",
    "occurred_at": "2026-10-18T00:00:00Z",
    "confidence": "tinggi"
  },
  "needs_category": false,
  "message": "Mau dicatat sebagai pengeluaran Makanan Rp35.000?"
}
```

Aturan: input maksimal 500 karakter; kalau `needs_category` true, web wajib menampilkan pemilih
kategori sebelum konfirmasi. Rate limit 30 permintaan per jam per pengguna.

## Kesehatan

`GET /health` → `{ "status": "ok", "db": "ok" }`.
