# Isu platform SaCMS yang ditemukan saat membangun starter

Untuk tim platform SaCMS. Setiap isu ditulis dengan langkah reproduksi,
hasil yang diharapkan, dan hasil yang terjadi. Dicatat 28 November 2026.

## 1. `create_website_template` dengan `starter: true` membuang Content Type

**Langkah:**
1. `sacms/schema.json` di repo starter berisi `singles` (site-settings,
   homepage) dan `contentTypes` (pages).
2. Panggil `create_website_template` dengan `starter: true`.
3. Baca Schema Template yang dibuat (`get_schema_template`).

**Diharapkan:** Content Type `pages` ikut terbawa, sama seperti Single Type dan
Component.

**Terjadi:** `contentTypes: []`. `get_starter_template` juga hanya melaporkan
"2 Single Type, 64 Component". `pages` harus ditambahkan manual lewat
`update_schema_template`.

**Dampak:** Workspace dari template starter tidak punya halaman statis sampai
seseorang memperbaiki schema-nya.

## 2. File starter terkunci, tanpa jalan memperbarui dari sumber baru

**Langkah:** Website Template dibuat dengan `starter: true`, lalu repo sumber
starter dipindah atau dihapus.

**Terjadi:** `update_website_template` dan `apply_preview_changes` menolak
perubahan file starter ("Starter template terkunci"), dan `deploy_to_sacms` /
`redeploy_website_template_demo` hanya membangun ulang file tersimpan. Tidak ada
operasi untuk menarik ulang file starter dari repo atau commit baru.

**Usulan:** operasi `refresh_starter_files` (atau `starter: { repo, ref }` pada
update) yang mengganti file starter dari sumber yang ditentukan.

## 3. `seed_demo_sample_content` gagal pada field Component dan repeater

**Langkah:** Schema Template dengan Content Type yang punya field `component`
(misalnya `byline` → `article-byline`) atau `page_sections` (repeater).
Panggil `seed_demo_sample_content`.

**Terjadi:** `{"ok": false, "error": {"message": "Invalid demo entry fields."}}`
dan tidak ada entri yang dibuat, termasuk untuk Content Type lain di batch yang
sama. Entri yang sama berhasil dibuat lewat `save_demo_content_entry`.

**Diharapkan:** seeder mengisi field Component dengan objek kosong atau
melewatinya, lalu tetap membuat entri.

## 4. Seeder menerbitkan entri penampung formulir

`seed_demo_sample_content` memasukkan Content Type seperti `pesan-kontak` dan
`pelanggan-newsletter` ke rencana dan menerbitkannya (PUBLISHED). Penampung
kiriman formulir berisi nama dan email; entri terbit di sana terbaca lewat API
publik. Usulan: lewati Content Type yang ditandai sebagai penampung kiriman,
atau buat sebagai DRAFT.

## 5. Editor menyimpan field `textarea` sebagai HTML

Field bertipe `textarea` kadang tersimpan sebagai HTML dari editor
(`<p>Kontent&nbsp;Branda</p>`), padahal `list_field_types` menjelaskan textarea
sebagai teks multi-baris. Frontend yang mengikuti kontrak menampilkan tag
mentah. Starter menanganinya dengan `<CmsText>`, tetapi kontraknya perlu
diperjelas: textarea selalu teks biasa, atau boleh HTML.

## 6. `status=ALL` tercantum di OpenAPI tetapi ditolak server

`openapi.json` workspace mencantumkan `ALL` di enum `status` untuk
`GET /content/<slug>`, tetapi server menjawab
`400 {"error":"Invalid content status"}` (begitu juga `all`, `ANY`, dan
`DRAFT,PUBLISHED`). Hanya satu status per permintaan yang berfungsi. Dasbor
menghitung PUBLISHED dan DRAFT terpisah dan menyaring salah satunya
(`lib/sacms/collections.ts`). Usulan: dukung `ALL` di server, atau hapus dari
spesifikasi.

## 7. Token dari `sync_dev_env` tidak bisa menghapus

API key workspace demo bisa membuat dan mengubah entri, tetapi
`DELETE /content/<slug>/<id>` menjawab
`403 {"error":"API token lacks \"delete\" permission for \"delete\""}`.
Hapus di dasbor butuh `SACMS_ADMIN_TOKEN` dengan izin delete. Usulan: sebutkan
izin token di keluaran `sync_dev_env`.
