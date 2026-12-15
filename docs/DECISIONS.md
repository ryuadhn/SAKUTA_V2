# Keputusan

Format: konteks → keputusan → konsekuensi. Satu keputusan per bagian, bernomor dan tidak diubah
setelah disepakati; kalau berubah, tulis keputusan baru yang menggantikan.

---

## 001 — PWA, bukan aplikasi native

**Konteks.** Desain Figma berukuran 390×844 dan seluruh alurnya mobile-first. Membuat aplikasi
native (React Native/Flutter) menggandakan kerja dan menyulitkan portofolio yang bisa dicoba
langsung dari tautan.

**Keputusan.** Next.js App Router sebagai PWA: bisa dipasang di home screen, satu basis kode, bisa
dibuka siapa pun lewat URL.

**Konsekuensi.** Tanpa push notification native dan tanpa akses ke API perangkat tertentu. Pesan
"pengingat" disimpan sebagai preferensi dulu; notifikasi menyusul.

---

## 002 — Uang sebagai integer rupiah

**Konteks.** `float` untuk uang menghasilkan galat pembulatan, terutama saat menjumlahkan ribuan
transaksi.

**Keputusan.** Semua nominal adalah bilangan bulat rupiah: `BIGINT` di database, `int` di API,
`number` di TypeScript yang selalu di-`Math.round`. Batas atas `999.999.999.999` (1 triliun - 1).

**Konsekuensi.** Tidak ada desimal, tidak ada sen. Konversi teks → nominal hanya lewat
`lib/money.ts` di web dan `chat_parser.py` di API.

---

## 003 — Agregasi di SQL, rentang tanggal di Python

**Konteks.** Laporan butuh total per bulan dan per kategori. Batas bulan harus mengikuti WIB,
sedangkan database menyimpan UTC.

**Keputusan.** Batas bulan dihitung di Python (`timeutil.parse_month`, offset tetap +07:00), lalu
dikirim sebagai rentang `start`/`end` ke query. Agregasi (`SUM`, `GROUP BY`) tetap di SQL.

**Konsekuensi.** Query portabel antara SQLite dan PostgreSQL, tanpa `AT TIME ZONE` atau
`date_trunc`. Offset WIB tetap +07:00 (Indonesia tidak memakai DST).

---

## 004 — Refresh token di cookie httpOnly, API di-proxy

**Konteks.** Token di `localStorage` rentan XSS. Cookie lintas domain (Vercel → Railway) butuh
`SameSite=None`, yang menambah permukaan CSRF.

**Keputusan.** Next.js me-proxy `/api/*` ke FastAPI, sehingga semuanya same-origin. Refresh token
disimpan sebagai cookie httpOnly `sakuta_refresh` dengan path `/`, dirotasi setiap refresh.

**Konsekuensi.** Satu lapisan rewrite di `next.config.ts`; keuntungannya CORS dan CSRF jauh lebih
sederhana. Path `/` dipilih (bukan `/auth`) karena dari sisi browser endpoint refresh hidup di
`/api/auth/refresh`; dengan `/auth` cookie tidak akan ikut terkirim lewat proxy. Yang disimpan di
cookie adalah token acak; database hanya menyimpan hash SHA-256.

---

## 005 — LLM tidak pernah menulis ke database

**Konteks.** "Chat catat" mengubah kalimat bebas menjadi transaksi. Model bahasa bisa salah nominal,
salah kategori, atau berhalusinasi.

**Keputusan.** Dua langkah wajib: `/chat/parse` hanya menghasilkan draft, `/chat/confirm` menyimpan
setelah pengguna menyetujui. LLM hanya mengisi draft; tidak ada jalur lain dari model ke tabel.

**Konsekuensi.** Selalu ada kartu konfirmasi sebelum data masuk. Kecepatan sedikit berkurang,
kesalahan nominal tidak pernah masuk tanpa persetujuan.

---

## 006 — Tanpa monorepo tooling

**Konteks.** Hanya dua aplikasi (`apps/web`, `apps/api`) dengan toolchain berbeda (npm, uv).

**Keputusan.** Satu repo, dua folder sejajar, tanpa Turborepo/Nx/pnpm workspace. Masing-masing
folder punya `package.json` atau `pyproject.toml` sendiri.

**Konsekuensi.** Perintah dijalankan per folder; tidak ada cache build lintas paket. Di sisi lain
tidak ada konfigurasi workspace yang harus dipahami orang baru.

---

## 007 — Parser chat rule-based lebih dulu, LLM opsional

**Konteks.** LLM butuh API key, biaya, jaringan, dan latensi. Fitur catat harus tetap cepat dan
tidak boleh mati saat provider gagal.

**Keputusan.** Parser deterministik (`services/chat_parser.py`) selalu berjalan lebih dulu. LLM
dipanggil hanya kalau dikonfigurasi (`LLM_PROVIDER`, `LLM_API_KEY`), dan hasilnya digabung dengan
fallback: nominal yang tidak terbaca LLM memakai hasil parser.

**Konsekuensi.** Fitur bekerja tanpa API key. Kualitas naik saat LLM aktif, tanpa jalur gagal baru.
Eval set 40 kalimat menjaga parser tidak mundur.

---

## 008 — Tes memakai PostgreSQL kalau tersedia, SQLite kalau tidak

**Konteks.** CI idealnya memakai PostgreSQL, tetapi pengembangan lokal di Windows tidak selalu punya
Docker.

**Keputusan.** `TEST_DATABASE_URL` opsional. Kalau diisi, tes berjalan di PostgreSQL; kalau tidak,
memakai SQLite in-memory. Query sengaja ditulis portabel (tanpa `date_trunc`, tanpa tipe khusus).

**Konsekuensi.** Uji cepat tanpa setup; CI tetap memakai PostgreSQL supaya perbedaan perilaku
tertangkap.

---

## 009 — Eval chat memakai berkas JSON, bukan YAML

**Konteks.** Eval set 40 kalimat perlu dibaca tes sekaligus mudah ditambah manusia.

**Keputusan.** Disimpan sebagai `apps/api/tests/evals/chat_cases.json`. `json` ada di stdlib,
sedangkan YAML menambah dependency tanpa manfaat yang berarti di sini.

**Konsekuensi.** Format lebih ketat (tanpa komentar), tetapi tidak ada paket tambahan dan berkas
langsung terbaca `json.loads`. Ambang: kategori ≥ 90%, nominal dan jenis wajib 100%.

---

## 010 — Arsitektur web: token di memori, token refresh membangkitkan sesi

**Konteks.** Access token di `localStorage` mudah dicuri XSS. Menyimpannya di memori menghilangkan
sesi setiap kali tab dimuat ulang.

**Keputusan.** Access token hanya hidup di variabel modul (`lib/api/client.ts`). Saat aplikasi
dimuat, `AuthProvider` memanggil `/auth/refresh` (cookie httpOnly) untuk mendapat token baru. Kalau
gagal, status menjadi `anonymous` dan pengguna diarahkan ke `/masuk`.

**Konsekuensi.** Muat ulang halaman berarti satu panggilan refresh; tidak ada token tersimpan di
JS yang bisa dibaca skrip lain. Semua permintaan `401` dicoba ulang sekali setelah refresh.

---

## 011 — Chat: dua langkah, tanpa riwayat percakapan di klien

**Konteks.** Desain Figma punya layar chat, tetapi merancang percakapan multi-giliran penuh
menambah state dan biaya tanpa manfaat untuk pencatatan cepat.

**Keputusan.** `/transaksi/chat` adalah satu kotak kalimat → kartu konfirmasi → simpan. Server
menyimpan pesan di `chat_messages` untuk rate limit dan audit, tetapi klien tidak memuat riwayat
itu. Semua koreksi dilakukan di kartu konfirmasi (pilih kategori) sebelum disimpan.

**Konsekuensi.** Alur lebih pendek dan cocok untuk mobile. Kalau nanti butuh percakapan utuh,
riwayat sudah tersimpan di server sehingga tinggal menambah endpoint baca.
