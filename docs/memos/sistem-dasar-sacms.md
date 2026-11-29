# Memo: sistem dasar starter SaCMS

Diperbarui 28 November 2026. Menggantikan versi sebelumnya yang hilang bersama
repo GitHub.

## Keputusan

Starter ini adalah **sistem dasar** situs SaCMS. Dasarnya tetap empat bagian:

1. **Koneksi otomatis.** Env yang disuntikkan SaCMS saat deploy
   (`NEXT_PUBLIC_SACMS_API_URL`, `NEXT_PUBLIC_SACMS_TENANT`, `SACMS_API_KEY`)
   langsung dibaca. Nama env starter (`SACMS_BASE_URL`, `SACMS_TENANT`,
   `SACMS_API_TOKEN`) juga diterima dan menang bila keduanya diisi.
2. **Tema dan identitas dari Site Settings.** Warna, font, ukuran, gaya
   komponen, logo, header, footer, pencarian, SEO bawaan, aksesibilitas, dan
   pemberitahuan cookie.
3. **Perender halaman.** Beranda (`homepage`) dan halaman statis (`pages`)
   disusun dari blok `page-sections`, dengan SEO dari `seo-settings`.
4. **Akun member.** Daftar, masuk, keluar, dan halaman akun lewat SaCMS Members.

Semua fitur lain masuk sebagai **modul opsional** yang bisa dimatikan:

| Modul | Saklar |
|---|---|
| Koleksi (artikel, produk, agenda, layanan, dokumen, direktori) | `SACMS_DETAIL_TYPES` |
| Post Terbaru | `SACMS_POSTS_TYPE`, `SACMS_POSTS_PATH` |
| Formulir kontak dan newsletter | `form_key` pada blok, `SACMS_NEWSLETTER_TYPE`, `SACMS_FORM_TOKEN` |
| 25 blok katalog di luar model default | import `EXTRA_BLOCKS` di `sections.tsx` |
| Cache dan webhook revalidasi | `SACMS_CACHE`, `SACMS_WEBHOOK_SECRET` |

## Alasan

- **Bisa dipakai siapa saja tanpa data contoh.** Kode tidak membawa isi; field
  kosong tetap kosong, dan Single Type yang belum ada menampilkan keadaan
  kosong, bukan error.
- **Editor mengatur tampilan dari dashboard.** Semua yang terlihat datang dari
  Site Settings dan blok, jadi situs baru tidak butuh developer.
- **Satu schema untuk template dan kode.** `sacms/schema.json` mengikuti model
  default SaCMS, ditambah semua Global Component dan Content Type koleksi.
  Tes `test/schema.test.ts` menjaga blok yang diizinkan sama dengan blok yang
  dirender.

## Batas

- Editor admin di dalam situs **bukan** bagian dasar (versi lengkapnya pernah
  ada di riwayat repo lama).
- Tidak ada Cache Components (`"use cache"`): saklarnya berlaku untuk seluruh
  aplikasi saat build, sedangkan cache starter harus bisa dinyalakan lewat env.
- Konten satu bahasa (SDK 2 dan API publik belum punya locale).
