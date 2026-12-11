# TASKS

Kerjakan satu tahap, uji, commit, baru lanjut. Setiap tahap punya prompt siap tempel. Tempel prompt apa adanya ke agen.

Bentuk umum semua prompt:

> Baca AGENTS.md, lalu baca bagian "Tahap N" di docs/TASKS.md. Kerjakan hanya tahap itu. Mulai dengan rencana pendek (file yang disentuh dan ID PRD yang tercakup), lalu kerjakan. Setelah selesai jalankan `npm test` dan `npm run leakcheck`, perbaiki yang gagal, lalu lapor dalam tiga bagian: Lolos, Belum, Keputusan yang saya ambil.

## Tahap 0. Persiapan repo

**Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 0. Siapkan repo.

- `git init`, `.gitignore` (`node_modules`, `dist`, `data/*` kecuali `.gitkeep`, `.env`).
- `package.json` dengan semua perintah di AGENTS.md (boleh masih kosong isinya), `.env.example`, `README.md` awal (cara menjalankan di laptop acara, sepanjang satu layar).
- Vite + React + Tailwind di `web/`, Express di `server/`. Pasang token dari DESIGN.md bagian 3 ke `web/src/styles/tokens.css` dan font lokal.
- Buat `docs/DECISIONS-LOG.md` dan `docs/IDEAS.md` kosong dengan judul.
- Baca semua berkas di `design/stitch/`, isi tabel pemetaan di DESIGN.md bagian 8, dan sebutkan layar PRD yang belum punya padanan.

**Selesai bila:** `npm run build` dan `npm start` menyala, halaman kosong tampil dengan token merah-hitam dan font lokal, tabel Stitch terisi.

## Tahap 1. Fondasi

**Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 1. Kerjakan fondasi.

- Skema database ARCHITECTURE bagian 5, migrasi otomatis saat start, WAL.
- Konfigurasi dan pencetakan IP LAN serta PIN acak (L-09, ASSUMPTIONS K2).
- Login PIN Superadmin dan Admin, sesi bertanda tangan, pembatasan 8 percobaan per alamat dengan kunci 60 detik, `requireRole`.
- `serializers.js` kerangka untuk empat role dengan daftar field eksplisit.
- `npm run seed`: 50 peserta dengan nama Indonesia yang masuk akal, 10 prodi UISI, 1 ronde Symphony Math, kunci acak.
- Kerangka `scripts/leakcheck.js` dan tes S1, S2, S6.

**Selesai bila:** login berfungsi per role, seed jalan, S1, S2, S6 lolos, leakcheck kosong tapi berjalan.

## Tahap 2. Inti kuis (L-01 sampai L-08, L-20, L-21)

**Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 2. Kerjakan inti kuis untuk peserta.

- Layar P1 sampai P4 dan P7 sebagai versi fungsional (gaya sederhana dengan token, belum poles). Teks dari COPY.md.
- Pilih nama dengan kode akses (N-05), kunci perangkat, keypad dengan minus dan koma, kirim jawaban dengan alur ARCHITECTURE bagian 6, jeda 2 detik, batas 200, idempotensi, riwayat sendiri, status otomatis lewat SSE dengan cadangan polling.
- `numbers.js` dan `ranking.js` lengkap dengan tes V1 sampai V11 dan R1 sampai R13.
- `scripts/simulate.js` versi pertama (60 klien).

**Selesai bila:** semua tes V dan R lolos, simulasi lolos, leakcheck bersih untuk peserta, kunci tidak ada di Network DevTools.

## Tahap 3. Panel admin (L-09 sampai L-19, N-16)

**Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 3. Kerjakan panel Admin dan Superadmin.

- Layar A1 sampai A6, S1, S2 fungsional. Kunci dan reset hanya di S1 dan S2 (K3 dan N-16 berlaku sepenuhnya: Admin tidak menerima jawaban dan status benar/salah sebelum Finalisasi).
- Daftar peserta (tempel banyak nama), kelola ronde, kontrol ronde (aktifkan, buka, tutup), jam mulai (L-18), syarat antar ronde, tabel peserta, riwayat kiriman, ekspor CSV (rekap dan riwayat, dengan BOM).
- Lepas nama, buat ulang kode akses, cetak daftar kode.
- Tes S3 sampai S5, S7, dan tes ekspor sesuai kriteria 8.

**Selesai bila:** Admin tidak bisa membuka S1 dan S2 lewat URL maupun API, leakcheck bersih untuk Admin sebelum dan sesudah Finalisasi, ekspor cocok format lama ditambah prodi.

## Tahap 4. Peringkat dan Display (N-02, N-04, N-06, PRD 7)

**Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 4. Kerjakan peringkat live dan Display.

- Layar D1 sampai D4 mengikuti DESIGN bagian 5 dan PRD 6.4, memakai komponen dari hasil Stitch D3 dan D4 sebagai acuan komposisi.
- Dua kolom, 10 baris per kolom, 20 per layar, pergantian halaman otomatis tiap 10 detik atau manual dari A5, animasi pergeseran FLIP.
- Kuota lolos, mode Top N dan Benar, Finalisasi hanya Superadmin, penahanan bila seri di batas (R10, R11), ubah manual dengan log, cap DEATHMATCH.
- Hitung mundur D2 dan timer jendela (N-07).
- SSE per kanal dengan debounce 100 ms.

**Selesai bila:** R10 sampai R13 lolos, Display di 1920 x 1080 menampilkan 20 peserta per layar, event sampai ke Display di bawah 2 detik pada simulasi.

## Tahap 5. Foto (N-01, N-11)

**Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 5. Kerjakan foto peserta.

- Unggah dan crop persegi (geser titik fokus), kompres ke 400 x 400 WEBP di bawah 100 KB, avatar inisial yang konsisten per peserta, bendera `tampilkan_foto`.
- Impor CSV (nama, prodi, NIM, nama berkas foto) dan unggah banyak foto sekaligus.
- Foto hanya muncul di Display dan Admin. HP peserta hanya memuat foto miliknya sendiri, atau tidak sama sekali.

**Selesai bila:** foto potret, lanskap, dan persegi tampil rapi di leaderboard, peserta tanpa foto memakai avatar inisial, ukuran berkas di bawah 100 KB.

## Tahap 6. Pop-up dan polesan visual (N-03, PRD 8)

Dua langkah, dalam dua sesi terpisah.

**6a. Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 6a. Terapkan desain dari Stitch.

- Untuk setiap layar di tabel DESIGN bagian 8, bangun ulang komponen mengikuti PNG Stitch dengan token, bukan menempel HTML.
- Pop-up P5 (Benar dan Salah, percikan merah), P6, dan layar yang tersisa.
- Bandingkan dengan PNG pada viewport yang sama. Catat selisih di DECISIONS-LOG.

**6b. Prompt:** Baca AGENTS.md, docs/DESIGN.md, dan .agent/skills/unslop/SKILL.md. Jalankan skill unslop pada layar peserta, Display, dan admin sesuai DESIGN.md bagian 9. Arah desain sudah ditentukan di DESIGN.md bagian 2, jadi jangan berhenti menunggu. Audit dulu, tampilkan daftar temuan singkat, lalu perbaiki lewat sembilan lintasan, lalu jalankan daftar periksa di DESIGN.md bagian 10. Lapor temuan dan perubahan per lintasan.

**Selesai bila:** daftar periksa DESIGN bagian 10 centang semua, tab Network bersih, 60 fps di Display pada laptop kelas rendah.

## Tahap 7. Ketahanan (N-08, N-09, N-10, N-12, PRD 13)

**Prompt:** Baca AGENTS.md dan docs/TASKS.md Tahap 7. Kerjakan ketahanan.

- Input manual Admin (hanya mengembalikan "Tercatat"), log audit untuk semua aksi, backup otomatis tiap 5 menit, ekspor penuh, mode Latihan dan Acara dengan dua database, peringatan mode yang menonjol.
- Skrip simulasi lengkap, tes T1 sampai T6.
- Tulis README final: menjalankan di laptop acara, menyambung ke router panitia, memulihkan dari backup, dan satu halaman SOP gangguan dari PRD bagian 13.

**Selesai bila:** T1 sampai T6 lolos, README bisa diikuti orang yang belum pernah melihat kodenya.

## Tahap 8. Uji penerimaan

**Prompt:** Baca AGENTS.md, docs/PRD.md bagian 14, dan docs/TESTING.md. Jalankan seluruh kriteria penerimaan satu per satu. Untuk setiap kriteria tulis lolos atau gagal beserta buktinya (keluaran tes, tangkapan layar, atau berkas). Perbaiki yang gagal dan ulangi sampai semuanya lolos.

**Selesai bila:** semua 14 kriteria lolos dan laporan disimpan di `docs/LAPORAN-PENERIMAAN.md`.

## Tahap 9. Pembekuan dan gladi (15 sampai 28 Januari)

Tanpa fitur baru. Hanya perbaikan bug.

- Bekukan kode (tag git). Bangun paket rilis berisi folder jadi dengan `node_modules` produksi dan `web/dist`, lalu uji di laptop cadangan tanpa internet.
- Latihan operator memakai README. Setiap gladi (29 dan 30 Januari) menjalankan minimal satu skenario gangguan dari SOP.
- Setelah acara: ekspor penuh, backup, catatan kendala (5 Februari), dan hapus foto sesuai keputusan BPI.

## Prompt bantu

**Perbaikan bug.** Baca AGENTS.md. Bug: {gejala, layar, langkah memunculkan}. Tulis dulu tes yang gagal, perbaiki akar masalahnya, pastikan tes lolos dan `npm run leakcheck` bersih. Jangan mengubah aturan peringkat.

**Tinjauan sebelum lanjut tahap.** Baca AGENTS.md dan PRD. Tinjau hasil Tahap {N} terhadap ID {daftar ID}. Cari: kebocoran kunci atau jawaban lewat role mana pun, aturan peringkat yang menyimpang dari PRD 7.1, permintaan jaringan keluar, nilai hex atau spasi di luar token, teks yang tidak ada di COPY.md. Laporkan temuan berurut dari yang paling berbahaya. Jangan mengubah kode.

**Konflik dokumen.** Bila dua dokumen bertentangan, ikuti urutan di AGENTS.md, kerjakan, dan tulis satu baris di docs/DECISIONS-LOG.md.
