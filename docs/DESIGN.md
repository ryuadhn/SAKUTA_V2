# Desain — Sakuta

Sumber visual: Figma **SAKUTA** — https://www.figma.com/design/dNtSKkhCWCnH3SGEQEXbCQ/SAKUTA
Halaman: `Sakuta V2 · Desain Lengkap`. Semua frame berukuran **390 × 844** (iPhone 14/15 logis).

Dokumen ini adalah jembatan antara Figma dan kode. Kalau ada selisih antara dokumen ini dan Figma,
Figma yang benar untuk visual; untuk perilaku, PRD yang benar.

## Peta layar → route

| Route | Frame | Node |
|---|---|---|
| `/` (Home) | 01 Home / v3 | `234:38501` |
| `/masuk` | 10 Masuk / v3 | `234:38904` |
| `/daftar` | 11 Daftar / v3 | `234:38940` |
| `/transaksi/baru` | 05 Tambah · Pilih jenis (sheet) | `2663:191` |
| `/transaksi/baru?type=expense` | 01 Transaksi pengeluaran / v3 | `234:38096` |
| `/transaksi/baru?type=income` | 02 Transaksi pemasukan / v3 | `234:38196` |
| `/transaksi/berhasil` | 03 Transaksi tercatat / v3 | `234:38293` |
| `/riwayat` | 12 Riwayat transaksi / v3 | `234:38982` |
| `/riwayat?filter=1` | 14 Filter transaksi / v3 | `234:39116` |
| `/transaksi/[id]` | 13 Detail transaksi / v3 | `234:39050` |
| `/budget` | 04 Budget bulanan / v3 | `234:38366` |
| `/laporan` | 08 Laporan / v4 | `2507:191` |
| `/laporan/rincian` | 09 Rincian / v4 | `2507:472` |
| `/laporan/analisis` | 17 Analisis pengeluaran / v4 | `2507:366` |
| `/profil` | 18 Profil / v3 | `234:39440` |
| `/transaksi/chat` | Chat catat (fase 2) | `2572:191` |

Fase 2 tersisa: pengaturan (`234:39653`), keamanan akun (`234:39710`) — keduanya sudah tercakup di
`/profil`. Pengaturan lebih rinci menyusul lewat BACKLOG.

## Token

Desain memakai warna yang sebagian masih hardcoded. Nilai di bawah adalah **token yang sudah
dinormalkan**; kalau menemukan selisih kecil di Figma, ikuti tabel ini supaya aplikasi konsisten.
Semua nilai hidup di `apps/web/src/styles/tokens.css`.

### Warna

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--ink-900` | `#0A1F1A` | kartu saldo, teks utama, tombol gelap |
| `--ink-700` | `#10211D` | gradien kartu, hover |
| `--green-600` | `#176B5B` | aksen sekunder, grafik |
| `--green-500` | `#0E6B57` | ikon aktif, garis tren |
| `--slate-500` | `#586C72` | teks sekunder |
| `--sage-300` | `#ABC3B6` | teks di atas latar gelap, pembatas |
| `--lime-400` | `#D7FF52` | aksen utama, highlight, progress |
| `--paper-50` | `#F6F8F6` | latar halaman |
| `--paper-0` | `#FFFFFF` | kartu, sheet |
| `--danger-600` | `#B42318` | teks error, aksi hapus |
| `--danger-50` | `#FBE9E8` | latar pesan error |
| `--warn-600` | `#B54708` | budget terlampaui |
| `--warn-50` | `#FEF0C7` | latar peringatan |

Kontras yang perlu dijaga: teks `--sage-300` di atas `--ink-900` = 7.1:1 (aman), teks `--ink-900`
di atas `--lime-400` = 15.9:1 (aman), jangan memakai `--lime-400` untuk teks di atas putih.

### Radius, spasi, tipografi

| Skala | Nilai |
|---|---|
| Radius kartu | 20 px |
| Radius kontrol | 14 px |
| Radius chip | 999 px (pill) |
| Spasi | kelipatan 4 (4, 8, 12, 16, 20, 24, 32) |
| Padding halaman | 20 px kiri/kanan |
| Tinggi kontrol | 46–52 px, minimum tap target 44 px |
| Font | satu keluarga sans (Inter atau Plus Jakarta Sans) |
| Ukuran | 11 / 13 / 15 / 17 / 22 / 29 / 36 px |
| Berat | 400 isi, 500 label, 600 judul |

Angka uang selalu memakai `font-variant-numeric: tabular-nums`.

## Inventory komponen

Setiap komponen wajib punya: default, hover (web), focus-visible, disabled, dan loading
kalau memicu aksi.

| Komponen | Varian / catatan |
|---|---|
| `Button` | primer (gelap), sekunder (garis), ghost, danger; ukuran md/sm; ikon kiri/kanan |
| `Field` | teks, nominal (prefix `Rp`), password (mata), select; state error + helper |
| `Sheet` | bottom sheet dengan pegangan, scrim, animasi 280 ms, tutup dengan Esc |
| `Chip` | pilihan nominal cepat, filter kategori; aktif/nonaktif |
| `Card` | permukaan putih radius 20, tanpa bayangan berat |
| `KartuSaldo` | kartu gelap dengan motif; total, pemasukan, pengeluaran, tren |
| `ProgressBar` | normal, hampir habis, terlampaui; label persen |
| `Donut` | donat kategori dengan legenda; state kosong |
| `ListRow` | ikon + judul + subjudul + nilai + chevron |
| `Empty` | ilustrasi ringan, judul, satu kalimat, satu aksi |
| `Skeleton` | bentuk mengikuti konten akhir |
| `Segmented` | 2–3 pilihan: Semua / Pemasukan / Pengeluaran |
| `Toast` | sukses, gagal, info; maksimal 3 detik |
| `BottomNav` | 4 tab + tombol plus tengah (bukan tab) |

## Aturan implementasi visual

- Layout mobile 390 px, dibungkus `max-width: 430px` dan dipusatkan di layar besar.
- Gunakan `env(safe-area-inset-bottom)` untuk navigasi bawah di PWA.
- Animasi maksimal 280 ms, easing `cubic-bezier(0.22, 1, 0.36, 1)`; hormati
  `prefers-reduced-motion`.
- Ikon memakai garis 1.5–2 px, ukuran 22–24 px, warna mengikuti teks.
- Jangan menambahkan bayangan di luar yang ada di desain; kedalaman dibuat lewat warna permukaan.

## Selisih yang diketahui

| Hal | Kondisi di Figma | Keputusan |
|---|---|---|
| Variabel warna | hanya 3 variabel (`#586c72`, `#abc3b6`, `#176b5b`) | token di atas jadi acuan |
| Nama layar | campur `v3` dan `v4` | yang dipakai `v4` untuk Laporan/Rincian/Analisis |
| Frame di luar section | `03 Transaksi tercatat`, `14 Filter transaksi` | tetap dipakai, hanya penataan kanvas yang belum rapi |
| State gagal jaringan | tidak ada | dibuat mengikuti pola `31/32` (error form) |
