# Roadmap

Aturan main: satu milestone dianggap selesai hanya kalau semua butir "selesai kalau" terpenuhi.
Idea baru masuk ke [BACKLOG.md](BACKLOG.md), bukan ke milestone aktif.

## M1 — Fondasi ✅

- [x] Struktur repo, dokumen, konfigurasi
- [x] FastAPI berjalan, `/health` menjawab
- [x] Model data + migrasi awal
- [x] Ruff + pytest terpasang

## M2 — Auth ✅

- [x] Daftar, masuk, refresh (rotasi), keluar
- [x] Kategori bawaan otomatis saat daftar
- [x] Rate limit login
- [x] Tes: email duplikat, kata sandi salah, token kedaluwarsa

**Selesai kalau:** sesi bisa diperpanjang tanpa login ulang. ✅

## M3 — Transaksi ✅

- [x] CRUD transaksi + idempotensi `client_id`
- [x] Validasi nominal, kategori, tanggal
- [x] Riwayat + filter + cursor pagination
- [x] Form Tambah di web
- [x] Layar Transaksi tercatat
- [ ] **Deploy publik pertama**

**Selesai kalau:** pengguna bisa mencatat dari browser dan melihat hasilnya di server produksi.
Form dan layar berhasil sudah ada; deploy belum.

## M4 — Riwayat & detail ✅

- [x] Daftar dikelompokkan per hari
- [x] Filter jenis/kategori/bulan
- [x] Detail, edit, hapus + konfirmasi
- [x] Empty state riwayat kosong

## M5 — Budget ✅

- [x] Budget per kategori per bulan
- [x] Progress + status aman/hampir/lewat
- [x] Bulan kosong → ajakan membuat budget
- [x] Hapus budget dengan konfirmasi

## M6 — Laporan ✅

- [x] Donut kategori + legenda
- [x] Bar 7 hari di Home
- [x] Rincian per kategori
- [x] Analisis tren 6 bulan
- [x] Keadaan kosong saat data < 3 transaksi

## M7 — Chat catat ✅

- [x] Parser rule-based (nominal + kategori + tanggal)
- [x] Eval set 40 kalimat
- [x] Endpoint LLM opsional dengan fallback
- [x] UI chat + kartu konfirmasi + pilih kategori
- [x] Tiga state error (tidak terbaca, gagal simpan, offline)

## M8 — Offline ⬜

- [ ] Dexie + antrean mutasi
- [ ] Idempotensi ujung ke ujung
- [ ] Penanda "menunggu sinkron"
- [ ] Konflik: last-write-wins per field, dicatat di DECISIONS

## M9 — Rilis ⬜

- [ ] PWA installable (manifest + ikon + service worker)
- [ ] Lighthouse ≥ 95
- [ ] E2E 3 alur
- [ ] README final + screenshot
- [ ] Reset data demo terjadwal

## Kondisi sekarang

API dan web menyelesaikan M1–M7. Uji end-to-end lewat proxy Next.js sudah lolos (login, ringkasan,
parse chat, konfirmasi chat, rotasi refresh). Sisa pekerjaan: **M8 offline** dan **M9 rilis**
(deploy, service worker, E2E).
