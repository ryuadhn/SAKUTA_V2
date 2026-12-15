# Data model

PostgreSQL. Semua tabel memakai `id UUID` (dibuat di aplikasi), `created_at`, dan `updated_at`
(`timestamptz`). Penghapusan memakai soft delete (`deleted_at`) untuk transaksi; kategori
memakai `archived` supaya riwayat lama tetap terbaca.

## Aturan yang tidak boleh dilanggar

1. **Uang adalah integer rupiah.** `amount BIGINT`, selalu > 0. Jenis (masuk/keluar) ditentukan
   kolom `type`, bukan tanda negatif.
2. **Waktu disimpan UTC**, dihitung per bulan dalam `Asia/Jakarta` di lapisan service.
3. **Tidak ada angka turunan yang disimpan.** Saldo, total, dan persentase selalu dihitung dari
   transaksi, supaya tidak ada dua sumber kebenaran.
4. **Setiap baris milik satu pengguna.** Semua query wajib memfilter `user_id`, tanpa kecuali.
5. **`client_id` unik per pengguna** untuk idempotensi dari mode offline.

## users

| Kolom | Tipe | Aturan |
|---|---|---|
| id | uuid | PK |
| email | citext / text | unik, disimpan lowercase |
| display_name | text | 1–60 karakter |
| password_hash | text | argon2id |
| created_at / updated_at | timestamptz | |
| deleted_at | timestamptz | null = aktif |

Index: `unique (email)`.

## categories

| Kolom | Tipe | Aturan |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users, `ON DELETE CASCADE` |
| kind | text | `expense` \| `income` |
| name | text | 1–40 karakter |
| icon | text | nama ikon, default `tag` |
| color | text | hex 6 digit |
| sort_order | int | urutan tampil |
| is_default | boolean | dibuat otomatis saat daftar |
| archived | boolean | true = disembunyikan dari pilihan baru |

Index: `unique (user_id, kind, lower(name))` untuk mencegah duplikat.

Kategori bawaan saat pendaftaran:

- Pengeluaran: Makanan, Transportasi, Belanja, Hiburan, Lainnya.
- Pemasukan: Gaji, Uang saku, Lainnya.

## transactions

| Kolom | Tipe | Aturan |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users |
| client_id | text | idempotency key dari klien, unik per user |
| category_id | uuid | FK categories, `ON DELETE RESTRICT` |
| type | text | `expense` \| `income` |
| amount | bigint | `CHECK (amount > 0 AND amount <= 999999999999)` |
| note | text | nullable, maks 200 karakter |
| occurred_at | timestamptz | waktu transaksi menurut pengguna |
| source | text | `manual` \| `chat` |
| created_at / updated_at | timestamptz | |
| deleted_at | timestamptz | null = aktif |

Index:
- `(user_id, occurred_at DESC)` — riwayat
- `(user_id, category_id, occurred_at)` — agregasi per kategori
- `unique (user_id, client_id)` — menolak duplikat saat sinkron

## budgets

| Kolom | Tipe | Aturan |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users |
| category_id | uuid | FK categories (kind wajib `expense`) |
| period_month | date | selalu tanggal 1 |
| amount | bigint | `CHECK (amount > 0)` |
| created_at / updated_at | timestamptz | |

Index: `unique (user_id, category_id, period_month)`.

## user_prefs

| Kolom | Tipe | Default |
|---|---|---|
| user_id | uuid | PK, FK users |
| reminder_enabled | boolean | false |
| budget_alert_enabled | boolean | true |
| monthly_summary_enabled | boolean | true |
| number_format | text | `id-ID` |

## chat_messages

| Kolom | Tipe | Aturan |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users |
| role | text | `user` \| `assistant` |
| content | text | maks 500 karakter untuk input |
| draft | jsonb | hasil parse: `{amount, type, category_id, note, occurred_at}` |
| created_at | timestamptz | |

Draft **tidak** membuat transaksi. Transaksi hanya lahir dari endpoint konfirmasi.

## sessions

| Kolom | Tipe | Aturan |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users |
| token_hash | text | SHA-256 dari refresh token, tidak pernah menyimpan token asli |
| expires_at | timestamptz | 30 hari |
| revoked_at | timestamptz | diisi saat logout atau rotasi |
| user_agent | text | untuk daftar sesi di fase 2 |

## Query agregasi

Semua agregasi memakai rentang tanggal, bukan `date_trunc` di SQL, supaya portabel dan mudah diuji:

```
mulai = awal bulan Asia/Jakarta → UTC
selesai = awal bulan berikutnya Asia/Jakarta → UTC
WHERE occurred_at >= mulai AND occurred_at < selesai AND deleted_at IS NULL
GROUP BY category_id
```

Contoh hasil yang dibutuhkan layar:

- **Home** — total pemasukan, total pengeluaran, saldo, total budget bulan ini, terpakai, 7 hari
  terakhir per hari, 5 transaksi terbaru.
- **Laporan** — total pengeluaran, total pemasukan, persentase pemasukan terpakai, rata-rata harian,
  pengeluaran per kategori + persentase.
- **Analisis** — tren 6 bulan, kategori terbesar, jumlah transaksi.
