# COPY

Semua teks antarmuka. Agen mengambil dari sini dan menambah baris baru di sini lebih dulu. Simpan di `web/src/copy.js` sebagai satu objek supaya mudah diganti.

## Aturan penulisan

- Bahasa Indonesia, kalimat pendek, kata kerja pada tombol.
- Sentence case. Huruf kapital hanya untuk cap DEATHMATCH.
- Tanpa tanda seru. Tanpa titik di akhir label, judul, tombol, dan keterangan pendek. Paragraf lebih dari satu kalimat boleh memakai titik.
- Tanpa emoji, tanpa kata hype ("super", "ajaib", "luar biasa").
- Pesan kesalahan menyebut apa yang terjadi dan apa yang bisa dilakukan, tanpa menyalahkan peserta.
- Nama babak selalu **Symphony Math**.

## Peserta

| ID | Elemen | Teks |
|---|---|---|
| P1 | Judul | Masuk ke Symphony Math |
| P1 | Cari nama | Cari namamu |
| P1 | Kode akses | Kode akses |
| P1 | Tombol | Masuk |
| P1 | Nama sudah dipakai | Nama ini sudah dipakai di perangkat lain. Hubungi panitia |
| P1 | Kode salah | Kode akses tidak cocok |
| P2 | Judul | Menunggu soal dibuka |
| P2 | Keterangan | Tetap di tempat sampai panitia memulai |
| P3 | Judul | Perhatikan layar depan |
| P3 | Keterangan | Hitung di kepala. Kolom jawaban terbuka setelah video selesai |
| P4 | Label tampilan | Jawabanmu |
| P4 | Tombol kirim | Kirim jawaban |
| P4 | Tombol hapus | Hapus |
| P4 | Judul riwayat | Percobaanmu |
| P4 | Kolom riwayat | Percobaan, Jawaban, Hasil, Jam |
| P4 | Hitung mundur | Sisa waktu |
| P4 | Kosong | Isi jawabanmu dulu |
| P4 | Format salah | Jawaban harus berupa angka |
| P4 | Terlalu cepat | Tunggu sebentar sebelum mengirim lagi |
| P4 | Batas percobaan | Batas percobaan untuk ronde ini sudah habis |
| P4 | Pengiriman ditutup | Pengiriman sudah ditutup |
| P4 | Setelah benar | Jawabanmu benar dan sudah tercatat |
| P5 | Benar | Benar |
| P5 | Info benar | Peringkat sementara {n}, waktu {detik} detik |
| P5 | Salah | Salah |
| P5 | Info salah | Coba lagi |
| P5 | Sisa waktu | Sisa waktu {detik} detik |
| P5 | Tutup | Lanjut |
| P6 | Lolos | Kamu lolos ke babak berikutnya |
| P6 | Deathmatch | Kamu masuk Deathmatch |
| P6 | Menunggu | Tunggu pengumuman babak berikutnya |
| P6 | Tidak lolos (L-07) | Kamu tidak lolos ke babak ini |
| P7 | Judul | Koneksi terputus |
| P7 | Keterangan | Mencoba tersambung lagi. Jawabanmu yang sudah terkirim tetap aman |

## Display

| ID | Elemen | Teks |
|---|---|---|
| D1 | Judul | Symphony Math |
| D1 | Keterangan | UCC 2027 |
| D2 | Label | Sisa waktu |
| D2 | Pengirim | {n} dari {total} peserta sudah mengirim |
| D3 | Judul | Leaderboard Symphony Math |
| D3 | Sub-judul | {nama ronde} |
| D3 | Indikator | Live |
| D3 | Strip | – |
| D3 | Kolom | Jawaban, Selisih, Waktu |
| D3 | Catatan kaki | Jika selisih sama, peringkat ditentukan dari waktu tercepat |
| D4 | Judul | Hasil Symphony Math |
| D4 | Cap | DEATHMATCH |
| D5 | Judul | Tiga terbaik |

## Admin dan Superadmin

| ID | Elemen | Teks |
|---|---|---|
| A1 | Judul | Masuk panitia |
| A1 | Label | PIN |
| A1 | PIN salah | PIN tidak cocok |
| A1 | Terkunci | Terlalu banyak percobaan. Coba lagi dalam {detik} detik |
| A2 | Tombol | Jadikan ronde aktif / Buka pengiriman / Tutup pengiriman |
| A2 | Konfirmasi tutup | Tutup pengiriman untuk semua peserta? |
| A2 | Status | Pengiriman terbuka / Pengiriman tertutup |
| A2 | Jumlah | {n} dari {total} sudah mengirim |
| A3 | Tombol | Tambah peserta / Impor CSV / Unggah foto / Cetak kode akses / Lepas nama / Buat ulang kode |
| A3 | Tempel nama | Tempel nama, satu per baris |
| A4 | Label | Nama ronde / Kuota lolos / Jenis jawaban / Hanya yang lolos babak sebelumnya |
| A4 | Kunci tersamar | Hanya Superadmin yang bisa melihat kunci |
| A5 | Tombol | Input manual / Ganti layar Display |
| A5 | Konfirmasi | Jawaban dicatat sebagai input manual |
| A5 | Hasil input manual | Tercatat |
| A6 | Tombol | Unduh rekap CSV / Unduh riwayat CSV / Ekspor penuh |
| A6 | Mode | Mode Latihan / Mode Acara |
| A6 | Peringatan mode | Kamu sedang di mode Latihan. Data acara tidak berubah |
| S1 | Judul | Kunci jawaban |
| S1 | Label | Kunci untuk {nama ronde} |
| S1 | Tombol | Simpan kunci |
| S1 | Peringatan | Mengganti kunci mengosongkan jawaban ronde ini |
| S2 | Tombol | Finalisasi hasil / Kosongkan jawaban ronde ini / Ubah status lolos |
| S2 | Konfirmasi finalisasi | Finalisasi mengunci daftar lolos dan membuka jawaban di layar. Lanjutkan? |
| S2 | Seri di batas | Peringkat {n} dan {n+1} seri persis. Tentukan secara manual sebelum finalisasi |
| S2 | Hasil | Finalisasi selesai |

## Kesalahan umum

| Situasi | Teks |
|---|---|
| Server tidak terjangkau | Tidak bisa menghubungi server. Periksa jaringan |
| Tidak punya akses | Halaman ini hanya untuk Superadmin |
| Gagal unggah foto | Foto tidak bisa diproses. Pakai JPG, PNG, atau WEBP di bawah 5 MB |
| Backup gagal | Backup terakhir gagal. Ekspor manual sekarang |
