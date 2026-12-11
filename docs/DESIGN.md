# DESIGN

Satu-satunya dokumen visual yang perlu dibaca agen. Menggabungkan PRD bagian 6.4 dan 8, skill unslop, dan hasil Stitch.

## 1. Cara tiga sumber visual dipakai bersama

| Sumber | Dipakai untuk |
|---|---|
| PRD 8.2 dan 8.3 | Warna, font, radius. Identitas UCC 2027 merah dan hitam |
| Hasil Stitch (`design/stitch/`) | Komposisi, proporsi, hierarki tiap layar |
| Skill unslop | Mutu kerajinan: spasi, ikon, copy, detail, gerak, dan pemeriksaan akhir |

Bila Stitch memakai nilai yang berbeda dari token (hex, font, px), token menang. Komposisi dan hierarki dari Stitch dipertahankan. Bila Stitch melanggar PRD (misalnya leaderboard satu kolom, atau jawaban tampil saat live), PRD menang. Catat di `DECISIONS-LOG.md`.

### Pertentangan PRD dengan unslop dan keputusannya

Keputusan ini sementara dan bisa diubah pemilik proyek.

| Hal | PRD 8.1 | unslop | Keputusan |
|---|---|---|---|
| Glassmorphism | Peserta dan Display | Hapus | Hanya di overlay pop-up hasil (P5) dan kartu status HP (P2, P3). Display dan Admin memakai permukaan solid. Alasan: PRD sendiri memperingatkan laptop proyektor lemah |
| Glow merah | Elemen penting | Tidak ada glow | Hanya dua tempat: garis tepi tiga besar dan percikan pop-up Benar. Statis, blur maksimum 24px, tidak berdenyut. Tidak pada tombol, kartu, atau input |
| Gradasi | Bar nama hitam ke merah tua | Hanya satu netral | Satu-satunya gradasi yang boleh: bar nama leaderboard (`--black-700` ke `--red-700`, ujung kanan). Tidak ada gradasi teks, radial, blob, atau gradasi pada tombol |
| Bobot font | Oswald tegas | 400 sampai 500, 600 paling tinggi | Oswald 500 dan 600 untuk rank dan angka besar. Plus Jakarta Sans 400 dan 500. Tidak ada 700 |
| Huruf kapital | Hanya cap Deathmatch | Sentence case | Sama. DEATHMATCH satu-satunya teks kapital |
| Cap miring | Cap miring | Tidak ada italic | Diputar -4 derajat, tidak italic (ASSUMPTIONS K6) |

## 2. Arah desain (sudah ditentukan, jangan berhenti untuk bertanya)

Langkah skill unslop yang meminta menunggu jawaban pengguna **dilewati**, karena arah sudah tertulis di sini.

- **Product.** Sistem kuis angka real-time untuk 50 peserta UCC 2027: kirim jawaban dari HP, peringkat tampil di proyektor.
- **Character.** Tegas, terbaca dari jauh, tertib.
- **World.** Arena kompetisi dan papan skor televisi: panggung gelap, lampu merah, papan peringkat.
- **Moments.** Leaderboard dua kolom (foto, pergeseran peringkat, cap DEATHMATCH) dan pop-up Benar di HP. Hanya dua ini yang kaya. Semua lain tenang.
- **Signature.** Titik merah kecil, dipakai konsisten sebagai penanda live: catatan kaki leaderboard, indikator "live" di Display dan panel Admin. Tidak dipakai untuk hal lain.

## 3. Token

Salin ke `web/src/styles/tokens.css`. Hubungkan ke tema Tailwind. Jangan menulis hex di komponen.

```css
:root {
  --black-900: #0B0809;
  --black-800: #141012;
  --black-700: #1E1719;
  --line: #3A2A2D;
  --red-700: #7A0B1A;
  --red-600: #C8102E;
  --red-500: #E5202F;
  --red-300: #FF6B78;
  --text: #F6F0EE;
  --muted: #B9A9AB;
  --cell: #EDE6E4;
  --cell-ink: #1A1214;
  --ok: #4ADE80;
  --ok-bg: rgba(74, 222, 128, 0.14);
  --warn: #F5B94C;
  --warn-bg: rgba(245, 185, 76, 0.14);
  --glass: rgba(255, 255, 255, 0.06);
  --glass-border: rgba(255, 255, 255, 0.12);
  --glow: 0 0 24px rgba(229, 32, 47, 0.25);

  --r-card: 16px;
  --r-control: 12px;
  --r-cell: 8px;

  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --t-fast: 120ms;
  --t-base: 200ms;
  --t-enter: 320ms;
  --t-rank: 500ms;
}
@supports not (backdrop-filter: blur(1px)) {
  .glass { background: var(--black-700); border-color: var(--line); }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

**Spasi.** Semua kelipatan 4px. Isi dalam grup lebih kecil daripada jarak antar grup. Tidak ada nilai sekali pakai seperti `mt-[13px]`.
**Radius bersarang.** Radius dalam = radius luar dikurangi padding di antaranya, minimum 4.
**Teks.** Tiga peran: `--text`, `--muted`, dan satu aksen `--red-300` di atas gelap. Tombol utama `--red-600` dengan teks putih.
**Angka.** `font-variant-numeric: tabular-nums` di semua angka. Satu format per layar (misalnya waktu selalu dua desimal).
**Ikon.** `lucide-react`, 16 atau 18px, stroke 1.5, warna mengikuti peran teksnya. Tanpa emoji di antarmuka.

## 4. Skala tipografi

Font dibundel lokal (`@fontsource/oswald` 500 dan 600, `@fontsource/plus-jakarta-sans` 400 dan 500). Oswald untuk judul, rank, dan angka besar. Plus Jakarta Sans untuk isi.

| Permukaan | Rank | Nama | Prodi | Angka kotak | Isi |
|---|---|---|---|---|---|
| Display 1920 x 1080 | 48 | 28 | 18 | 28 | 20 minimum |
| HP peserta 360 | 32 (peringkat sementara) | 18 | 14 | 40 (layar jawaban) | 16 |
| Admin 1280+ | 18 | 14 | 12 | 14 | 14 |

Keypad HP: tombol minimal 56px, jarak 8px. Tinggi area ketuk tidak kurang dari 48px di mana pun di HP.

## 5. Leaderboard Display (momen utama)

Mengacu PRD 6.4 dan `docs/referensi-leaderboard.png`. Yang ditiru: susunan dan nuansa, bukan logo atau aset Ruangguru.

**Kerangka 1920 x 1080.** Margin sisi 64, header 144, 10 baris, catatan kaki 56, jarak bawah 24.
Dua kolom, lebar masing-masing 880, jarak antar kolom 32.
Baris: tinggi 76, jarak antar baris 8, jadi 10 baris = 832. Bila diatur 8 sampai 13 baris per kolom, tinggi baris dihitung ulang dari ruang yang tersedia (kelipatan 4).

**Isi baris, kiri ke kanan.** Rank (lebar 64) | foto 60 x 60 persegi bersudut membulat | nama (500) dengan prodi di bawahnya (`--muted`) | kotak jawaban | kotak selisih | kotak waktu.
Bar nama: `--black-700` ke `--red-700` di ujung kanan, radius 12. Kotak nilai: `--cell` dengan angka `--cell-ink`, radius 8, inset 4 dari tepi bar (12 dikurangi 4 = 8).
Saat live, kotak jawaban dan selisih berisi tanda strip. Kotak waktu terisi. Setelah Finalisasi, ketiganya terisi (bila `reveal_after_final`).

**Status baris.**

| Kondisi | Tampilan |
|---|---|
| Peringkat 1 sampai 3 | Garis tepi 2px `--red-500` dengan `--glow` |
| Belum mengirim | Opasitas 0,45, urutan paling bawah |
| Peringkat 21 ke bawah setelah Finalisasi | Cap DEATHMATCH di bar nama: kapital, Oswald 600, `--red-300`, border 2px, diputar -4 derajat, muncul sekali (skala 1,15 ke 1 dalam 300ms) |
| Foto belum ada atau `tampilkan_foto = 0` | Avatar inisial, latar merah gelap yang konsisten per peserta (turunkan dari id peserta ke satu dari lima nada antara `--red-700` dan `--black-700`) |

**Gerak.** Pergeseran peringkat memakai FLIP (hanya `transform`), durasi `--t-rank`, easing `--ease`. Pergantian layar leaderboard: pudar 200ms. Jangan menganimasikan `top`, `height`, atau `margin`.
**Catatan kaki.** Titik merah (signature) dan teks "Jika selisih sama, peringkat ditentukan dari waktu tercepat".
**Beban render.** Display harus tetap 60 fps pada laptop kelas rendah: tanpa `backdrop-filter`, tanpa bayangan besar, maksimal 20 baris dirender sekaligus.

## 6. Pop-up hasil di HP (momen kedua)

Overlay kaca (`--glass`, `blur(14px)`, dengan fallback). **Benar:** percikan merah singkat (maksimal 700ms), peringkat sementara dan waktu dalam Oswald besar. **Salah:** pesan "Coba lagi" dan sisa jendela waktu, tanpa getar atau goyangan. Tidak pernah menampilkan selisih. Dengan `prefers-reduced-motion`, percikan diganti tampilan statis.

## 7. Admin dan Superadmin

Cozy Minimalist dengan token yang sama. Padat, tanpa kaca dan tanpa glow, permukaan bertingkat dari `--black-900` ke `--black-700` dengan garis `--line`. Tombol kontrol ronde (Buka, Tutup) besar dan berjauhan satu sama lain agar tidak salah tekan. Status selalu warna **dan** ikon atau teks. Layar S1 dan S2 diberi penanda jelas bahwa ini area Superadmin.

## 8. Cara memakai hasil Stitch

Taruh di `design/stitch/` dengan nama `<ID layar>-<nama>.png` dan `.html`, misalnya `D3-leaderboard-live.png`. Isi tabel ini (agen memperbaruinya saat mengerjakan):

| ID layar | PNG | HTML | Status |
|---|---|---|---|
| P1 Masuk | | | |
| P2 Menunggu | | | |
| P3 Perhatikan layar | | | |
| P4 Isi jawaban | | | |
| P5 Pop-up hasil | | | |
| P6 Status akhir | | | |
| P7 Koneksi putus | | | |
| D1 Pembuka | | | |
| D2 Hitung mundur | | | |
| D3 Leaderboard live | | | |
| D4 Leaderboard final | | | |
| D5 Podium | | | |
| A2 Kontrol langsung | | | |
| A3 sampai A6, S1, S2 | | | |

Aturan:

1. HTML dari Stitch adalah **spesifikasi, bukan sumber kode**. Bangun ulang sebagai komponen React. Jangan menempel mentah.
2. Buang: skrip Tailwind CDN, tautan Google Fonts, Material Symbols (dimuat dari internet), URL gambar remote, `tailwind.config` inline. Pindahkan ke token dan paket lokal.
3. Ganti nama, foto, dan angka contoh dengan data seed atau avatar inisial.
4. Ganti hex dan ukuran yang ditulis langsung dengan variabel token dan skala 4px.
5. Bandingkan hasil dengan PNG pada viewport yang sama sebelum menyatakan layar selesai.
6. Layar yang tidak punya padanan di Stitch dibuat dari token dan aturan bagian 3 sampai 7.

## 9. Memakai skill unslop

Dipakai pada Tahap 6 di `TASKS.md`, setelah fungsi lolos uji.

- Jalankan langkah audit dan sembilan lintasan (spasi, warna, ikon, copy, tipografi, tata letak, detail, visual, gerak) pada layar yang ada.
- Lewati: menunggu jawaban pengguna soal arah (sudah ditentukan di bagian 2), pembuatan gambar hero (sistem ini tidak punya halaman landing), video story, dan skrip `snapshot.mjs` atau `story.mjs`.
- File `references/` dan `scripts/` milik skill belum tentu ada di repo. Bila tidak ada, bagian ini sudah cukup. Jangan mencari atau membuatnya.
- Bila hasil lintasan skill bertentangan dengan bagian 1, bagian 1 menang.

## 10. Daftar periksa visual

- [ ] Semua nilai spasi kelipatan 4, hal yang sama berukuran sama
- [ ] Tidak ada hex di komponen, semuanya token
- [ ] Tidak ada gradasi selain bar nama, tidak ada gradasi teks atau blob
- [ ] Glow hanya di tiga besar dan pop-up Benar
- [ ] Tidak ada emoji, satu set ikon, satu ukuran, satu stroke
- [ ] Tidak ada tanda seru, tidak ada titik di akhir teks pendek, tanpa kapital kecuali DEATHMATCH
- [ ] Semua angka tabular dan satu format
- [ ] Radius bersarang menjumlah benar
- [ ] Status tidak hanya mengandalkan warna
- [ ] Tidak ada gerak berulang tanpa alasan, satu kurva easing, tidak ada animasi properti tata letak
- [ ] Display terbaca dari jarak jauh, HP terbaca di 360px, tidak ada teks HP di bawah 14px
- [ ] Tidak ada permintaan jaringan ke luar saat halaman dimuat (cek tab Network)
- [ ] Uji ganti nama: bila "Symphony Math" diganti produk lain, layar ini masih cocok? Bila ya, dorong arah desain lebih jauh
