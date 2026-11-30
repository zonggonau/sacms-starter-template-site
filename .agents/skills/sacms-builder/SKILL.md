---
name: sacms-builder
description: Standard workflow and design rules for AI agents building and customizing SaCMS templates with shadcn/ui (Light/Dark mode), SaCMS Components, and Single Types.
---

# SaCMS Template Builder & Customization Skill

Panduan standar untuk Agent AI dan IDE dalam membangun serta mengkustomisasi template SaCMS.

---

## 1. Aturan Wajib UI/UX: Shadcn Default Light & Dark Mode

Setiap komponen UI, halaman, dan prompt yang dibuat oleh AI **WAJIB** mengikuti standar desain berikut:

1. **Gunakan Primitif Shadcn/UI**:
   - Bangun semua tampilan HANYA menggunakan komponen di `src/components/ui/` (`Button`, `Card`, `Badge`, `Input`, `Dialog`, `Sheet`, `NavigationMenu`, `Tabs`, `Table`, `Accordion`, dsb).
   - Jangan membuat elemen tombol, kartu, input, atau modal kustom sendiri dari nol.
2. **Dukungan Penuh Light & Dark Mode Out-of-the-Box**:
   - Gunakan **Semantic CSS Tokens** secara eksklusif:
     - Latar belakang & teks: `bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`, `bg-popover`, `text-popover-foreground`.
     - Aksen & Status: `bg-primary`, `text-primary-foreground`, `bg-secondary`, `text-secondary-foreground`, `bg-muted`, `text-muted-foreground`, `bg-accent`, `text-accent-foreground`, `bg-destructive`, `text-destructive-foreground`.
     - Border & Interaksi: `border-border`, `ring-ring`, `ring-offset-background`.
   - **DILARANG KERAS** menggunakan warna mentah (*hardcoded colors*), seperti:
     - ❌ `bg-white`, `bg-black`, `bg-gray-100`, `bg-slate-900`, `text-gray-800`, `#ffffff`, `#1e293b`.
     - ✔️ Gunakan: `bg-card`, `bg-background`, `text-muted-foreground`, `border-border`.
   - Pastikan kontras teks terhadap latar belakang terbaca dengan nyaman dan jelas di kedua mode (Light & Dark).

---

## 2. Kustomisasi Penuh Menggunakan SaCMS Components

Template ini dirancang modular menggunakan sistem **Komponen SaCMS** (118 Global Components katalog bawaan).

### Alur Menambahkan atau Mengkustomisasi Komponen (Section / Block):
1. **Definisikan Skema Komponen di `sacms/schema.json`**:
   - Buat objek komponen baru di array `components`:
     ```json
     {
       "name": "Nama Komponen",
       "slug": "custom-block-slug",
       "description": "Deskripsi fungsi blok",
       "fields": [
         { "name": "Judul", "slug": "title", "type": "text", "required": true },
         { "name": "Konten", "slug": "content", "type": "richText" }
       ]
     }
     ```
   - **PENTING**: Urutan komponen di `schema.json` harus meletakkan dependensi terlebih dahulu (sub-komponen sebelum komponen induk).
   - Masukkan `custom-block-slug` ke dalam daftar `allowedComponents` pada field `sections` di komponen `page-sections`.
2. **Implementasikan Komponen Frontend di `src/components/sacms/blocks/`**:
   - Buat berkas baru atau tambahkan di `src/components/sacms/blocks/extra.ts`.
   - Gunakan komponen dari `src/components/ui/` dan token semantik.
   - Gunakan `<RichText>` untuk field `richText`, `<Markdown>` untuk `markdown`, dan `<CmsText>` untuk textarea pendek.
3. **Daftarkan ke Renderer Beranda/Halaman**:
   - Ekspor renderer di `src/components/sacms/blocks/extra.ts` atau tambahkan ke `EXTRA_BLOCKS` / `BASE_BLOCKS` di `src/components/sacms/sections.tsx`.
4. **Verifikasi**:
   - Jalankan `npm test` untuk memastikan `test/schema.test.ts` memvalidasi bahwa `allowedComponents` di `schema.json` cocok 100% dengan apa yang dirender oleh `sections.tsx`.

---

## 3. Kustomisasi Penuh Menggunakan SaCMS Single Types

Gunakan **Single Type** untuk halaman khusus statis (misal: `homepage`, `about-us`, `contact-page`, `pricing-page`) atau pengaturan global (seperti `site-settings`).

### Alur Menambahkan Single Type Baru:
1. **Definisikan di `sacms/schema.json`**:
   - Tambahkan ke dalam array `singles`:
     ```json
     {
       "name": "Halaman Tentang Kami",
       "slug": "about-page",
       "description": "Konten halaman tentang kami",
       "fields": [
         {
           "name": "SEO",
           "slug": "seo",
           "type": "component",
           "options": { "componentSlug": "seo-settings" }
         },
         {
           "name": "Bagian Halaman",
           "slug": "sections",
           "type": "component",
           "options": { "componentSlug": "page-sections" }
         }
       ]
     }
     ```
2. **Daftarkan Slug di `src/lib/config.ts`**:
   - Tambahkan key baru di `CONTENT.singles`:
     ```typescript
     export const CONTENT = {
       singles: {
         homepage: "homepage",
         siteSettings: "site-settings",
         aboutPage: "about-page",
       },
       // ...
     }
     ```
3. **Buat Fungsi Pembaca di `src/lib/sacms/content.ts`**:
   - Gunakan fungsi dasar `getSingle(CONTENT.singles.aboutPage)`.
4. **Buat Rute Halaman di `src/app/(site)/`**:
   - Contoh: buat berkas `src/app/(site)/tentang-kami/page.tsx`.
   - Panggil `getSingle`, tangani 3 status: `ok`, `empty` (`<EmptyState>`), dan `error` (`<ErrorState>`).
   - Render `page-sections` atau field individual menggunakan layout dan komponen shadcn/ui.

---

## 4. Checklist Kualitas Sebelum Selesai

Setiap perubahan kode oleh AI Agent wajib memverifikasi checklist berikut:
- [ ] `npm run typecheck` lolos tanpa error.
- [ ] `npm test` lolos (semua 14+ unit test skema & sanitasi lulus).
- [ ] `npm run build` lolos tanpa komplain lint/compiler.
- [ ] Tampilan diuji dan berfungsi rapi di **Light Mode** dan **Dark Mode**.
- [ ] Tidak ada warna *hardcoded* (semua styling memakai token Tailwind/shadcn).
- [ ] Tidak ada data contoh/dummy di dalam source code (hanya dibaca dari SaCMS API).
