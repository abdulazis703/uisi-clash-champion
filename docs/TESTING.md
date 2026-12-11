# TESTING

Cara membuktikan sebuah tahap selesai. Tes ditulis dengan `node:test` bawaan Node, tanpa dependensi tambahan. Kriteria penerimaan resmi ada di PRD bagian 14. Dokumen ini menerjemahkannya menjadi tes konkret.

## 1. Kasus peringkat (`server/lib/ranking.test.js`)

Kunci contoh: `42`. Waktu dalam detik sejak pengiriman dibuka.

| No | Skenario | Hasil yang diharapkan |
|---|---|---|
| R1 | A: 42 di 3,2. B: 41 di 1,0. C: 43 di 0,5 | A, C, B. B dan C sama-sama selisih 1, C lebih cepat |
| R2 | Dua peserta selisih sama dan waktu sama persis | Yang tercatat server lebih dulu (id percobaan lebih kecil) di atas |
| R3 | D tidak pernah mengirim | D di paling bawah, status belum mengirim |
| R4 | E kirim 40 di 1,0 lalu 41,5 di 5,0 | Percobaan terbaik 41,5 (selisih 0,5) dengan waktu 5,0 |
| R5 | E kirim 41 di 2,0 lalu 41 di 9,0 | Percobaan terbaik yang 2,0 |
| R6 | Kunci 3,5, jawaban `3,5` | Selisih 0, benar |
| R7 | Kunci -2, jawaban `-2` | Selisih 0, benar |
| R8 | Kunci 0,3, jawaban `0.30000000000000004` | Selisih 0 setelah pembulatan 6 desimal, benar |
| R9 | Kunci 42, jawaban `-42` | Selisih 84, tidak benar |
| R10 | Peringkat 20 dan 21 identik pada selisih dan waktu | `adaSeriDiBatas = true`, Finalisasi ditolak |
| R11 | Peringkat 20 dan 21 selisih sama, waktu beda | Tidak ada seri di batas, Finalisasi jalan |
| R12 | Tidak ada satu pun pengiriman | Semua belum mengirim, tidak error, tidak ada lolos |
| R13 | 50 peserta, kuota 20 | Peringkat 1 sampai 20 lolos, 21 sampai 50 Deathmatch (30 orang) |

## 2. Validasi angka dan aturan kirim (`numbers.test.js`, `answer.test.js`)

| No | Skenario | Hasil |
|---|---|---|
| V1 | `3,5` dan `3.5` | Keduanya nilai 3,5 |
| V2 | Kosong, `abc`, `1e5`, `1.2.3`, `--4`, `Infinity`, 21 karakter | Ditolak di klien dan server |
| V3 | Minus pada ronde `boleh_negatif = 0` | Ditolak |
| V4 | Koma pada ronde `boleh_desimal = 0` | Ditolak |
| V5 | Dua kiriman dalam 2 detik dari peserta yang sama | Yang kedua ditolak (429) dan tidak tercatat |
| V6 | Dua kiriman dengan `nonce` sama | Satu catatan, respons identik |
| V7 | Percobaan ke-201 | Ditolak |
| V8 | Kirim saat `pengiriman = 'tutup'` | Ditolak |
| V9 | Kirim ke ronde yang mensyaratkan lolos sebelumnya, tanpa lolos | Ditolak dengan teks P6 "tidak lolos" |
| V10 | Kirim setelah jawaban benar | Ditolak, tombol terkunci |
| V11 | Jam klien dibelokkan jauh | Tidak berpengaruh pada `ms_sejak_buka` |

## 3. Role dan keamanan (`roles.test.js`, `leakcheck.js`)

**Batas role**

| No | Skenario | Hasil |
|---|---|---|
| S1 | Admin memanggil `/api/superadmin/*` | 403 |
| S2 | Peserta memanggil `/api/admin/*` | 401 atau 403 |
| S3 | Display memanggil endpoint tulis apa pun | 403 |
| S4 | Admin mencoba mengganti kunci atau Finalisasi atau Kosongkan jawaban | 403 |
| S5 | Admin mengubah hasil setelah Finalisasi | Ditolak |
| S6 | PIN salah 8 kali dari satu alamat | Kunci 60 detik, percobaan ke-9 ditolak walau PIN benar |
| S7 | Dua perangkat memilih nama yang sama | Yang kedua ditolak sampai Admin menekan Lepas nama |

**Kebocoran kunci (`npm run leakcheck`)**

1. Seed kunci yang tidak biasa, misalnya `7391.2468`.
2. Isi beberapa jawaban, termasuk satu yang benar.
3. Untuk **setiap role** (peserta, display, admin, superadmin), panggil semua endpoint GET dan POST yang relevan dan baca beberapa event SSE.
4. Gabungkan tiap respons dan frame SSE menjadi teks. Gagal bila ditemukan `7391.2468`, `7391,2468`, `7391`, atau nama field `kunci` pada role selain Superadmin.
5. Sebelum Finalisasi, gagal pula bila respons Admin atau Display memuat field `jawaban`, `nilai`, `selisih`, atau `benar` milik peserta lain (ASSUMPTIONS K3).
6. Cari kunci di seluruh berkas `web/dist` dan di keluaran log server.
7. Ulangi setelah Finalisasi: kunci tetap tidak boleh muncul. Jawaban dan selisih sekarang boleh muncul di Display dan Admin.

Skrip keluar dengan kode non-nol bila ada temuan. Dijalankan pada setiap tahap.

## 4. Simulasi beban (`npm run simulate`)

`scripts/simulate.js`:

- Menyalakan server sementara dengan database sementara, seed 50 peserta.
- 60 klien (termasuk 10 percobaan ulang) mengirim jawaban hampir bersamaan, sebagian dengan `nonce` ganda.
- Memeriksa: tidak ada kiriman ganda, jumlah catatan sama dengan jumlah kiriman unik, peringkat sama dengan hasil `rank()` murni atas data yang sama, dan semua klien menerima pop-up dalam 1 detik.
- Memeriksa 2 klien Display menerima `leaderboard.updated` dalam 2 detik.
- Mencetak ringkasan: lolos atau gagal per pemeriksaan.

## 5. Ketahanan

| No | Skenario | Hasil |
|---|---|---|
| T1 | Matikan dan nyalakan server saat ronde berjalan | Data utuh, klien dan Display tersambung lagi, jam mulai tidak berubah |
| T2 | Putus jaringan klien 10 detik | P7 muncul, lalu pulih sendiri, polling mengambil alih bila SSE gagal |
| T3 | Backup otomatis | Berkas muncul di `data/backups/`, dapat dibuka dan berisi data terbaru |
| T4 | Ganti ke mode Latihan, kirim jawaban, kembali ke Acara | Data Acara tidak berubah |
| T5 | Pulihkan dari backup ke laptop lain | Server menyala dengan data yang sama |
| T6 | Jalankan di mesin tanpa internet | Tidak ada permintaan keluar, tidak ada font atau ikon yang gagal dimuat |

## 6. Uji tampilan (manual, dengan tangkapan layar)

| Layar | Viewport | Periksa |
|---|---|---|
| P1 sampai P7 | 360 x 800 | Tidak ada gulir horizontal, tombol keypad minimal 56px, teks minimal 14px |
| D1 sampai D5 | 1920 x 1080 | Dua kolom, 10 baris per kolom, 20 peserta per layar, terbaca dari jauh |
| A1 sampai A6, S1, S2 | 1440 x 900 dan 1280 x 800 | Padat tapi terbaca, fokus keyboard terlihat |

Periksa juga:

- Foto dengan rasio berbeda (potret, lanskap, persegi) tampil rapi. Tanpa foto tampil avatar inisial.
- Tiga besar bergaris tepi merah lebih terang. Cap DEATHMATCH hanya pada peringkat 21 ke bawah setelah Finalisasi.
- Tab Network tidak menunjukkan permintaan ke luar `localhost` atau alamat LAN.
- `prefers-reduced-motion` mematikan percikan dan pergeseran.
- Bandingkan dengan PNG di `design/stitch/` pada viewport yang sama.

## 7. Peta tes ke kriteria PRD bagian 14

| Kriteria PRD | Dicakup oleh |
|---|---|
| 1 L-01 sampai L-21 | Tes fungsi per tahap (TASKS) |
| 2 simulasi 60 klien | Bagian 4 |
| 3 kunci tidak bocor | Bagian 3 (`leakcheck`) |
| 4 dan 14 peringkat | R1 sampai R13 |
| 5 foto | Bagian 6 (dengan koreksi K1) |
| 6 restart | T1 |
| 7 keterbacaan | Bagian 6 |
| 8 ekspor | Tes ekspor Tahap 3 |
| 9 mode Latihan | T4 |
| 10 satu ronde penuh | Tryout bersama GM |
| 11 batas Admin | S1, S4, S5 |
| 12 dan 13 leaderboard dan cap | Bagian 6 dan R13 |
