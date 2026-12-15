# PRD — Sakuta

Dokumen ini menjawab **apa yang dibangun dan untuk siapa**. Keputusan teknis ada di
[docs/DECISIONS.md](docs/DECISIONS.md), detail layar ada di [docs/DESIGN.md](docs/DESIGN.md).

## 1. Masalah

Mencatat pengeluaran harian punya friksi yang membuat orang berhenti setelah beberapa hari:
form terlalu panjang, kategori terlalu banyak, dan hasil pencatatan tidak pernah dibaca lagi
karena laporannya tidak menjawab pertanyaan yang sebenarnya ("sisa uangku cukup sampai akhir
bulan?"). Tanpa umpan balik, mencatat terasa seperti pekerjaan tanpa hasil.

## 2. Persona

**Mahasiswa / pekerja muda, 18–27 tahun, pemasukan bulanan tetap, tinggal di kota.**
- Menerima uang bulanan atau gaji sekali sebulan.
- Mengeluarkan uang kecil hampir setiap hari (makan, transport, jajan).
- Pernah mencoba aplikasi keuangan dan berhenti karena ribet.
- Tidak ingin belajar istilah akuntansi. Ingin tahu: "bulan ini aman atau tidak?"

## 3. Prinsip produk

1. **Tiga detik per catatan.** Kalau butuh lebih dari tiga interaksi untuk mencatat pengeluaran
   biasa, alurnya salah.
2. **Satu angka yang penting lebih baik dari sepuluh angka.** Home menjawab "sisa budget", bukan
   menampilkan semua metrik.
3. **Jujur soal kondisi buruk.** Budget habis, data kosong, dan gagal simpan harus punya tampilan
   yang jelas — bukan pesan error generik.

## 4. Scope

### MVP (dibangun sekarang)

Masuk · Daftar · Home · Tambah transaksi (pengeluaran/pemasukan) · Transaksi tercatat ·
Riwayat + filter · Detail/edit/hapus transaksi · Budget bulanan · Laporan + rincian + analisis ·
Profil.

### Fase 2

Chat catat dengan LLM, mode offline dengan antrean sinkronisasi, onboarding, notifikasi,
pengaturan (bahasa, format angka, mata uang), keamanan akun.

### Di luar scope

Sinkronisasi rekening bank, impor mutasi, multi-mata uang, akun bersama/keluarga, investasi,
utang-piutang dengan bunga, aplikasi native (App Store / Play Store).

## 5. User story

Format: **Sebagai** … **saya ingin** … **supaya** … — dengan kriteria penerimaan.

### 5.1 Mendaftar dan masuk

Sebagai pengguna baru, saya ingin membuat akun dengan email dan kata sandi, supaya data saya
tersimpan dan bisa dibuka di perangkat lain.

- Email divalidasi formatnya dan unik (tidak peka huruf besar/kecil).
- Kata sandi minimal 8 karakter; kekuatan tidak dipaksakan, tapi ditampilkan sebagai petunjuk.
- Setelah daftar, pengguna langsung masuk ke Home dengan 5 kategori pengeluaran bawaan.
- Email yang sudah dipakai menghasilkan pesan yang jelas, bukan 500.
- Sesi bertahan setelah tab ditutup; access token diperbarui otomatis.

### 5.2 Mencatat pengeluaran

Sebagai pengguna, saya ingin mencatat pengeluaran dengan nominal, kategori, dan tanggal,
supaya saldo dan budget langsung akurat.

- Nominal wajib > 0; nominal 0 atau kosong menampilkan "Isi nominal dulu ya, nominal tidak boleh Rp0."
- Kategori wajib dipilih; kalau kosong: "Pilih satu kategori dulu ya."
- Nominal bisa diketik manual atau lewat chip cepat (10rb/50rb/100rb).
- Tanggal default hari ini, bisa diubah.
- Setelah simpan, pengguna melihat layar ringkasan transaksi (03 Transaksi tercatat), lalu bisa
  kembali ke Home atau mencatat lagi.
- Kalau permintaan gagal, transaksi tetap tersimpan di antrean lokal dan dicoba ulang.

### 5.3 Melihat dan mengubah transaksi

- Riwayat menampilkan transaksi terbaru lebih dulu, dikelompokkan per hari.
- Bisa difilter per jenis (semua/pemasukan/pengeluaran), per kategori, dan per bulan.
- Detail menampilkan nominal, kategori, catatan, tanggal, dan sumber (manual/chat).
- Edit dan hapus tersedia dari detail; hapus meminta konfirmasi di sheet.

### 5.4 Mengatur budget

- Budget dibuat per kategori per bulan.
- Budget bulan berjalan menampilkan terpakai vs total dalam persen dan nominal.
- Kalau terpakai melewati budget, status berubah menjadi peringatan (bukan error).
- Bulan tanpa budget menampilkan keadaan kosong dengan ajakan membuat budget.

### 5.5 Membaca laporan

- Laporan bulanan menampilkan total pengeluaran, total pemasukan, persentase terhadap pemasukan,
  dan rata-rata harian.
- Rincian menampilkan pengeluaran per kategori beserta persentasenya.
- Analisis menampilkan tren dan kategori terbesar; kalau data kurang dari 3 transaksi, tampilkan
  keadaan kosong, bukan grafik kosong.

### 5.6 Mencatat lewat kalimat (fase 2)

- Pengguna mengetik "makan siang 35rb", aplikasi mengusulkan draft transaksi.
- Draft tidak pernah langsung tersimpan: pengguna mengonfirmasi dulu.
- Kalau kategori tidak yakin, aplikasi meminta pengguna memilih.
- Kalau kalimat tidak bisa dibaca, tampilkan contoh kalimat yang benar.

## 6. Alur utama

```
Daftar/Masuk → Home
Home → + → Pilih jenis → Form pengeluaran → Transaksi tercatat → Home
Home → Riwayat → Detail → Edit/Hapus
Home → Budget → Tambah/Ubah budget
Home → Laporan → Rincian → Analisis
```

### Kondisi yang wajib ditangani

| Kondisi | Perilaku |
|---|---|
| Data kosong (pengguna baru) | Empty state dengan ajakan mencatat, bukan angka nol semua |
| Offline | Tetap bisa mencatat; antrean sinkron saat online; penanda "menunggu sinkron" |
| Gagal simpan | Transaksi dipertahankan lokal + tombol coba lagi |
| Budget terlampaui | Warna peringatan, bukan merah error; teks menjelaskan sisa minus |
| Sesi kedaluwarsa | Refresh otomatis; kalau gagal, arahkan ke Masuk tanpa kehilangan draft |
| Saldo minus | Tetap ditampilkan; tidak memblokir pencatatan |

## 7. Metrik keberhasilan

- Pencatatan transaksi biasa selesai < 15 detik dari Home.
- ≥ 80% pengguna demo menyelesaikan "catat 3 transaksi" tanpa bantuan.
- Lighthouse mobile ≥ 95 untuk Performance, Accessibility, Best Practices.
- Nol bug uang: semua perhitungan lolos tes integer rupiah dan batas bulan.

## 8. Non-functional

- **Privasi** — data keuangan tidak pernah masuk log. Tidak ada pelacakan pihak ketiga.
- **Keamanan** — kata sandi argon2id, refresh token dirotasi, rate limit pada login dan chat.
- **Aksesibilitas** — target WCAG 2.2 AA: kontras teks ≥ 4.5:1, tap target ≥ 44 px, fokus terlihat,
  mendukung `prefers-reduced-motion`.
- **Performa** — LCP < 2.5 s di 4G, bundle awal < 200 KB gzip.
- **Portabilitas** — zona waktu `Asia/Jakarta`, format `id-ID`, mata uang IDR tanpa desimal.

## 9. Risiko

| Risiko | Mitigasi |
|---|---|
| Scope melebar ke 67 layar | Roadmap mengunci 10 layar MVP; sisanya masuk BACKLOG |
| Bug pembulatan uang | Semua nominal integer rupiah, diuji di `money.ts` dan `services/reports.py` |
| LLM salah tulis data | LLM hanya menghasilkan draft; penyimpanan lewat konfirmasi pengguna |
| Tidak pernah rilis | Deploy wajib di M3, sebelum fitur lanjutan |
| Prototype ≠ spesifikasi | Setiap keputusan UI baru dicatat di DECISIONS.md |
