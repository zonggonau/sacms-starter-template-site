# Starter Next.js untuk SaCMS

Starter situs **Next.js 16 + shadcn/ui** yang langsung tersambung ke workspace
[SaCMS](https://sacms.cloud). Semua isi dan tampilan situs (warna, menu,
beranda, halaman, koleksi, akun member) dibaca dari SaCMS, jadi editor
mengubah situs dari dashboard SaCMS tanpa menyentuh kode. Kode tidak membawa
data contoh: field yang kosong tetap kosong.

> **Repo ini adalah titik awal semua template.** Setiap situs atau template
> baru, baik dibuat manual maupun oleh AI agent (ChatGPT, Claude, Copilot,
> Cursor, dan lain-lain), dimulai dari branch `main` repo ini:
> `git clone https://github.com/zonggonau/sacms-starter-template-site.git`

---

## Untuk AI agent dan IDE: baca ini dulu

Bagian ini menjawab hal yang perlu diputuskan sebelum menulis kode. Ikuti apa
adanya kecuali brief pengguna menyebut lain secara eksplisit.

Baca [aturan teknis](CLAUDE.md), lalu tentukan apakah workspace memakai
[skema default atau skema lengkap starter](#menyiapkan-workspace). Untuk memilih
operasi yang sesuai dengan target, buka [panduan tool MCP](#memilih-tool-mcp).

### 1. Apa proyek ini

| Pertanyaan | Jawaban |
|---|---|
| Jenis aplikasi | **Frontend situs (website)**, bukan aplikasi fullstack. |
| Backend | **SaCMS** (headless CMS). Semua data dibaca dari API publik SaCMS. |
| Database | **Tidak ada.** Jangan menambah database, ORM (Prisma, Drizzle), atau penyimpanan sendiri. |
| API sendiri | Hanya `src/app/api/revalidate` (webhook cache, opsional). Jangan membuat REST/GraphQL API baru untuk data konten. |
| Panel admin | `/dashboard`: panel untuk member yang login (shadcn Sidebar). Isinya hanya **koleksi** (Content Type): setiap koleksi di workspace terbaca otomatis dari `openapi.json` dan tampil di sidebar, lengkap dengan **CRUD entri** (tambah, edit, hapus, draf/terbit) untuk member yang diizinkan lewat `SACMS_ADMIN_EMAILS` / `SACMS_ADMIN_ROLES`. Single Type dan Component tidak ditampilkan; strukturnya tetap diatur di CMS Studio. Single Type, Component, dan skema tetap diatur di CMS Studio. |
| Login | **Mati secara bawaan.** Nyalakan di Site Settings → "Aktifkan Login dan Dashboard" (`enable_auth`); selama mati, menu Masuk hilang dan rute auth serta `/dashboard` memberi 404. Lewat **SaCMS Members**: `/register`, `/login`. Setelah login, member masuk ke `/dashboard` (alamat lama `/account` dialihkan ke `/dashboard/akun`). Bukan login admin SaCMS. |
| Formulir | Kontak dan newsletter disimpan sebagai entri **draf** di workspace SaCMS, lewat Server Action. Tidak ada email server atau database. |
| Bahasa UI | **Bahasa Indonesia.** Komentar kode dalam bahasa Inggris. |
| Stack | Next.js 16.4 (App Router), React 19.3, TypeScript strict, Tailwind CSS v4, shadcn/ui (new-york, 61 komponen terpasang), `@sacms/sdk` 2.0, zod, lucide-react. |

```
Pengunjung ──► Next.js (Server Components, situs ini) ──► SaCMS Public API
                    │                                        ▲
                    ├── login member ────────► SaCMS Members ─┘
                    └── kirim formulir ──────► entri DRAFT di SaCMS
Editor ──────► Dashboard SaCMS (CMS Studio) ──► mengisi konten & Site Settings
```

### 2. Desain bawaan: Shadcn UI/UX Default (Light & Dark Mode)

Semua prompt dan kode UI yang dibuat oleh AI Agent atau IDE **WAJIB menggunakan shadcn/ui bawaan dengan dukungan penuh Light dan Dark Mode**.

| Hal | Bawaan |
|---|---|
| Gaya komponen | shadcn/ui **new-york**, warna dasar **neutral** (`components.json`) |
| Warna & Tema | Token CSS semantik shadcn di `src/app/globals.css` (`--background`, `--foreground`, `--primary`, `--muted`, `--accent`, `--destructive`, `--border`, ditambah `--success`, `--warning`, `--info`) |
| Mode Gelap & Terang | **Wajib didukung secara default out-of-the-box**, mengikuti preferensi sistem pengunjung atau tombol tema |
| Font | Inter (`next/font`), font sans sistem sebagai cadangan |
| Radius | `--radius: 0.625rem` |
| Ikon | lucide-react |

Aturan warna dan gaya:

- **Selalu pakai token semantik**, misalnya `bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`, `bg-primary`, `text-muted-foreground`, `border-border`.
- **DILARANG KERAS menggunakan warna mentah (*hardcoded colors*)**, seperti `bg-white`, `bg-black`, `bg-slate-900`, `text-gray-800`, `#ffffff`, `#1e40af`, `bg-blue-600`. Tampilan harus otomatis harmonis di kedua mode (Light & Dark).
- **Warna brand klien diisi di SaCMS, bukan di kode.** Dashboard → Site Settings → Tema (palet terang dan gelap, font, radius, gaya tombol, kartu, input). Starter mengubahnya menjadi CSS saat halaman dibuka.
- **Kustomisasi Penuh via Komponen & Single Type:** Template ini bisa dikustomisasi secara total melalui SaCMS **Component** (118 blok section katalog) dan **Single Type** (halaman tunggal/global). Panduan lengkap ikuti `SKILL.md` di `.agents/skills/sacms-builder/SKILL.md`.
- **Bangun UI hanya dari komponen di `src/components/ui`** (Button, Card, Input, Field, Dialog, Sheet, NavigationMenu, Accordion, Tabs, Table, Empty, dan lainnya). Jangan membuat tombol, kartu, form field, menu, atau accordion sendiri. Kalau perlu komponen shadcn baru: `npx shadcn@latest add <nama>`.

### 3. Di mana menaruh kode

| Mau membuat | Taruh di | Catatan |
|---|---|---|
| Halaman publik baru (rute) | `src/app/(site)/<rute>/page.tsx` | Otomatis dapat header, footer, `<main id="main">` |
| Halaman tanpa header/footer | `src/app/(auth)/…` | Pola yang sama dengan login/register |
| Blok halaman baru (section) | `src/components/sacms/blocks/` lalu daftarkan di `sections.tsx` (`BASE_BLOCKS`) atau `blocks/extra.ts` | Tambahkan slug-nya ke `allowedComponents` di `sacms/schema.json` |
| Komponen tampilan dari data SaCMS | `src/components/sacms/…` | `layout/` untuk header, footer, dan cookie; `blocks/` untuk blok |
| Komponen situs yang bukan dari CMS | `src/components/site/` | Contoh: tombol tema, tampilan 404 |
| Komponen shadcn | `src/components/ui/` | Hanya lewat CLI shadcn, jangan diedit manual |
| Membaca data SaCMS | `src/lib/sacms/` | `content.ts` (Single Type), `entries.ts` (koleksi), `feed.ts` (daftar di blok), `pages.ts`, `site.ts` |
| Server Action (formulir) | `src/app/_actions/` | Folder privat, bukan rute |
| Sesi member | `src/lib/auth/`, `src/proxy.ts` | Cookie httpOnly |
| Tema → CSS | `src/lib/theme/` | Nilai dari SaCMS divalidasi di sini |
| Helper kecil | `src/lib/` | `env.ts`, `config.ts`, `route.ts`, `utils.ts` |
| Struktur konten (schema) | `sacms/schema.json` | Hanya struktur, **tidak pernah isi konten** |
| Tes | `test/*.test.ts` | `npm test` |
| Env baru | `.env.example` (didokumentasikan) dan dibaca di `src/lib/env.ts` atau `src/lib/config.ts` | Token tanpa awalan `NEXT_PUBLIC_` |

### 4. Alur kerja membuat situs baru dari template ini

1. **Clone** repo ini (branch `main`) dan jalankan `npm install`.
2. **Hubungkan workspace SaCMS:** isi `.env.local` (lihat [Mulai cepat](#mulai-cepat)).
   Di hosting SaCMS, env koneksi diisi otomatis.
3. **Pasang schema:** terapkan `sacms/schema.json` ke workspace. Template
   SaCMS "SaCMS Next.js Starter" sudah membawanya.
4. **Isi konten di dashboard SaCMS:** Site Settings (identitas, Tema, header,
   footer) dan Beranda (blok). Jangan menulis konten di kode.
5. **Sesuaikan tampilan** lewat Site Settings → Tema. Ubah kode hanya bila
   tampilan yang diminta tidak bisa dicapai lewat Tema.
6. **Tambah fitur sebagai modul opsional:** rute di `(site)/`, blok baru,
   atau Content Type baru di `sacms/schema.json`. Jangan mengubah empat bagian
   dasar (koneksi, tema, perender halaman, akun member) kecuali diminta.
7. **Periksa** dengan `npm run typecheck`, `npm test`, dan `npm run build`.

### 5. Aturan wajib

**Lakukan:**

- Render richText hanya lewat `<RichText>`, Markdown lewat `<Markdown>`, dan
  field teks pendek (textarea) lewat `<CmsText>`. Editor SaCMS bisa menyimpan
  textarea sebagai HTML (`<p>…&nbsp;…</p>`).
- Pakai `plainText()` (`src/lib/sanitize.ts`) untuk `<meta>`, atribut
  alt/title, dan ringkasan.
- Lewatkan setiap tautan dari CMS ke `safeHref()` (tidak ada `javascript:`).
  Href dinamis lewat `toRoute()` karena `typedRoutes` aktif.
- Bedakan tiga hasil baca: `ok`, `empty` (belum diisi atau Content Type belum
  ada), dan `error` (tampilkan pesannya). Error tidak boleh tampil sebagai
  kosong.
- Simpan token hanya di server: modul yang memegang token memakai
  `server-only`.
- Field kosong dirender kosong. Single Type yang belum ada menampilkan keadaan
  kosong.

**Jangan:**

- Menulis data contoh atau placeholder di kode, misalnya teks "Lorem ipsum",
  produk dummy, atau `fallback.json`. Data contoh hanya diisi di workspace demo
  SaCMS.
- Membuat database, ORM, atau API konten sendiri. Panel `/dashboard` menulis hanya lewat API SaCMS, dan hanya untuk entri koleksi.
- Memberi token awalan `NEXT_PUBLIC_`.
- Menambah `app/loading.tsx` di root (merusak 404 dan redirect).
- Memakai Cache Components / `"use cache"`. Cache hanya lewat modul env
  `SACMS_CACHE`.
- Menulis `useMemo` / `useCallback` manual (React Compiler aktif).
- Memakai `middleware.ts` (Next 16 memakai `proxy.ts`).

### 6. Checklist sebelum selesai

- [ ] `npm run typecheck` lolos
- [ ] `npm test` lolos
- [ ] `npm run build` lolos
- [ ] Tidak ada warna mentah; semua warna lewat token shadcn
- [ ] Tidak ada data contoh di kode
- [ ] Blok baru terdaftar di `sections.tsx`/`extra.ts` **dan** di `allowedComponents` `sacms/schema.json`
- [ ] Env baru tercatat di `.env.example`
- [ ] Teks UI dalam Bahasa Indonesia

Detail teknis lengkap untuk agent ada di [`CLAUDE.md`](CLAUDE.md), dan memo
keputusan di [`docs/memos/sistem-dasar-sacms.md`](docs/memos/sistem-dasar-sacms.md).

---

## Isi starter

- **Koneksi otomatis.** Saat dideploy lewat SaCMS, env koneksi disuntikkan dan
  langsung dibaca.
- **Tema dari Site Settings.** Warna terang dan gelap, font, ukuran, radius,
  gaya tombol, kartu, input, dan gambar. Pengunjung bisa memilih tema Terang,
  Gelap, atau Ikuti perangkat.
- **Header dan footer dari Site Settings.** Menu dengan submenu, mega menu, menu
  seluler, bilah pengumuman, kolom tautan, tautan utilitas, kontak, media
  sosial, dan banner cookie dengan panel pengaturan.
- **Beranda dan halaman dari blok.** 42 blok dari katalog Global Component
  SaCMS, dari hero sampai harga, tabel, peta, dan formulir.
- **Koleksi opsional.** Setiap koleksi yang diaktifkan di `SACMS_DETAIL_TYPES` memiliki halaman daftar `/<type>` dan detail
  `/<type>/<slug>`, ikut pencarian `/cari` dan `sitemap.xml`.
- **Akun member.** Daftar, masuk, keluar, dan halaman akun memakai Members
  SaCMS.
- **Formulir.** Kontak (`pesan-kontak`) dan newsletter (`pelanggan-newsletter`)
  tersimpan sebagai draf setelah koleksi tujuan disiapkan.
- **Modul opsional.** Cache dengan webhook; setiap modul bisa dimatikan lewat
  env.

## Mulai cepat

Butuh **Node.js 20.19+** (atau 22.12+, 24). Untuk `npm test`: Node 22.18+.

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
`NEXT_PUBLIC_`. Env lokal juga bisa diambil dengan tool MCP SaCMS
`sync_dev_env`.

Tanpa konten, beranda menampilkan "Halaman beranda belum diisi". Lanjutkan ke
[Menyiapkan workspace](#menyiapkan-workspace).

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan di port 3000 |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm test` | Tes unit (sanitizer, env, konsistensi `sacms/schema.json`) |
| `npm run build` | Build produksi |
| `npm start` | Menjalankan hasil build |

## Menyiapkan workspace

Skema katalog `default-starter-schema` memuat 118 Component, dua Single Type (`site-settings` dan `homepage`), serta 42 pilihan blok pada `page-sections.sections`. Katalog ini tidak mendefinisikan Content Type. Repo menyimpan kontrak tersebut di `sacms/schema.json` dengan `contentTypes: []`. Tabel berikut menunjukkan contoh koleksi yang dapat ditambahkan sesuai kebutuhan situs.

| Content Type | Rute | Dipakai oleh |
|---|---|---|
| `pages` (Halaman) | `/<slug>` | Tentang, Kontak, Kebijakan Privasi |
| `artikel` (Artikel) | `/artikel`, `/artikel/<slug>` | Post Terbaru, Kisi Artikel |
| `produk` (Produk) | `/produk`, `/produk/<slug>` | Kisi Produk |
| `agenda` (Agenda) | `/agenda`, `/agenda/<slug>` | Bagian Agenda |
| `layanan` (Layanan) | `/layanan`, `/layanan/<slug>` | halaman detail layanan |
| `dokumen` (Dokumen) | `/dokumen`, `/dokumen/<slug>` | Pustaka Dokumen |
| `direktori` (Direktori) | `/direktori`, `/direktori/<slug>` | Direktori |
| `pesan-kontak` (Pesan Kontak) | tidak publik | blok Formulir (`form_key` = `pesan-kontak`) |
| `pelanggan-newsletter` (Pelanggan Newsletter) | tidak publik | Newsletter |

Blok koleksi mengambil entri lewat **Sumber koleksi** (`feed`): pilih mode
*Koleksi CMS* dan isi slug koleksinya, misalnya `agenda`. Field judul,
ringkasan, gambar, dan slug dikenali otomatis. `page-sections` mengizinkan
**42 blok**. Registri frontend membaginya antara `BASE_BLOCKS` di `sections.tsx` dan `EXTRA_BLOCKS` di `blocks/extra.ts`. Keduanya diperlukan untuk cakupan penuh.

Memasang skema di workspace kosong lewat MCP SaCMS:

1. Baca `get_full_schema` dan periksa slug yang sudah terpasang.
2. Buat Component yang belum ada dengan `create_component`, sesuai urutan
   dependensi di file. Untuk slug yang sudah ada, bandingkan field lebih dulu.
3. Periksa kedua entri `singles`. Gunakan `create_single_type` untuk model
   yang belum ada dan `update_single_type` bila perlu menambahkan field.
4. Bila proyek memerlukan koleksi, buat Content Type tersebut lewat `create_content_type`. Baca ulang
   skema workspace sebelum mengaktifkan modul yang bergantung padanya.

Untuk melihat tampilan tanpa menulis konten sendiri, pakai tool data contoh
MCP SaCMS di workspace demo: `plan_sample_content` → `seed_sample_content`
(`status: "PUBLISHED"`) → `verify_sample_batch`, dan `clear_sample_batch` untuk
menghapusnya. Seeder tidak menimpa Single Type yang sudah punya record.

### Memilih tool MCP

Untuk situs pelanggan, mulai dengan `get_agent_playbook` pada konektor workspace yang dituju, lalu baca `get_full_schema`. Untuk template yang akan digunakan ulang, mulai dengan `get_website_agent_workflow` dan `get_builder_guide` pada SaCMS Global. Tool MCP dipakai agent saat pengembangan. Aplikasi yang berjalan membaca data melalui SDK di `src/lib/sacms/`.

1. Temukan acuan platform dengan `list_schema_templates` (pilih `isDefault: true`), lalu ambil `get_schema_template` memakai slug hasilnya. Bandingkan `singleTypes` dari MCP dengan `singles` di JSON repo. Cocokkan slug field, tipe, status wajib, opsi, dan referensi komponen.
2. Untuk workspace dengan skema default saja, kosongkan `SACMS_DETAIL_TYPES`, `SACMS_POSTS_TYPE`, `SACMS_POSTS_PATH`, dan `SACMS_NEWSLETTER_TYPE` di `.env.local`. Beranda dan Site Settings bisa langsung diisi. Aktifkan kembali tiap modul setelah Content Type tujuannya tersedia. Tambahkan `pages` bila situs membutuhkan halaman statis.
3. Sebelum menambah field, baca `list_field_types`; periksa komponen yang dapat dipakai ulang dengan `list_global_components` dan `get_global_component`. Bandingkan dengan definisi di workspace agar field dan konten yang sudah dipakai editor tetap terpelihara.
4. Untuk template katalog, periksa skema demo aktual lewat `get_schema_template` dengan `includeDemoSchema: true`. Validasi bundel lewat `create_website_template` dengan `dryRun: true`. Jalankan alur publikasi atau deploy hanya atas permintaan pengguna.

Inventaris berikut menggunakan nama operasi tanpa prefiks konektor. Tool yang tersedia di IDE mengikuti koneksi dan hak akses akun.

#### MCP workspace (situs dan konten tenant)

| Pekerjaan | Tool |
|---|---|
| Build, versi dan hosting | `add_deployment_env`, `configure_deployment_domain`, `deploy_site_version`, `deploy_to_sacms`, `deploy_website_patch`, `get_build_run`, `get_deployment_build_logs`, `get_deployment_runtime_logs`, `get_deployment_source`, `get_deployment_status`, `get_site_source`, `list_deployment_env`, `list_website_versions`, `make_deployment_public`, `promote_deployment`, `rollback_website`, `start_website_build`, `verify_deployment_url` |
| Pratinjau dan berkas | `apply_preview_changes`, `extend_preview`, `get_content_preview_url`, `get_preview_logs`, `get_preview_url`, `read_preview_file`, `save_preview_changes`, `start_preview`, `stop_preview` |
| Template dan versi | `apply_website_template` |
| Model dan katalog komponen | `assign_content_type_to_group`, `create_component`, `create_content_type_group`, `create_content_type`, `create_single_type`, `delete_component`, `delete_content_type_group`, `delete_content_type`, `delete_single_type`, `get_component`, `get_content_type`, `get_full_schema`, `get_global_component`, `get_single_type`, `list_components`, `list_content_type_groups`, `list_content_types`, `list_field_types`, `list_global_components`, `list_single_types`, `rename_content_type_group`, `reorder_content_type_groups`, `reparent_content_type_group`, `update_component`, `update_content_type`, `update_single_type` |
| Panduan, koneksi dan status | `call_external_api`, `check_sdk_availability`, `get_agent_playbook`, `get_api_info`, `get_next_step`, `get_openapi_spec`, `get_operation_status`, `get_or_create_api_key`, `inspect_api_capabilities`, `sync_dev_env` |
| Konten demo | `clear_sample_batch`, `list_sample_batches`, `plan_sample_content`, `seed_sample_content`, `verify_sample_batch` |
| Entri CMS | `create_content_entry`, `delete_content_entry`, `get_content_entry`, `query_content`, `update_content_entry`, `update_single_type_content` |
| Webhook | `create_webhook`, `delete_webhook`, `get_webhook`, `list_webhooks`, `test_webhook`, `update_webhook` |

#### SaCMS Global (katalog platform dan demo terkait)

| Pekerjaan | Tool |
|---|---|
| Pratinjau dan berkas | `apply_preview_changes`, `extend_preview`, `get_preview_logs`, `get_preview_url`, `get_project_status`, `get_website_template_preview`, `read_preview_file`, `save_preview_changes`, `start_preview`, `start_website_template_preview`, `stop_preview` |
| Konten demo | `clear_demo_sample_batch`, `get_demo_single_type_entry`, `list_demo_content_entries`, `list_demo_sample_batches`, `plan_demo_sample_content`, `reset_demo_content`, `save_demo_content_entry`, `seed_demo_sample_content`, `update_demo_single_type_entry`, `upload_demo_media`, `verify_demo_sample_batch` |
| Model dan katalog komponen | `create_global_component`, `create_schema_template`, `delete_global_component`, `delete_schema_template`, `get_global_component`, `get_schema_template`, `list_field_types`, `list_global_components`, `list_schema_templates`, `update_global_component`, `update_schema_template` |
| Template dan versi | `create_website_template`, `delete_website_template`, `get_starter_template`, `get_template_version`, `get_website_template_demo_status`, `get_website_template`, `list_template_versions`, `list_website_templates`, `update_website_template` |
| Build, versi dan hosting | `deploy_to_sacms`, `redeploy_website_template_demo` |
| Panduan, koneksi dan status | `get_approval_status`, `get_builder_guide`, `get_global_operation_status`, `get_website_agent_workflow`, `sync_dev_env`, `whoami` |

## Yang diatur dari dashboard SaCMS

### Site Settings

Starter mengikuti model `site-settings` default SaCMS:

| Field | Component | Isi |
|---|---|---|
| **Identitas Situs** (`brand`) | `brand-identity` | Nama situs, tagline, logo terang dan gelap, lebar logo (desktop dan seluler), teks alt logo, tampilkan nama di samping logo, favicon, ikon Apple, tautan logo. `brand_name` menjadi nama organisasi di JSON-LD. |
| **Tema** (`theme`) | `theme-settings` | Palet terang dan gelap (25 warna, termasuk berhasil, peringatan, informasi), mode bawaan, font teks dan judul (Google Fonts), ukuran font dasar, radius, lebar konten dan kolom baca, skala judul desktop dan seluler, tebal, tinggi baris dan jarak huruf judul, tebal teks isi, jarak baris, jarak antarbagian dan kisi, gaya tombol (tinggi, padding, garis), kartu, input dan gambar, garis dan indikator fokus, animasi |
| **Header** (`header`) | `site-header` | Menu dan submenu, mega menu (`mega_menu`), menu seluler, tombol CTA, bilah pengumuman (jadwal tayang, bisa ditutup), sticky, kotak pencarian, tata letak, tinggi, padding, garis pemisah, latar, tombol tema |
| **Footer** (`footer`) | `site-footer` | Deskripsi, kolom tautan, kontak, media sosial, tautan legal, tautan utilitas (`utility_links`), hak cipta, newsletter, tombol kembali ke atas, tata letak, lebar, padding, garis pemisah, latar |
| **Pencarian** (`search`) | `search-box` | Kotak pencarian di header (tampil bila Header → `show_search` aktif) dan halaman hasil `/cari`: label, placeholder, nama parameter, judul hasil, pesan bila kosong. Isi `action_path` dengan `/cari`. |
| **SEO Default** (`seo`) | `seo-settings` | Judul, deskripsi, gambar pratinjau, dan `noindex` bawaan untuk semua halaman; halaman yang punya SEO sendiri menimpanya |
| URL Situs (`site_url`) | | URL publik untuk URL kanonis, sitemap, robots, dan JSON-LD. Env `SITE_URL` menang bila diisi. Domain contoh (example.com, .test) diabaikan. |
| Templat Judul SEO (`seo_title_template`) | | Pola judul tab, mis. `%s \| Nama Situs` (harus memuat `%s`) |
| **Aksesibilitas** (`accessibility`) | `site-accessibility` | Label "lewati ke konten", label navigasi, label tombol tema, keterangan tab baru |
| **Pemberitahuan cookie** (`cookie-notice`) | `cookie-notice-copy` | Judul, isi, tombol Terima dan Tolak, tautan kebijakan; `preferences_label` menambah panel pengaturan yang bisa dibuka lagi dari footer |

Field yang kosong mengikuti tampilan bawaan starter (shadcn). Header dan footer
yang kosong hanya menampilkan nama situs, tautan Masuk/Akun, dan tombol tema.
Saat development, isian yang diabaikan starter (misalnya `site_url` masih
contoh) ditampilkan di kotak "Periksa Pengaturan Situs" di atas halaman.

Pilihan cookie disimpan di cookie `cookie_consent` (`accepted` atau
`rejected`); muat skrip analitik hanya bila nilainya `accepted`. Teks panel
bisa diganti dengan field opsional (teks) di `cookie-notice-copy`:
`necessary_label`, `necessary_description`, `optional_label`,
`optional_description`, `save_label`. Field opsional lain di luar model
default yang dikenali: `default_locale` (atribut `lang` dan `og:locale`, bawaan
`id`) dan `language_switcher` (menu bahasa di header).

### Beranda dan halaman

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

**Halaman statis** (`pages`) memakai blok yang sama dan tampil di `/<slug>`.
Field opsional `breadcrumb` dan `sidebar` (menu samping) tampil di atas dan di
samping isi. Bila slug sebuah halaman sama dengan Content Type di
`SACMS_DETAIL_TYPES`, halaman koleksi yang dipakai.

### Halaman koleksi

- `/<type>` menampilkan entri terbaru, 12 per halaman (`?p=2`).
- `/<type>/<slug>` menampilkan satu entri, dicari lewat field `slug` atau id.
- Content Type di luar `SACMS_DETAIL_TYPES`, entri yang tidak ada, dan path
  lain memberi 404.
- Halaman daftar dan entri ikut masuk `sitemap.xml` dan `/cari`.

Halaman detail membaca field umum: judul, tanggal, sampul, ringkasan, dan isi.
Field fakta ditampilkan dalam satu kartu: waktu, lokasi, dan jenis acara
(agenda), harga dan ketersediaan (produk), berkas unduhan (dokumen), website,
kontak, dan koordinat (direktori), serta tombol tindakan. Field berisi
Component detail SaCMS dikenali dari bentuknya: byline dan catatan artikel,
konten terkait, detail produk, detail layanan, kebijakan toko, dan breadcrumb.
Content Type dengan tampilan yang sangat khusus sebaiknya diberi rute sendiri.

### Formulir kontak dan newsletter

- **Formulir kontak (blok `form-section`).** Isi `form_key` dengan
  `pesan-kontak` (atau Content Type lain yang punya field `name`, `email`, dan
  `message`). Server hanya menerima `form_key` yang dipasang editor pada blok
  yang sudah terbit, di beranda, Site Settings, atau halaman statis, jadi
  pengunjung tidak bisa menulis ke Content Type lain.
- **Newsletter.** Isi `SACMS_NEWSLETTER_TYPE` dengan slug koleksi tujuan yang memiliki field `email`.
- **Token tulis.** Isi `SACMS_FORM_TOKEN` dengan token yang boleh membuat entri;
  token baca biasa tidak bisa menyimpan kiriman.
- **Penyimpanan.** Kiriman disimpan sebagai entri **DRAFT**, jadi tidak
  terbaca lewat API publik.
- **Anti-bot dan log.** Ada honeypot anti-bot. Setiap kiriman dicatat ke log
  tanpa nama atau email.
- **Tanpa tujuan aktif,** formulir tidak tampil ke pengunjung. Di mode dev
  muncul petunjuk.

### Pencarian

`/cari?q=…` mencari di halaman statis dan di setiap Content Type pada
`SACMS_DETAIL_TYPES`, lewat pencarian teks penuh API SaCMS. Halaman ini tidak
diindeks mesin pencari.

## Modul opsional (env)

Di `.env.example`, pengaturan koleksi bernilai kosong. Isi hanya pengaturan untuk Content Type yang sudah tersedia di workspace.

| Env | Modul |
|---|---|
| `SACMS_DETAIL_TYPES` | Halaman koleksi, dipisah koma. Contoh: `artikel,produk` |
| `SACMS_FORM_TOKEN` | Token yang boleh membuat entri, untuk formulir. Kosong = dipakai token baca. |
| `SACMS_NEWSLETTER_TYPE` | Penampung pendaftar newsletter (field `email`). Contoh: `pelanggan-newsletter` |
| `SACMS_POSTS_TYPE`, `SACMS_POSTS_PATH` | Sumber blok "pos terbaru" dan path detailnya. Contoh: `artikel`, `/artikel` |
| `SACMS_CACHE`, `SACMS_CACHE_SECONDS`, `SACMS_WEBHOOK_SECRET` | Cache bacaan SaCMS (`SACMS_CACHE="1"`, refresh cadangan 300 detik) dengan webhook ke `https://<situs>/api/revalidate` |
| `SITE_URL` | URL publik situs; kosong = `site_url` dari Site Settings |

**Cache.** Bawaannya tanpa cache: setiap halaman dibaca langsung dari SaCMS,
jadi editan langsung tampil. Dengan `SACMS_CACHE=1`, bacaan disimpan di Data
Cache Next.js (tag `sacms`); buat webhook SaCMS ke
`https://<situs-anda>/api/revalidate` dengan secret yang sama dengan
`SACMS_WEBHOOK_SECRET` (HMAC-SHA256). `SACMS_CACHE_SECONDS` menjadi batas waktu
kalau ada webhook yang terlewat.

## Struktur folder

```
src/
├─ app/                    Rute (App Router)
│  ├─ layout.tsx           Layout global: <html>, tema, font, JSON-LD, skip link, banner cookie
│  ├─ (site)/              Layout dengan header dan footer — halaman publik baru di sini
│  │  ├─ page.tsx          Beranda
│  │  ├─ [collection]/     /<type>, /<type>/<slug>, dan halaman statis /<slug>
│  │  ├─ cari/             Hasil pencarian
│  │  └─ account/          /account → dialihkan ke /dashboard/akun
│  ├─ (dashboard)/         Panel member: /dashboard, /dashboard/koleksi/<slug>, /dashboard/akun
│  ├─ (auth)/              Layout tanpa header dan footer: /login, /register
│  ├─ _actions/            Server Action formulir (folder privat, bukan rute)
│  ├─ api/revalidate/      Webhook SaCMS (satu-satunya API)
│  ├─ og/                  Gambar pratinjau sosial
│  └─ manifest.ts, sitemap.ts, robots.ts, not-found.tsx, global-error.tsx
├─ components/
│  ├─ ui/                  shadcn/ui (diubah hanya lewat CLI shadcn)
│  ├─ site/                NavLink, ThemeToggle, tampilan 404 dan error
│  ├─ dashboard/           Sidebar, header (breadcrumb, menu profil) dan helper panel /dashboard
│  ├─ forms/               Perangkat form umum
│  └─ sacms/               Perender data SaCMS
│     ├─ blocks/           Blok halaman (content, organization, collections, forms, detail, extra)
│     ├─ layout/           Header, footer, cookie, pengumuman, petunjuk Site Settings
│     ├─ forms/            Formulir kontak dan newsletter
│     └─ sections.tsx, entry-view.tsx, cms-text.tsx, rich-text.tsx, media.tsx, state.tsx
├─ lib/
│  ├─ sacms/               client, content, site, pages, search, feed, entries, forms, cache, webhook
│  ├─ auth/                shared, session
│  ├─ theme/               brand, settings, mode (cookie tema, server)
│  └─ env, config, route, sanitize, utils, validation, form-state, cookie-names
├─ hooks/
├─ instrumentation.ts      Log error server
└─ proxy.ts                Refresh token dan proteksi /dashboard, /account
sacms/schema.json          Skema template workspace (struktur saja)
test/                      Tes unit (node --test)
docs/                      Memo keputusan dan catatan isu platform
```

## Mengembangkan

- **Blok halaman baru:**
  1. Tulis perendernya di `src/components/sacms/blocks/`, dengan komponen
     shadcn dan token tema supaya ikut Tema.
  2. Daftarkan di `BASE_BLOCKS` (`sections.tsx`) atau `EXTRA_BLOCKS`
     (`blocks/extra.ts`).
  3. Tambahkan slug-nya ke `allowedComponents` di `page-sections`, di workspace
     dan di `sacms/schema.json`. `npm test` gagal kalau keduanya tidak sama.
- **Content Type baru:** tambahkan di `sacms/schema.json` (`contentTypes`),
  buat di workspace, lalu masukkan slug-nya ke `SACMS_DETAIL_TYPES` untuk
  halaman daftar dan detail otomatis. Pakai nama field yang dikenali:
  `title`/`name`, `slug`, `summary`, `cover`/`image`, `body`, `published_at`.
- **Single Type baru:** catat di `sacms/schema.json`, lalu baca dengan
  `getSingle("<slug>")` dari `src/lib/sacms/content.ts`.
- **Halaman koleksi khusus:** buat rute sendiri, misalnya
  `src/app/(site)/artikel/[slug]/page.tsx`. Ambil entri dengan `getEntry()`
  dari `src/lib/sacms/entries.ts`, lalu pakai perender di `blocks/detail.tsx`.
- **Tampilan:** lewat field Tema di Site Settings; token di
  `src/app/globals.css` hanya untuk bawaan.

## Fitur Next.js 16 yang dipakai

Rujukan: dokumentasi yang ikut terpasang di `node_modules/next/dist/docs/`.

| Fitur | Untuk |
|---|---|
| Server Components, Server Actions, `useActionState` | Halaman, auth, formulir |
| `after()` | Log kiriman formulir setelah respons terkirim |
| `catchError` | Error boundary per blok |
| `next/form` | Filter daftar dan kotak pencarian tanpa reload penuh |
| `useLinkStatus` | Indikator di menu header saat halaman dibuka |
| `typedRoutes`, React Compiler | Rute internal diperiksa saat typecheck; memoisasi otomatis |
| Proxy (`proxy.ts`) | Refresh token member, redirect ke login |
| `instrumentation.ts` | Log JSON untuk setiap error server |
| `ImageResponse`, `manifest.ts`, `sitemap.ts`, `robots.ts`, Metadata API, JSON-LD | SEO dan pratinjau sosial dari Site Settings |
| Data Cache + `revalidateTag` | Modul cache opsional |

Sengaja tidak dipakai: Cache Components (`"use cache"`), root `loading.tsx`,
dan fitur eksperimental.

## Deploy

Starter ini aplikasi Next.js biasa dan berjalan di hosting Node mana pun
(Node 20.19+):

```bash
npm run build
npm start
```

Isi `SACMS_BASE_URL`, `SACMS_TENANT`, `SACMS_API_TOKEN` (bila perlu),
`SITE_URL`, dan env modul yang dipakai. Bila dideploy lewat SaCMS, variabel
koneksi diisi otomatis (`NEXT_PUBLIC_SACMS_API_URL`, `NEXT_PUBLIC_SACMS_TENANT`,
`SACMS_API_KEY`) dan starter membaca nama-nama itu juga.

## Keterbatasan

- **Satu bahasa.** SDK 2 dan API publik SaCMS belum punya locale. Pemilih bahasa
  (`language_switcher`) hanya menautkan ke situs versi bahasa lain.
- **Relasi di dalam Component tidak diperluas.** API publik hanya mengisi relasi
  di level teratas Content Type (`?populate=`). Schema starter tidak memakai
  relasi di dalam Component: blok yang menampilkan entri lain memakai Sumber
  koleksi (`feed`) atau isian manual.
- **Gambar dan berkas contoh** tidak bisa dibuat otomatis oleh seeder data
  contoh; unggah lewat CMS Studio.
