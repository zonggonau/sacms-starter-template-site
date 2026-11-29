# Starter Next.js untuk SaCMS

Starter situs Next.js 16 yang langsung tersambung ke workspace
[SaCMS](https://sacms.cloud). Tampilan, menu, beranda, halaman koleksi, dan akun
member semuanya dibaca dari SaCMS, jadi editor mengubah situs dari dashboard
tanpa menyentuh kode. Kode tidak membawa data contoh: field yang kosong tetap
kosong.

**Stack:** Next.js 16.4 (App Router), React 19.3, Tailwind CSS v4, shadcn/ui
(new-york, semua komponen terpasang), `@sacms/sdk` 2.0, zod.

## Isi starter

- **Koneksi otomatis.** Saat dideploy lewat SaCMS, env koneksi disuntikkan dan
  langsung dibaca.
- **Tema dari Site Settings.** Warna terang dan gelap, font, ukuran, radius,
  gaya tombol, kartu, input dan gambar. Pengunjung bisa memilih tema Terang,
  Gelap, atau Ikuti perangkat.
- **Header dan footer dari Site Settings.** Menu dengan submenu, mega menu, menu
  seluler, bilah pengumuman, kolom tautan, tautan utilitas, kontak, media
  sosial, dan banner cookie dengan panel pengaturan.
- **Beranda dan halaman dari blok.** 42 blok dari katalog Global Component
  SaCMS, dari hero sampai harga, tabel, peta, dan formulir.
- **Koleksi siap pakai.** Artikel, Produk, Agenda, Layanan, Dokumen, dan
  Direktori, masing-masing dengan halaman daftar `/<type>` dan detail
  `/<type>/<slug>`, ikut pencarian `/cari` dan `sitemap.xml`.
- **Akun member.** Daftar, masuk, keluar, dan halaman akun memakai Members
  SaCMS.
- **Formulir.** Kontak (`pesan-kontak`) dan newsletter (`pelanggan-newsletter`)
  tersimpan sebagai draf di workspace.
- **Modul opsional.** Cache dengan webhook, dan setiap modul di atas bisa
  dimatikan lewat env.

## Mulai cepat

Butuh **Node.js 20.19+** (atau 22.12+, 24).

Kodenya ada di GitHub (`main`), dan tersedia juga sebagai Website Template
**SaCMS Next.js Starter** di katalog SaCMS (terapkan ke workspace dari
dashboard).

```bash
git clone https://github.com/zonggonau/sacms-starter-template-site.git
cd sacms-starter-template-site
cp .env.example .env.local   # lalu isi koneksi (lihat di bawah)
npm install
npm run dev                  # http://localhost:3000
```

Isi minimal `.env.local`:

```bash
SACMS_BASE_URL="https://sacms.cloud"
SACMS_TENANT="<id-workspace>"     # terlihat di URL API workspace
SACMS_API_TOKEN=""                # token baca; kosong bila semua konten publik
SITE_URL="http://localhost:3000"  # kosong = pakai site_url dari Site Settings
```

Saat deploy lewat SaCMS, env koneksi (`NEXT_PUBLIC_SACMS_API_URL`,
`NEXT_PUBLIC_SACMS_TENANT`, `SACMS_API_KEY`) diisi otomatis dan starter
membaca nama itu juga. Token tetap di server: jangan pernah memberinya awalan
`NEXT_PUBLIC_`.

Tanpa konten, beranda menampilkan "Halaman beranda belum diisi". Lanjutkan ke
[Menyiapkan workspace](#menyiapkan-workspace).

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan di port 3000 |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm test` | Tes unit (sanitizer, env, konsistensi `sacms/schema.json`); butuh Node 22.18+ |
| `npm run build` | Build produksi |
| `npm start` | Menjalankan hasil build |

## Menyiapkan workspace

Starter membaca dua Single Type, `site-settings` dan `homepage`. Skemanya
tercatat di `sacms/schema.json`: model default SaCMS (Default Starter Schema:
kedua Single Type itu dan Content Type `pages` untuk halaman statis) ditambah
**semua Global Component** di katalog SaCMS, total 118 Component (diurutkan dari
dependensi lebih dulu), dan Content Type koleksi berikut:

| Content Type | Rute | Dipakai oleh |
|---|---|---|
| `artikel` (Artikel) | `/artikel`, `/artikel/<slug>` | Post Terbaru, Kisi Artikel |
| `produk` (Produk) | `/produk`, `/produk/<slug>` | Kisi Produk |
| `agenda` (Agenda) | `/agenda`, `/agenda/<slug>` | Bagian Agenda |
| `layanan` (Layanan) | `/layanan`, `/layanan/<slug>` | halaman detail layanan |
| `dokumen` (Dokumen) | `/dokumen`, `/dokumen/<slug>` | Pustaka Dokumen |
| `direktori` (Direktori) | `/direktori`, `/direktori/<slug>` | Direktori |
| `pesan-kontak` (Pesan Kontak) | tidak publik | blok Formulir (`form_key` = `pesan-kontak`) |
| `pelanggan-newsletter` (Pelanggan Newsletter) | tidak publik | Newsletter |

Blok koleksi mengambil entri lewat **Sumber koleksi** (`feed`): pilih mode
*Koleksi CMS* dan isi slug koleksinya, misalnya `agenda`. Field judul, ringkasan,
gambar, dan slug dikenali otomatis. `page-sections` mengizinkan **42 blok**, dan semuanya
dirender starter: 17 blok model default di `sections.tsx`, ditambah 25 blok
katalog di modul `src/components/sacms/blocks/extra.ts`. Jadi editor bisa
menyusun beranda dan halaman dari seluruh blok global sejak awal.

Memasang skema di workspace kosong lewat MCP SaCMS:

1. `create_component` untuk setiap entri `components`, sesuai urutan di file.
2. `create_single_type` untuk `homepage`. `site-settings` biasanya sudah ada di
   setiap workspace; samakan field-nya bila berbeda (`update_single_type`).

Untuk melihat tampilan tanpa menulis konten sendiri, pakai tool data contoh
MCP SaCMS di workspace demo: `plan_sample_content` → `seed_sample_content`
(`status: "PUBLISHED"`) → `verify_sample_batch`, dan `clear_sample_batch` untuk
menghapusnya. Seeder tidak menimpa Single Type yang sudah punya record.

## Yang diatur dari dashboard SaCMS

### Site Settings

Starter mengikuti model `site-settings` default SaCMS:

| Field | Component | Isi |
|---|---|---|
| **Identitas Situs** (`brand`) | `brand-identity` | Nama situs, tagline, logo terang dan gelap, lebar logo (desktop dan seluler), teks alt logo, tampilkan nama di samping logo, favicon, ikon Apple, tautan logo |
| **Tema** (`theme`) | `theme-settings` | Palet terang dan gelap (25 warna, termasuk berhasil, peringatan, informasi), mode bawaan, font teks dan judul (Google Fonts), ukuran font dasar, radius, lebar konten dan kolom baca, skala judul desktop dan seluler, tebal, tinggi baris dan jarak huruf judul, tebal teks isi, jarak baris, jarak antarbagian dan kisi, gaya tombol (tinggi, padding, garis), kartu, input dan gambar, garis dan indikator fokus, animasi |
| **Header** (`header`) | `site-header` | Menu dan submenu, mega menu (`mega_menu`, kelompok tautan bertajuk), menu seluler, tombol CTA, bilah pengumuman (jadwal tayang, bisa ditutup), sticky, kotak pencarian, tata letak, tinggi, padding, garis pemisah, latar, tombol tema |
| **Footer** (`footer`) | `site-footer` | Deskripsi, kolom tautan, kontak, media sosial, tautan legal, tautan utilitas (`utility_links`), hak cipta, newsletter, tombol kembali ke atas, tata letak, lebar, padding, garis pemisah, latar |
| **Pencarian** (`search`) | `search-box` | Kotak pencarian di header (tampil bila Header → `show_search` aktif) dan halaman hasil `/cari`: label, placeholder, nama parameter, judul hasil, pesan bila kosong. Isi `action_path` dengan `/cari`. |
| **SEO Default** (`seo`) | `seo-settings` | Judul, deskripsi, gambar pratinjau, dan `noindex` bawaan untuk semua halaman; halaman yang punya SEO sendiri menimpanya |
| URL Situs (`site_url`) | | URL publik untuk URL kanonis, sitemap, robots, dan JSON-LD. Env `SITE_URL` menang bila diisi. |
| Templat Judul SEO (`seo_title_template`) | | Pola judul tab, mis. `%s \| Nama Situs` (harus memuat `%s`) |
| **Aksesibilitas** (`accessibility`) | `site-accessibility` | Label "lewati ke konten", label navigasi, label tombol tema |

Field yang kosong mengikuti tampilan bawaan starter. Header dan footer yang
kosong hanya menampilkan nama situs, tautan Masuk/Akun, dan tombol tema.
Workspace lama yang masih punya field datar (`brand-name`, `tagline`, `logo`,
`favicon`, warna utama/sekunder/teks, `default-color-mode`) tetap dibaca
sebagai cadangan. **Pemberitahuan cookie** (`cookie-notice`, Component
`cookie-notice-copy`) tampil bila judul dan isinya diisi, dengan tombol
Terima dan Tolak serta tautan kebijakan. Bila `preferences_label` diisi, banner
mendapat tombol ketiga yang membuka panel pengaturan (cookie wajib selalu
aktif, cookie opsional bisa dinyalakan atau dimatikan), dan footer mendapat
tombol dengan label yang sama untuk membuka panel itu lagi. Pilihan disimpan di
cookie `cookie_consent` (`accepted` atau `rejected`); muat skrip analitik hanya
bila nilainya `accepted`. Teks panel bisa diganti dengan menambah field opsional
(teks) di Component `cookie-notice-copy`: `necessary_label`,
`necessary_description`, `optional_label`, `optional_description`, `save_label`.
Field kosong memakai teks bawaan. Field opsional di luar model default juga
tetap dikenali bila ditambahkan: `default_locale` (atribut `lang` dan
`og:locale`, bawaan `id`) dan `language_switcher` (menu bahasa di header).

### Beranda

Field **Konten Beranda** (`page-sections`) berisi pembuka halaman dan daftar
blok yang bisa disusun. Setiap blok punya pengaturan bagian
(`section-settings`): tampil atau sembunyi, anchor, latar, lebar, serta jarak
atas dan bawah. Field **SEO Beranda** (`seo-settings`) mengisi judul,
deskripsi, dan gambar pratinjau.

| Kelompok | Blok |
|---|---|
| Hero dan promosi | Hero, karusel hero, CTA, banner promosi (dengan jadwal tayang) |
| Konten | Teks kaya, teks dan media, kisi fitur, statistik, galeri, kartu konten, konten terkait, logo mitra, langkah, linimasa, video (YouTube, Vimeo, berkas), kutipan, callout, tabel, tab, pemisah, tautan cepat, daftar isi, unduhan, FAQ |
| Organisasi | Layanan, tim, portofolio, testimoni, ulasan, harga, kontak dan lokasi, peta (OpenStreetMap) |
| Daftar | Agenda, artikel, produk, direktori, pustaka dokumen, menu kafe, pos terbaru |
| Interaksi | Formulir kontak, newsletter, kotak pencarian |

Blok daftar bisa memakai item yang dipilih manual, atau membaca Content Type
lewat `feed` mode `collection`. Pencarian, filter, dan paginasinya berjalan
lewat URL, tetap bekerja tanpa JavaScript, dan tiap blok punya parameter
sendiri. Kalau satu blok gagal dirender, hanya blok itu yang menampilkan pesan
dan tombol "Coba lagi".

## Modul opsional

Daftar lengkapnya ada di `.env.example`. Nilainya sudah diisi sesuai Content
Type di `sacms/schema.json`, jadi saat template diterapkan SaCMS membuat env-nya
di tab Environment workspace dan semua modul langsung aktif. Kosongkan nilainya
untuk mematikan satu modul.

| Env | Modul |
|---|---|
| `SACMS_DETAIL_TYPES` | Halaman koleksi untuk Content Type yang disebut, dipisah koma. Bawaan: `artikel,produk,agenda,layanan,dokumen,direktori` |
| `SACMS_FORM_TOKEN` | Token yang boleh membuat entri, untuk formulir. Kosong = dipakai `SACMS_API_TOKEN`. |
| `SACMS_NEWSLETTER_TYPE` | Content Type penampung pendaftar newsletter (field `email`). Bawaan: `pelanggan-newsletter` |
| `SACMS_POSTS_TYPE`, `SACMS_POSTS_PATH` | Sumber blok "pos terbaru" dan path detailnya. Bawaan: `artikel`, `/artikel` |
| `SACMS_CACHE`, `SACMS_CACHE_SECONDS`, `SACMS_WEBHOOK_SECRET` | Cache bacaan SaCMS (`SACMS_CACHE="1"`, refresh cadangan bawaan 300 detik) dengan webhook ke `https://<situs>/api/revalidate` |

### Halaman statis

Content Type `pages` (Halaman) berisi halaman seperti Tentang, Kontak, dan
Kebijakan Privasi. Setiap halaman tampil di `/<slug>` (mis. `/tentang`),
disusun dari blok yang sama dengan beranda (`page_sections`), dengan SEO
sendiri. Field opsional `breadcrumb` (breadcrumb) dan `sidebar` (menu samping)
tampil di atas dan di samping isi. Halaman ikut masuk `sitemap.xml` dan hasil
`/cari`. Bila sebuah slug sama dengan Content Type di `SACMS_DETAIL_TYPES`,
halaman koleksi yang dipakai.

### Pencarian

`/cari?q=…` mencari di halaman statis dan di setiap Content Type pada
`SACMS_DETAIL_TYPES`, lewat pencarian teks penuh API SaCMS. Halaman ini tidak
diindeks mesin pencari.

### Halaman koleksi

Dengan `SACMS_DETAIL_TYPES="artikel,produk"`:

- `/artikel` menampilkan entri terbaru, 12 per halaman (`?p=2`).
- `/artikel/<slug>` menampilkan satu entri, dicari lewat field `slug`, atau
  lewat id.
- Content Type lain, entri yang tidak ada, dan path lain memberi 404.
- Halaman daftar dan entri ikut masuk `sitemap.xml`.

Halaman detail membaca field umum: judul, tanggal, sampul, ringkasan, dan isi.
Field fakta ditampilkan dalam satu kartu: waktu, lokasi, dan jenis acara
(agenda), harga dan ketersediaan (produk), berkas unduhan (dokumen), website,
kontak, dan koordinat (direktori), serta tombol tindakan. Field berisi
Component detail SaCMS dikenali dari bentuknya: byline dan catatan artikel,
konten terkait, detail produk, detail layanan, kebijakan toko, dan
breadcrumb. Field `page-sections` atau repeater blok dirender dengan blok
beranda. Content Type dengan field khusus sebaiknya diberi halaman sendiri.

### Formulir kontak dan newsletter

- **Formulir kontak (blok `form-section`).** Isi `form_key` dengan
  `pesan-kontak` (atau Content Type lain yang punya field `name`, `email`, dan
  `message`). Server hanya menerima `form_key` yang dipasang editor pada blok
  yang sudah terbit, di beranda, Site Settings, atau halaman statis, jadi
  pengunjung tidak bisa menulis ke Content Type lain.
- **Newsletter.** Masuk ke `pelanggan-newsletter` (env `SACMS_NEWSLETTER_TYPE`).
- **Token tulis.** Isi `SACMS_FORM_TOKEN` dengan token yang boleh membuat entri;
  token baca biasa tidak bisa menyimpan kiriman.
- **Penyimpanan.** Kiriman disimpan sebagai entri **DRAFT**, jadi tidak
  terbaca lewat API publik.
- **Anti-bot dan log.** Ada honeypot anti-bot. Setiap kiriman dicatat ke log
  tanpa nama atau email.
- **Tanpa tujuan aktif,** formulir tidak tampil ke pengunjung. Di mode dev
  muncul petunjuk.

### Cache dan webhook

Bawaannya **tanpa cache**: setiap halaman dibaca langsung dari SaCMS, jadi
editan langsung tampil. Dengan `SACMS_CACHE=1`, bacaan disimpan di Data Cache
Next.js (tag `sacms`). Lalu buat webhook di SaCMS:

- URL: `https://<situs-anda>/api/revalidate`
- Secret: sama dengan `SACMS_WEBHOOK_SECRET`

Webhook bertanda tangan HMAC-SHA256. Setiap perubahan konten mengosongkan
cache, jadi editan tetap langsung tampil. `SACMS_CACHE_SECONDS` (bawaan 300)
menjadi batas waktu kalau ada webhook yang terlewat.

## Struktur folder

```
src/
├─ app/                    Rute (App Router)
│  ├─ layout.tsx           Layout global: <html>, tema, font, JSON-LD, skip link, banner cookie
│  ├─ (site)/              Layout dengan header dan footer
│  │  ├─ page.tsx          Beranda
│  │  ├─ [collection]/     /<type>, /<type>/<slug>, dan halaman statis /<slug>
│  │  ├─ cari/             Hasil pencarian
│  │  └─ account/          /account
│  ├─ (auth)/              Layout tanpa header dan footer: /login, /register
│  ├─ _actions/            Server Action formulir (folder privat, bukan rute)
│  ├─ api/revalidate/      Webhook SaCMS
│  ├─ og/                  Gambar pratinjau sosial
│  └─ manifest.ts, sitemap.ts, robots.ts, not-found.tsx, global-error.tsx
├─ components/
│  ├─ ui/                  shadcn/ui (diubah hanya lewat CLI shadcn)
│  ├─ site/                NavLink, ThemeToggle, tampilan 404 dan error
│  ├─ forms/               Perangkat form umum
│  └─ sacms/               Perender data SaCMS
│     ├─ blocks/           Blok beranda dan komponen detail
│     ├─ layout/           Header, footer, cookie, pengumuman
│     ├─ forms/            Formulir kontak dan newsletter
│     └─ sections.tsx, entry-view.tsx, rich-text.tsx, media.tsx, state.tsx
├─ lib/
│  ├─ sacms/               client, content, site, pages, search, feed, entries, forms, cache, webhook
│  ├─ auth/                shared, session
│  ├─ theme/               brand, settings, mode (cookie tema, server)
│  └─ env, config, route, utils, validation, form-state, cookie-names
├─ hooks/
├─ instrumentation.ts      Log error server
└─ proxy.ts                Refresh token dan proteksi /account
sacms/schema.json          Skema template workspace
test/                      Tes unit (node --test)
docs/                      Memo keputusan dan catatan isu platform
```

## Mengembangkan

- **Blok beranda baru:**
  1. Tulis perendernya di `src/components/sacms/blocks/`, dengan komponen
     shadcn dan token tema supaya ikut Tema.
  2. Daftarkan di `BLOCKS` dalam `src/components/sacms/sections.tsx`.
  3. Tambahkan slug-nya ke `allowedComponents` di `page-sections`, di workspace
     dan di `sacms/schema.json`.
- **Single Type baru:** buat di SaCMS, catat di `sacms/schema.json`, lalu baca
  dengan `getSingle("<slug>")` dari `src/lib/sacms/content.ts`.
- **Halaman koleksi khusus:** buat rute sendiri, misalnya
  `src/app/artikel/[slug]/page.tsx`. Ambil entri dengan `getEntry()` dari
  `src/lib/sacms/entries.ts`, lalu pakai perender di `blocks/detail.tsx`.
- **Tampilan:** ubah token di `src/app/globals.css`, atau lebih baik lewat
  field Tema di Site Settings.
- **Tes:** `npm test` menjalankan tes di `test/`. Tes skema memastikan setiap
  rujukan Component di `sacms/schema.json` valid dan urut, dan `page-sections`
  mengizinkan persis blok yang dirender.

Aturan yang dijaga di seluruh kode:

- **Tiga hasil baca dibedakan.** `ok` berarti ada data. `empty` berarti belum
  diisi atau belum dibuat. `error` berarti permintaan gagal, dan pesannya
  ditampilkan. Error tidak pernah ditampilkan sebagai kosong.
- **Token hanya di server.** Modul yang memegang token memakai `server-only`,
  dan tidak ada token ber-prefix `NEXT_PUBLIC_`.
- **Konten CMS selalu diamankan:**
  - richText disanitasi dengan sanitize-html (`lib/sanitize.ts`, tanpa jsdom);
  - Markdown tidak menjalankan HTML;
  - tautan `javascript:` dibuang;
  - nilai Tema diperiksa ketat sebelum masuk ke CSS: hex, angka dibatasi,
    pilihan tetap, dan nama font hanya huruf, angka, dan spasi.
- **Tidak ada data contoh di kode.**

## Fitur Next.js 16 yang dipakai

Rujukan: dokumentasi yang ikut terpasang di `node_modules/next/dist/docs/`.

| Fitur | Untuk |
|---|---|
| Server Components, Server Actions, `useActionState` | Halaman, auth, formulir |
| `after()` | Log kiriman formulir setelah respons terkirim |
| `catchError` | Error boundary per blok beranda |
| `next/form` | Filter daftar dan kotak pencarian tanpa reload penuh |
| `useLinkStatus` | Indikator di menu header saat halaman dibuka |
| `typedRoutes`, React Compiler | Rute internal diperiksa saat typecheck; memoisasi otomatis |
| Proxy (`proxy.ts`) | Refresh token member, redirect ke login |
| `instrumentation.ts` | Log JSON untuk setiap error server |
| `ImageResponse`, `manifest.ts`, `sitemap.ts`, `robots.ts`, Metadata API, JSON-LD | SEO dan pratinjau sosial dari Site Settings |
| Data Cache + `revalidateTag` | Modul cache opsional |

Sengaja tidak dipakai:

- **Cache Components (`"use cache"`).** Hanya bisa dinyalakan saat build untuk
  seluruh aplikasi, padahal cache di starter ini harus bisa dinyalakan lewat
  env.
- **Root `loading.tsx`.** Streaming membuat 404 dan redirect menjadi HTTP 200.
- **Fitur eksperimental.**

## Deploy

Starter ini aplikasi Next.js biasa:

```bash
npm run build
npm start
```

Jalankan di hosting Node mana pun (Node 20.19+). Isi
`SACMS_BASE_URL`, `SACMS_TENANT`, `SACMS_API_TOKEN` (bila perlu), `SITE_URL`,
dan env modul yang dipakai. Bila dideploy lewat SaCMS, variabel koneksi diisi
otomatis dengan nama `NEXT_PUBLIC_SACMS_API_URL`, `NEXT_PUBLIC_SACMS_TENANT`,
dan `SACMS_API_KEY`, dan starter membaca nama-nama itu juga.

## Keterbatasan

- **Satu bahasa.** SDK 2 dan API publik SaCMS belum punya locale. Pemilih bahasa
  (`language_switcher`) hanya menautkan ke situs versi bahasa lain.
- **Relasi di dalam Component tidak diperluas.** API publik hanya mengisi relasi
  di level teratas Content Type (`?populate=`), tidak di dalam Component atau
  blok. Schema starter tidak memakai relasi di dalam Component: blok yang
  menampilkan entri lain memakai Sumber koleksi (`feed`) atau isian manual.
- **Gambar dan berkas contoh** tidak bisa dibuat otomatis oleh seeder data
  contoh; unggah lewat CMS Studio.
