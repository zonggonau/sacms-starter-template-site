# Template agensi digital (Mambruk Kreatif, Papua Tengah)

Website agensi kreatif di atas starter SaCMS. Basis empat bagian (koneksi, site-settings,
homepage, auth anggota) tetap; fitur agensi adalah modul opsional di `src/lib/agency/`,
`src/components/agency/` dan rute di `src/app/(site)/`.

## Content Types (grup "agensi")

| Slug | Isi | Rute |
| --- | --- | --- |
| `layanan` | Layanan, harga mulai, durasi, deliverables | `/layanan`, `/layanan/<slug>` |
| `portofolio` | Studi kasus, sektor, lokasi (kabupaten), relasi ke layanan, metrik, testimoni | `/portofolio?sektor=&lokasi=`, `/portofolio/<slug>` |
| `tim` | Anggota tim, divisi, basis kota | `/tim` |
| `wawasan` | Artikel, kategori, penulis (relasi ke tim) | `/wawasan?kategori=&p=`, `/wawasan/<slug>` |
| `lowongan` | Lowongan, batas lamaran, email lamaran (JSON-LD JobPosting) | `/lowongan`, `/lowongan/<slug>` |
| `permintaan-proyek` | Kotak masuk brief dari `/mulai-proyek` | tidak publik |

`permintaan-proyek` berisi data pribadi: entri dibuat sebagai DRAFT dan **jangan pernah
diterbitkan**. Formulir memakai honeypot, jeda minimum 3 detik dan batas 5 kiriman per
10 menit per IP; layanan yang dipilih dicek ke daftar `layanan`. Token penulis:
`SACMS_FORM_TOKEN` (jika kosong, token baca).

## Beranda

Blok `directory-section` dan `article-grid` dengan `feed.mode = "collection"` dan
`collection_slug` salah satu dari `layanan`, `portofolio`, `tim`, `wawasan`, `lowongan`
memakai kartu agensi. Slug lain jatuh ke renderer starter. `hero-section` tampil di panel
gelap dengan foto dibingkai seperti jendela aplikasi (varian `text` atau tanpa foto: teks di
tengah). Bagian judul setelah koma atau tanda pisah pertama diberi warna gradien.

## Env

- `SACMS_DETAIL_TYPES` kosong = `layanan,portofolio,wawasan,lowongan`.
- `SACMS_PROJECT_REQUEST_TYPE` kosong = `permintaan-proyek`.
- `SITE_TIME_ZONE` kosong = `Asia/Jayapura` (WIT), dipakai untuk tanggal dan batas lamaran.

## Tema

Tampilan "startup": indigo elektrik dengan sian sebagai warna kedua (`--brand-2`), tinta gelap
untuk mode malam. Font Inter (isi) dan Plus Jakarta Sans (judul) lewat `next/font`;
site-settings → `theme` tetap bisa menimpa. Hero dan blok ajakan (cta-banner) memakai panel
gelap `.agency-panel` (gradien + grid) yang tetap gelap di kedua mode; statistik tampil dengan
angka bergradien. Header satu baris: logo, menu, lalu tombol aksi.
