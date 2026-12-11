# ASSUMPTIONS

Dokumen ini menutup pertanyaan terbuka PRD bagian 16 dengan default sementara, supaya agen coding tidak berhenti menunggu jawaban. Setiap default dibuat bisa diganti lewat tabel `settings`, tanpa mengubah kode inti. Saat jawaban resmi datang, ubah baris di sini dan nilai di pengaturan.

## A. Default untuk pertanyaan terbuka

| No PRD | Pertanyaan | Default sementara | Cara diganti |
|---|---|---|---|
| 1 | Satu soal atau banyak soal | Satu ronde = satu soal = satu video. Banyak soal berarti banyak ronde, tiap ronde punya leaderboard sendiri. Symphony Math default 1 ronde. Leaderboard gabungan (N-15) tidak dikerjakan | Tambah ronde |
| 2 | 20 lolos = 20 teratas, dan bila seri di batas | Ya, Top N. Bila peringkat N dan N+1 seri persis (selisih dan waktu sama), Finalisasi ditahan dan Superadmin memilih manual (PRD 7.2) | `kuota_lolos`, `mode_lolos` per ronde |
| 3 | Waktu tercepat sebagai pembeda | Dipakai, sesuai PRD 7.1 | `settings.tiebreak` (`fastest_time` default) |
| 4 | Batas waktu, tie-break, penalti | Tanpa batas waktu (`batas_detik` kosong). Tanpa penalti | `batas_detik` per ronde |
| 5 | Siapa memutar video, aba-aba ke Admin | Di luar sistem. Di layar A2, tombol **Buka pengiriman** besar dan satu tekan, tanpa dialog konfirmasi (kecepatan penting). **Tutup pengiriman** dan **Finalisasi hasil** memakai dialog konfirmasi | Tetap |
| 6 | Nama dan foto tampil ke seluruh ruangan | Nama selalu tampil. Foto tampil kecuali `tampilkan_foto = 0` pada peserta itu (avatar inisial sebagai gantinya) | Kolom `participants.tampilkan_foto` |
| 7 | Sumber foto dan persetujuan | Sebelum 4 Jan sistem berjalan dengan avatar inisial. Foto diunggah kemudian lewat N-11 | Tetap |
| 8 | Jaringan acara | Server mendengarkan `0.0.0.0`. Terminal mencetak alamat LAN. Layar A6 menampilkan alamat peserta sebagai teks dan QR yang dibuat lokal (opsional, P2) | `PORT` |
| 9 | Jawaban bulat atau desimal dan negatif | Semua diterima secara default (PRD L-02, L-20). Admin bisa menonaktifkan minus dan koma per ronde | `rounds.jenis_jawaban` |
| 10 | Pemegang akun | Satu PIN Superadmin dan satu PIN Admin dari environment. Akun Admin bernama (N-13) menyusul sebagai P1 | `.env` |
| 11 | Nama resmi | Selalu **Symphony Math** di seluruh antarmuka dan ekspor | Tetap |
| 12 | Arti "poin" | Selisih ke kunci (PRD 7.1). Tidak ada poin per soal | Tetap |
| 13 | Jawaban dan selisih tampil di Display setelah finalisasi | Ya | `settings.reveal_after_final` (`true`) |

Asumsi tambahan yang dipakai agen:

- Setelah peserta mengirim jawaban **benar** (selisih 0), tombol kirim ronde itu terkunci dan P4 menampilkan status benar. Kiriman tidak lagi menambah peringkat.
- Jawaban salah boleh dikirim ulang selama pengiriman terbuka (L-05). Yang dihitung adalah satu jawaban terbaik (PRD 7.1).
- Display tidak punya tombol. Pergantian layar D1 sampai D5 dikendalikan dari panel Admin (A5), dengan mode otomatis untuk pergantian halaman leaderboard.
- Satu perangkat peserta = satu nama. Kode akses diterbitkan satu kali dan bisa dibuat ulang oleh Admin.

## B. Koreksi internal PRD v0.3

Butir di bagian ini **menimpa PRD**. Setiap butir ditemukan sebagai pertentangan di dalam PRD itu sendiri.

| ID | Temuan | Keputusan |
|---|---|---|
| K1 | Bentuk foto: bagian 6.3 dan 6.4 menyebut persegi bersudut membulat, kriteria uji 5 menyebut lingkaran, token radius menyebut avatar penuh | Di leaderboard dan podium: **persegi bersudut membulat** (mengikuti 6.4 dan gambar referensi). Avatar bulat penuh hanya di HP peserta. Kriteria uji 5 dibaca: "tampil rapi sebagai persegi bersudut membulat" |
| K2 | Bagian 17.1 hanya menyebut `ADMIN_PIN`, padahal ada dua PIN | Tambah `SUPERADMIN_PIN`. Bila kosong, kedua PIN dibuat acak dan dicetak (L-09) |
| K3 | **Kebocoran kunci lewat Admin.** L-13 (hijau benar, merah salah) dan L-15 (kolom jawaban dan hasil) menunjukkan jawaban dan status benar kepada Admin. Jawaban dengan status benar sama dengan kunci terbuka, padahal bagian 4, 12, N-16, dan kriteria uji 3 dan 11 mengharuskan kunci hanya diketahui Superadmin | **Sebelum Finalisasi**, respons Admin tidak memuat jawaban dan tidak memuat status benar/salah. Admin melihat: sudah atau belum mengirim, jumlah percobaan, jam kirim, detik sejak dibuka, dan peringkat. Warna hijau/merah (L-13) dan kolom jawaban/hasil (L-15) untuk Admin berlaku setelah Finalisasi. Superadmin melihat penuh sejak awal. Input manual Admin (N-08) hanya mengembalikan "Tercatat". Setelah Finalisasi, ekspor CSV Admin boleh memuat semuanya |
| K4 | API Admin tertulis `ronde dan soal`, padahal sistem tidak menyimpan soal | Dibaca `ronde` |
| K5 | N-04 mode "Benar = lolos" tidak menyebut apa arti benar dalam skema selisih | Benar berarti selisih 0 setelah pembulatan 6 desimal |
| K6 | Cap Deathmatch disebut "miring", sedangkan standar visual menolak italic | Cap **diputar** sekitar -4 derajat, bukan huruf miring |
| K7 | Bagian 8.1 meminta glassmorphism, efek glow, dan gradasi | Dipersempit di `DESIGN.md` bagian 1 |

## C. Hal yang sengaja belum diputuskan

Aturan penalti, leaderboard gabungan antar soal, akun Admin bernama, dan babak lain (Deathmatch, Lintas Prodi). Jangan dikerjakan sebelum ada instruksi.
