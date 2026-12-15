# AGENTS.md

Panduan kerja untuk agent (dan manusia) yang mengubah repo ini. Baca file ini sebelum menulis
kode. Dokumen lain hanya dirujuk, tidak diulang di sini.

## Identitas proyek

Sakuta adalah PWA pencatat keuangan pribadi untuk pengguna Indonesia. Desain sumber ada di Figma,
implementasi di `apps/web`, API di `apps/api`. Bahasa dokumen dan teks antarmuka: **Indonesia**.
Bahasa identifier kode dan komentar: **Inggris**.

## Larangan keras

Melanggar salah satu ini dianggap bug, bukan preferensi:

1. **Uang tidak boleh `float`.** Nominal selalu integer rupiah. Di API: `BIGINT` / `int`. Di web:
   semua konversi lewat `lib/money.ts`.
2. **Komponen tidak boleh memanggil API langsung.** Halaman â†’ hook di `features/<domain>` â†’
   `lib/api/client.ts`. Tidak ada `fetch` di file komponen.
3. **Tidak ada warna hardcoded.** Semua warna, radius, dan spasi berasal dari
   `src/styles/tokens.css` (atau utility Tailwind yang memetakan token itu).
4. **Tidak ada `any`**, tidak ada `@ts-ignore`, tidak ada `# type: ignore` tanpa komentar alasan.
5. **Tidak ada `console.log` di `src/`.** Log server lewat `logging`.
6. **Jangan pernah commit `.env`, API key, atau data pengguna asli.** Hanya `.env.example`.
7. **Jangan buat `utils.ts`, `helpers.ts`, atau `misc.ts`.** File diberi nama sesuai domainnya
   (`money.ts`, `period.ts`, `format.ts`).
8. **Jangan menambah dependency baru** tanpa alasan tertulis di `docs/DECISIONS.md`. Kalau ragu,
   tanya dulu.

## Peta folder

| Lokasi | Isi | Batas |
|---|---|---|
| `apps/api/src/sakuta/models/` | tabel SQLAlchemy | tidak ada logika bisnis |
| `apps/api/src/sakuta/schemas/` | bentuk request/response | validasi input di sini |
| `apps/api/src/sakuta/services/` | logika domain + query | satu file per domain |
| `apps/api/src/sakuta/routers/` | endpoint HTTP tipis | panggil service, jangan query langsung |
| `apps/api/src/sakuta/core/` | security, error, dependency | lintas domain |
| `apps/web/src/app/` | route dan layout saja | tidak ada logika domain |
| `apps/web/src/components/ui/` | primitif tanpa domain | tidak tahu "transaksi" |
| `apps/web/src/components/app/` | komposit berdomain | boleh tahu domain |
| `apps/web/src/features/<domain>/` | `api.ts`, `hooks.ts`, `schema.ts`, tes | satu domain, satu folder |
| `apps/web/src/lib/` | utilitas lintas fitur | tidak boleh import dari `features/` |
| `docs/` | dokumen | lihat daftar di README |

Aturan ukuran: **satu komponen per file, maksimal 200 baris per file.** Kalau lebih, pecah.

## Resep menambah fitur (backend)

1. Tulis/perbarui model di `models/`.
2. Buat migrasi: `uv run alembic revision --autogenerate -m "..."`, lalu **baca ulang** hasilnya.
3. Tambah schema request/response di `schemas/`.
4. Tulis logika di `services/<domain>.py`. Semua aturan bisnis di sini.
5. Tambah endpoint tipis di `routers/`.
6. Tambah tes di `tests/test_<domain>.py` â€” termasuk kasus gagal, bukan hanya happy path.
7. Jalankan `uv run pytest` dan `uv run ruff check .`.

## Resep menambah fitur (frontend)

1. Tentukan route di `app/` â€” halaman hanya merangkai komponen.
2. Tambah `features/<domain>/api.ts` (fungsi murni memanggil `apiFetch`) dan `hooks.ts`
   (TanStack Query).
3. Bangun UI dari `components/ui` dulu; kalau belum ada, tambahkan primitifnya di sana.
4. Tampilkan **selalu** empat keadaan: loading (skeleton), kosong, error, dan berisi.
5. Verifikasi di `/dev/components` dan di layar sesungguhnya.

## Perintah

```powershell
# API
cd apps\api
uv sync
uv run uvicorn sakuta.main:app --reload --port 8000
uv run alembic upgrade head
uv run python -m sakuta.seed
uv run pytest
uv run ruff check . ; uv run ruff format .

# Web
cd apps\web
npm install
npm run dev
npm run lint ; npm run typecheck ; npm test
npm run api:types          # regenerate tipe dari OpenAPI
```

## Definition of Done

Sebuah perubahan dianggap selesai kalau **semua** ini benar:

- [ ] Perilaku sesuai kriteria penerimaan di PRD, bukan hanya "tidak error".
- [ ] Ada tes untuk logika baru; bug fix dimulai dari tes yang gagal.
- [ ] Empat keadaan UI tersedia (loading, kosong, error, berisi).
- [ ] `npm run typecheck`, `npm run lint`, `npm test`, `uv run pytest` lulus.
- [ ] Tidak ada warna hardcoded, `any`, atau `console.log`.
- [ ] Dokumen terkait diperbarui (DESIGN/DATA_MODEL/API/DECISIONS) bila berubah.
- [ ] Nominal uang diuji minimal satu kasus batas (0, negatif, sangat besar).
- [ ] Tidak ada perubahan tak terkait dalam satu commit.

## Kapan harus bertanya, kapan lanjut sendiri

**Tanya dulu** kalau:
- mengubah struktur tabel atau menambah tabel;
- menambah dependency baru;
- mengubah bentuk response API yang sudah dipakai web;
- menemukan konflik antara desain Figma dan PRD.

**Lanjut sendiri** kalau: memperbaiki bug, menambah tes, merapikan komponen, menulis dokumen,
atau mengisi state UI yang sudah jelas di desain.

Semua keputusan yang butuh lebih dari 30 menit pertimbangan dicatat di `docs/DECISIONS.md`
dengan format: konteks â†’ keputusan â†’ konsekuensi.

## Sumber kebenaran

1. Perilaku produk: `PRD.md`
2. Bentuk data: `docs/DATA_MODEL.md`
3. Kontrak API: `docs/API.md` (dan `/docs` saat API berjalan)
4. Visual: Figma (lihat tautan dan peta layar di `docs/DESIGN.md`)
5. Standar kualitas: `docs/QUALITY.md`

Kalau desain tidak mencakup suatu keadaan (mis. gagal jaringan), **jangan mengarang diam-diam** â€”
implementasikan yang paling wajar, lalu catat di `docs/DECISIONS.md`.

