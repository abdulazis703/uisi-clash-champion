# AGENTS.md

Proyek: Sistem Kuis Symphony Math, UCC 2027 (acara inti 31 Januari 2027).
Sistem kuis angka real-time. Peserta mengirim jawaban dari HP, peringkat tampil di proyektor. Berjalan di satu laptop panitia, tanpa internet.

## Baca dulu, berurutan, setiap sesi baru

1. `docs/PRD.md`: apa yang dibangun. Sumber kebenaran fungsi, aturan peringkat, dan keamanan.
2. `docs/ASSUMPTIONS.md`: keputusan sementara untuk pertanyaan terbuka PRD (bagian 16) dan koreksi internal PRD.
3. `docs/ARCHITECTURE.md`: bagaimana dibangun.
4. `docs/DESIGN.md`: bagaimana tampilannya, dan cara memakai hasil Stitch di `design/stitch/`.
5. `docs/COPY.md`: semua teks antarmuka.
6. `docs/TASKS.md`: tahap kerja. Kerjakan satu tahap saja per sesi.
7. `docs/TESTING.md`: cara membuktikan sebuah tahap selesai.

Skill `.agent/skills/unslop/SKILL.md` hanya dipakai pada tahap polesan visual. Aturan pemakaiannya ada di `docs/DESIGN.md` bagian 9.

## Bila dokumen bertabrakan

Urutan menang: koreksi di `ASSUMPTIONS.md` bagian B > `PRD.md` (fungsi, peringkat, keamanan) > `ASSUMPTIONS.md` bagian A > `ARCHITECTURE.md` > `DESIGN.md` > skill unslop > hasil Stitch.
Jangan memilih diam-diam. Catat setiap konflik yang kamu temui dan keputusanmu di `docs/DECISIONS-LOG.md` (satu baris: tanggal, konflik, keputusan, alasan).

## Aturan keras

1. **Kunci jawaban tidak pernah keluar dari server** kecuali ke sesi Superadmin. Bukan di respons API, bukan di event SSE, bukan di bundel frontend, bukan di log. Jawaban peserta dan selisih ikut dijaga (lihat ASSUMPTIONS K3).
2. **Tanpa internet saat acara.** Tidak ada CDN, Google Fonts, ikon dari internet, gambar remote, atau panggilan API eksternal. Semua aset dibundel lokal.
3. **Waktu hanya dari jam server.** Klien tidak pernah mengirim waktu.
4. **Aturan peringkat (PRD 7.1) tidak diubah** tanpa instruksi tertulis. Logikanya hidup di satu fungsi murni `server/lib/ranking.js` dengan unit test.
5. **Setiap role punya serializer sendiri** dengan daftar field eksplisit. Dilarang mengirim baris database mentah ke klien.
6. **Role ditegakkan di server**, bukan hanya disembunyikan di UI.
7. **Satu perintah menjalankan semuanya:** `npm start` setelah `npm run build`.
8. Semua teks antarmuka berbahasa Indonesia dan diambil dari `docs/COPY.md`. Teks baru ditambahkan ke sana lebih dulu.
9. Jangan menambah fitur di luar PRD. Ide tambahan ditulis di `docs/IDEAS.md`, tidak dikerjakan.
10. Jangan menyentuh isi `data/`. Folder itu tidak masuk git.
11. Tidak ada data contoh yang asal (`Lorem ipsum`, `Peserta 1`). Seed memakai nama Indonesia yang masuk akal dan 10 prodi UISI yang nyata.

## Konfigurasi (environment variable)

`SUPERADMIN_PIN`, `ADMIN_PIN`, `DISPLAY_CODE`, `DATA_DIR`, `PORT`, `SESSION_SECRET`.
Bila PIN atau secret kosong, buat acak dan cetak di terminal saat server menyala, beserta alamat jaringan lokal (IP LAN) untuk peserta, Display, dan Admin. Sediakan `.env.example`.

## Perintah yang harus ada di `package.json`

| Perintah | Fungsi |
|---|---|
| `npm start` | Jalankan server dan layani `web/dist` |
| `npm run dev` | Mode pengembangan |
| `npm run build` | Build frontend ke `web/dist` |
| `npm test` | Unit dan integrasi (pakai `node:test` bawaan) |
| `npm run seed` | Isi 50 peserta, 10 prodi, 1 ronde contoh |
| `npm run simulate` | 60 klien mengirim hampir bersamaan |
| `npm run leakcheck` | Pindai semua respons dan SSE untuk kunci |

## Cara kerja per sesi

1. Baca dokumen di atas. Buka bagian tahap yang aktif di `docs/TASKS.md`.
2. Tulis rencana pendek: file yang disentuh dan ID PRD yang tercakup. Lalu langsung kerjakan.
3. Bila ada hal yang ambigu, pakai default di `ASSUMPTIONS.md`, kerjakan, dan tandai di laporan. Jangan berhenti untuk bertanya kecuali menyangkut keamanan kunci atau aturan peringkat.
4. Selesai: jalankan `npm test` dan skrip tahap itu. Perbaiki yang gagal sebelum melapor.
5. Laporan akhir, tiga bagian: **Lolos** (ID dan buktinya), **Belum** (ID dan alasannya), **Keputusan yang saya ambil**.
6. Commit per tahap dengan pesan `tahap N: ringkasan`.

## Selesai berarti

Kriteria uji tahap itu di `docs/TESTING.md` lolos, `npm run leakcheck` bersih, dan layar yang disentuh sudah dicek di 360 x 800 (peserta), 1920 x 1080 (Display), atau 1440 x 900 (admin).
