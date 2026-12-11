# PRD: Sistem Kompetisi UCC 2027

| | |
|---|---|
| Acara | UCC 2027 (UISI Clash of Champions), acara inti 31 Januari 2027 |
| Penyusun | Tim IT & Multimedia |
| Versi | 1.2 (draf), 5 Desember 2026 |
| Sumber | Juknis UCC Game Master (docx), Pedoman Jobdesk Rapat Komunal 1, arahan rapat, konfirmasi panitia 5 Desember 2026, sistem kuis angka yang sudah ada |
| Menggantikan | PRD Symphonic Math v0.3 (hanya satu babak) |
| Status | Banyak aturan belum diputuskan. Keputusan sementara ditandai **AS-xx** (bagian 19) dan menunggu konfirmasi GM, CP, dan BPI |
| Cara membangun | Vibecoding dari nol di Antigravity |

---

## 1. Ringkasan

Juknis Game Master menjelaskan enam tahap lomba: Babak 1, Death Match, Babak 2, Babak 3, Babak Final (Top 9, Top 6, Top 3), lalu awarding. Tiap tahap punya bentuk jawaban berbeda (angka, kata, pilihan ganda, penilaian juri, bel) dan satuan peserta berbeda (individu atau tim).

Karena itu sistem dirancang **modular**: satu mesin dasar dengan beberapa tipe babak. Fase 1 (wajib siap untuk tryout 27 Des) mencakup Babak 1 dan Death Match. Babak berikutnya dibangun di atas mesin yang sama pada fase 2 dan 3.

**Konfirmasi panitia (5 Des 2026):** Symphonic Math sesuai rencana (jawaban di HP, pop up, leaderboard, kunci diisi Superadmin, soal diputar manual lewat video). Death Match memakai sistem yang sama. Babak 2 memakai sistem yang sama, bedanya dikerjakan berkelompok. **Debat Babak 3 tidak memakai sistem.** Untuk Final, jawabannya menyebut "babak final yang ke-(2)" memakai sistem yang sama dengan Babak 1. PRD ini menafsirkannya sebagai tahap kedua Final (Top 6), sedangkan Top 9 dan Top 3 dianggap belum memakai sistem sampai dikonfirmasi (AS-12, AS-13).

Semua fungsi sistem kuis angka yang sudah ada (bagian 8.1) wajib ikut masuk. Yang baru: foto di leaderboard, halaman Display untuk proyektor, pop up hasil, seleksi per prodi, role Superadmin pemegang kunci, pengacak tim, babak berkelompok, seleksi manual, dan tema merah dan hitam bernuansa Clash of Champions.

## 2. Konteks acara

### 2.1 Alur lomba menurut juknis

| Tahap | Peserta masuk | Isi lomba | Jenis jawaban | Hasil |
|---|---|---|---|---|
| Babak 1 | 50 individu (10 prodi x 5) | Hitung angka berurutan yang tampil satu per satu dengan jeda 3 sampai 5 detik. Hitungan tidak mendahulukan kali dan bagi | Angka | 20 lolos (2 per prodi), 30 ke Death Match |
| Death Match | 30 individu yang gagal di Babak 1 | 8 sampai 10 susunan balok dalam satu layar, tiap susunan bertanda tambah, kurang, kali, atau bagi. Hitung tiap susunan dan hasil akhirnya | Angka (bisa pecahan) | 10 lolos |
| Pembentukan tim | 30 individu (20 + 10) | 10 tim, 3 orang per tim, dari prodi berbeda | Tidak ada | 10 tim |
| Babak 2 | 10 tim | 3 posko di CM 101, 102, 103: Not Musik, Laser, Pelangi. Sebelum masuk pos ada case detektif. Tim bebas masuk bersama atau terbagi | Angka (Not Musik, Laser) dan kata (Pelangi), dijawab tim lewat HP | 6 tim (18 orang), kriteria belum ada |
| Babak 3 | 6 tim | Debat inovasi: tiap tim mengambil kertas case desa, paparan 3 menit, ditanggapi tim lain dan juri | **Tidak memakai sistem** (konfirmasi panitia) | 9 orang diambil, dicatat manual di sistem |
| Final, Top 9 | 9 individu | Soal konsultan kewirausahaan, pilihan ganda | Pilihan ganda A sampai E (belum ada keputusan memakai sistem) | 6 |
| Final, Top 6 | 6 individu | Soal penalaran umum dari sepuluh prodi, pilihan ganda | Pilihan ganda A sampai E, **memakai sistem** (tafsiran "final yang ke-2") | 3 |
| Final, Top 3 | 3 individu | Informasi provinsi untuk diingat, lalu soal campuran (lagu daerah, makanan khas, operasi hitung antarprovinsi) | Kata dan angka (belum ada keputusan memakai sistem) | Juara 1, 2, 3 |
| Awarding | | | | |

### 2.2 Aturan main Babak 1 (arahan rapat)

1. Peserta berdiri menghadap depan.
2. Panitia memutar video soal secara manual di luar sistem.
3. Peserta menghitung di kepala.
4. Setelah video selesai, peserta duduk dan mengambil HP.
5. Peserta mengetik jawaban di HP.
6. Muncul pop up jawaban benar atau salah.
7. Hasil masuk leaderboard di layar.

### 2.3 Konsistensi nama

| Babak | Juknis | PPT rapat | Arahan rapat | Nama resmi di sistem |
|---|---|---|---|---|
| 1 | Harmonic math | Harmony Math | Symphony Math | **Symphonic Math** (final) |
| Tambahan | Babak Death Match | Deathmatch kubus 3D | | Belum diputuskan |
| 2 | Babak 2 | Lintas Prodi | | Belum diputuskan |
| 3 | Babak 3 (debat inovasi) | Debat / semifinal | | Belum diputuskan |
| Akhir | Babak Final (Top 9, 6, 3) | Tahap 9, 6, dan 3 besar | | Belum diputuskan |

Nama resmi Babak 1 sudah ditetapkan: **Symphonic Math** (AS-01). Juknis (Harmonic math) dan PPT rapat (Harmony Math) masih memakai nama lama dan perlu diperbarui oleh GM dan CP. Nama babak lain belum diputuskan, jadi **nama babak tidak boleh ditulis permanen di kode**: semua nama disimpan sebagai pengaturan yang bisa diganti Superadmin. Dokumen ini memakai "Babak 1 (Symphonic Math)" dan nama juknis untuk babak lain.

### 2.4 Deadline tim IT & Multimedia yang terkait

| Tanggal | Pekerjaan |
|---|---|
| 25 Nov | Kebutuhan digital tiap babak bersama GM dan CP (sudah lewat) |
| 5 Des | Platform input jawaban dipilih dan disetujui BPI |
| 15 Des | SOP gangguan teknis |
| 20 Des | Alur sistem, tampilan, Room 1 sampai 3, rekap nilai, perangkat |
| 27 Des, 2 Jan, 9 Jan | Tryout soal #1, #2, #3 bersama GM |
| 31 Des | Uji coba menyeluruh dan catatan bug |
| 5 Feb | Ekspor data, backup file, catatan kendala |

Pedoman mencatat jadwal khusus IM dapat berubah sesuai kebutuhan.

## 3. Tujuan dan non-tujuan

**Tujuan**
- Peserta bisa mengirim jawaban dari HP tanpa instal aplikasi.
- Hasil, peringkat, dan kelolosan antar babak terhitung otomatis, adil (jam server), dan bisa ditelusuri.
- Panitia punya kontrol penuh dan selalu ada jalur manual bila sistem atau jaringan bermasalah.
- Satu mesin dipakai ulang untuk semua babak, sehingga perubahan aturan cukup lewat pengaturan.
- Tampilan konsisten dengan identitas UCC 2027 (merah dan hitam) dan terasa seperti arena kuis.

**Non-tujuan**
- Sistem tidak membuat, menyimpan, atau menayangkan soal (video, gambar balok, not musik, slide, case desa). Semuanya disiapkan dan ditayangkan di luar sistem (AS-14). Sistem hanya menerima kunci dan jawaban.
- Bukan sistem pendaftaran peserta UCC dan bukan sistem sertifikat (urusan Sekretaris), tetapi sistem menyediakan data ekspor untuk keduanya.
- Tidak mengatur case detektif sebelum pos dan undian kertas case debat.
- Debat Babak 3 tidak memakai sistem (tidak ada form juri, rubrik, atau timer). Sistem hanya mencatat peserta yang lolos ke Final.
- Tidak ada aplikasi native, semuanya web.

## 4. Prinsip rancangan

1. **Satu mesin, banyak tipe babak.** Tiap babak adalah data (nama, tipe, siapa yang boleh ikut, aturan seleksi), bukan kode terpisah.
2. **Aturan sebagai pengaturan.** Kuota, jumlah soal, skor, tie-break, dan nama bisa diubah Superadmin tanpa mengubah kode.
3. **Selalu ada jalur manual.** Setiap babak punya input manual oleh Admin dan ekspor ke spreadsheet.
4. **Kunci hanya milik Superadmin.**
5. **Bertahap.** Babak 1 dan Death Match lebih dulu, karena tryout #1 jatuh pada 27 Des.

## 5. Role dan hak akses

| Role | Perangkat | Fungsi | Akses |
|---|---|---|---|
| **Superadmin** | Laptop pemegang kunci | Satu-satunya yang boleh mengisi, melihat, dan mengubah kunci. Juga mengatur babak, aturan seleksi, akun, finalisasi hasil, seleksi manual, ubah status lolos, dan reset ronde | PIN Superadmin |
| **Admin** | Laptop atau HP panitia | Operasional: peserta, foto, kontrol ronde, input manual, ekspor. Dapat dibatasi ke satu ruang atau pos (pengawas pos). **Tidak bisa melihat kunci** dan tidak bisa mengubah hasil final | PIN Admin (per akun) |
| **Peserta** | HP masing-masing | Memilih nama, mengirim jawaban (untuk Babak 2 atas nama tim), melihat hasil dan riwayat | Pilih nama + kode akses |
| **Display** | Laptop ke proyektor | Hanya menampilkan layar publik (timer, leaderboard, hasil). Tanpa tombol kontrol dan tanpa kunci | Tautan khusus + kode tampilan |

Debat Babak 3 tidak memakai sistem, jadi tidak ada role Juri.

## 6. Konsep inti

### 6.1 Istilah

- **Babak:** satu tahap lomba (Babak 1, Death Match, dan seterusnya). Punya tipe, urutan, dan aturan seleksi.
- **Ronde:** satu soal atau satu putaran di dalam babak. Satu babak bisa punya satu sampai banyak ronde. Di Babak 2, tiap pos adalah satu ronde.
- **Unit:** yang dinilai, yaitu individu atau tim.
- **Tipe babak:** menentukan bentuk jawaban dan cara menilai.

| Tipe | Dipakai oleh | Jawaban | Penilai |
|---|---|---|---|
| `angka_cepat` | Babak 1, Death Match, Babak 2 | Angka atau kata, diketik peserta (di Babak 2 atas nama tim) | Otomatis terhadap kunci |
| `pilihan_ganda` | Final tahap 2 (Top 6), Top 9 dan Top 3 bila diputuskan | Huruf A sampai E | Otomatis |
| `manual` | Babak 3 (debat), dan tahap Final yang belum memakai sistem | Tidak ada jawaban di sistem. Hasil dicatat Superadmin lewat seleksi manual | Panitia |
| `papan_skor` (opsional) | Top 3 bila diputuskan memakai sistem | Dijawab lisan | Operator (Admin) dan GM |

Semua tipe memakai alur pengiriman, pop up, riwayat, leaderboard, dan finalisasi yang sama.

### 6.2 Alur seleksi antar babak

Setiap peserta memiliki status per babak: belum ikut, aktif, lolos, atau gugur. Status berubah otomatis saat Superadmin menekan **Finalisasi hasil**, atau diatur lewat **seleksi manual** untuk babak tanpa sistem.

| Dari | Aturan seleksi | Ke |
|---|---|---|
| Babak 1 (50 individu) | 2 terbaik per prodi lolos (20). Sisanya (30) ke Death Match | Death Match dan jalur lolos |
| Death Match (30 individu) | Eliminasi bertahap, tersisa 10 terbaik | Jalur lolos |
| Jalur lolos (20 + 10 = 30) | Pengacak tim | 10 tim |
| Babak 2 (10 tim) | 6 tim terbaik (AS-10) | Babak 3 |
| Babak 3 (6 tim, 18 orang) | Seleksi manual Superadmin: 9 orang (AS-11) | Top 9 |
| Top 9 | 6 terbaik, lewat sistem atau seleksi manual (AS-12) | Top 6 |
| Top 6 | 3 terbaik, lewat sistem | Top 3 |
| Top 3 | Total poin atau penetapan manual (AS-13) | Juara 1, 2, 3 |

Aturan di kolom tengah disimpan sebagai pengaturan tiap babak, bukan kode tetap.

## 7. Spesifikasi per babak

### 7.1 Babak 1 (Symphonic Math), tipe `angka_cepat`, Fase 1

Konfirmasi panitia: sesuai rencana.

**Alur:** bagian 2.2. Admin membuka pengiriman setelah video selesai. Peserta mengirim jawaban, melihat pop up, lalu leaderboard tampil di Display.

**Peserta:** 50 individu, semuanya ikut.

**Jawaban dan kunci:** angka. Boleh negatif dan desimal (koma atau titik) sesuai pengaturan. Kunci diisi Superadmin per ronde, tanpa kolom soal.

**Jumlah ronde:** sistem mendukung satu sampai banyak soal (AS-04). Juknis hanya memberi satu contoh soal, sedangkan arahan rapat menyebut durasi 30 sampai 60 menit.

**Peringkat:** aturan bagian 10.1.

**Seleksi:** 2 terbaik per prodi lolos (AS-02, AS-03). Total 20 lolos, 30 ke Death Match.

**Display:** D3 leaderboard live, D4 leaderboard final, D5 papan per prodi.

**Hal di luar sistem:** aturan hitung berurutan (termasuk perlakuan akar dan pangkat) dan video soal adalah tanggung jawab GM. Sistem tidak menghitung soal.

### 7.2 Death Match, tipe `angka_cepat`, Fase 1

Konfirmasi panitia: dijawab lewat **sistem yang sama dengan Babak 1** (input di HP, eliminasi per ronde, leaderboard).

- **Peserta:** hanya 30 orang yang gagal di Babak 1. Daftar terisi otomatis dari hasil finalisasi Babak 1. Peserta lain tidak bisa mengirim jawaban.
- **Soal:** gambar susunan balok ditayangkan di luar sistem. Jawaban boleh pecahan.
- **Eliminasi bertahap:** Superadmin mengatur jumlah ronde dan jumlah peserta yang gugur per ronde sampai tersisa 10 (AS-07). Setelah tiap ronde difinalisasi, peserta peringkat terbawah ditandai gugur dan hanya yang lolos bisa ikut ronde berikutnya.
- **Kuota:** 10 terbaik dari 30, tanpa kuota per prodi (AS-07).
- **Display:** leaderboard yang menyusut tiap ronde, dengan cap **GUGUR** pada yang tereliminasi.

### 7.3 Pembentukan tim, Fase 2

Sistem menyediakan **pengacak tim** (AS-08):

1. Masukan: 30 peserta yang lolos (20 dari Babak 1 dan 10 dari Death Match).
2. Syarat: 10 tim, 3 orang per tim, tiap tim berisi 3 prodi berbeda.
3. Algoritma: peserta diurutkan per prodi (urutan prodi dan urutan dalam prodi diacak), lalu dibagikan satu per satu ke tim 1 sampai 10 secara berputar. Selama satu prodi memiliki maksimal 10 anggota (sudah terjamin karena tiap prodi hanya mengirim 5), setiap tim otomatis berisi prodi berbeda.
4. Admin melihat pratinjau, boleh menukar dua peserta secara manual (sistem memperingatkan bila syarat prodi terlanggar), lalu mengunci hasil.
5. Layar D6 menampilkan pengungkapan tim satu per satu di proyektor. HP peserta menampilkan "Tim kamu: Tim 4" beserta anggotanya.
6. Seluruh pengacakan dan penukaran tercatat di log audit.

### 7.4 Babak 2 (berkelompok), tipe `angka_cepat` dengan unit tim, Fase 2

Konfirmasi panitia: **sistem sama seperti Babak 1, bedanya dikerjakan berkelompok.**

- **Entitas:** 10 tim (hasil bagian 7.3) dan 3 pos. Tiap pos adalah satu ronde (atau lebih bila satu pos punya beberapa soal). Nama pos dan ruangnya (CM 101, 102, 103) disimpan sebagai pengaturan, karena juknis belum menyebut pos mana di ruang mana.
- **Pos:** Not Musik (angka dijumlahkan), Laser (angka dijumlahkan), Pelangi (tebak kata).
- **Ronde berjalan paralel:** tim bebas memilih urutan pos, jadi ronde ketiga pos terbuka bersamaan selama Babak 2 (AS-17).
- **Siapa mengirim jawaban:** anggota tim mana pun masuk dengan kode akses pribadinya dan mengirim atas nama tim. Yang dihitung adalah jawaban terbaik tim per pos. Riwayat dan pop up tampil ke seluruh anggota tim (AS-16).
- **Waktu:** dihitung dari saat pengawas pos menekan **Tim masuk** untuk tim itu sampai jawaban terkirim. Bila tombol tidak ditekan, waktu dihitung dari pengiriman pos dibuka.
- **Pengawas pos (layar A8):** akun Admin yang dibatasi ke satu pos. Tugasnya menekan Tim masuk dan mengoreksi jawaban kata bila perlu. Pengawas tidak mengetik jawaban tim.
- **Jawaban kata (Pelangi):** kunci boleh berisi beberapa variasi yang diterima. Pencocokan mengabaikan huruf besar dan kecil, spasi berlebih, dan tanda baca. Bila ragu, pengawas menandai benar atau salah secara manual.
- **Skor dan peringkat:** aturan 10.1 untuk banyak ronde dengan unit tim, ditambah catatan jawaban kata di 10.5.
- **Seleksi:** 6 tim teratas lolos ke Babak 3 (AS-10).
- **Display (D7):** papan 10 tim dengan kolom Pos 1, 2, 3 (tanda benar dan waktu) serta total. Tim yang tidak lolos diberi cap **GUGUR**.
- **Belum didukung:** "kode gabungan" yang disebut di PPT CP, sampai ada penjelasan.

### 7.5 Babak 3 (debat inovasi), manual, Fase 2

Konfirmasi panitia: **tidak memakai sistem.** Debat, penilaian juri, dan timer berjalan secara manual.

Sistem hanya dipakai untuk mencatat hasil:
- Superadmin menjalankan **seleksi manual**: memilih peserta yang lolos ke Final (9 orang), baik langsung per peserta maupun memilih tim lalu seluruh anggotanya (AS-11).
- Setiap seleksi manual tercatat di log audit.
- Display boleh menampilkan layar pembuka atau pengumuman peserta yang lolos.

Tidak ada form juri, rubrik, atau timer di sistem.

### 7.6 Final, Fase 3

Panitia menyebut "babak final yang ke-(2)" memakai sistem yang sama dengan Babak 1. PRD menafsirkannya sebagai **tahap kedua Final, yaitu Top 6** (AS-12).

- **Top 6 (memakai sistem):** soal ditayangkan di luar sistem. Peserta menjawab dengan tombol **A sampai E** di HP (layar P8). Kunci berupa huruf, diisi Superadmin. Penilaian otomatis, pop up, dan leaderboard seperti Babak 1. Skor: aturan 10.4. Seleksi: 3 terbaik lanjut ke Top 3.
- **Top 9:** belum ada keputusan memakai sistem. Mesin yang sama (pilihan ganda A sampai E) siap dipakai bila diputuskan. Selama belum, hasilnya dicatat lewat seleksi manual: 6 peserta lolos ke Top 6.
- **Top 3:** belum ada keputusan memakai sistem. Selama belum, juara 1, 2, 3 ditetapkan manual oleh Superadmin. Bila diputuskan memakai sistem, tersedia opsi papan skor operator (tipe `papan_skor`): operator mencatat penjawab pertama dan benar atau salah, poin bertambah otomatis (default +1 benar, 0 salah, penalti opsional). Bel digital di HP tidak masuk cakupan karena keadilan latensi sulit dijamin.
- **Display:** D9 papan skor dan D10 podium juara.
- Jalur cadangan untuk pilihan ganda: bila peserta memakai kartu A sampai E, pengawas menginput rekap jawaban per peserta lewat layar Admin.

### 7.7 Awarding dan ekspor

- Display D10 menampilkan podium. Urutan awarding diatur CP.
- Ekspor hasil per babak (CSV): untuk Sekretaris (nama, gelar, prodi, juara) dan untuk EP (pemenang, live report).

## 8. Kebutuhan fungsional

Prioritas: **P0** wajib, **P1** sangat disarankan, **P2** bila waktu cukup. Kolom Fase mengacu ke bagian 18.

### 8.1 Fungsi sistem lama yang wajib dibawa

Semua baris di bawah ini harus ada dan lolos uji penerimaan.

| ID | Fungsi | Perilaku yang harus dipertahankan | P | Fase |
|---|---|---|---|---|
| L-01 | Pilih nama | Peserta memilih nama dari daftar. Satu nama terkunci ke satu perangkat. Admin bisa menekan **Lepas nama** | P0 | 1 |
| L-02 | Input angka | Keypad di layar: 0 sampai 9, minus, koma. Admin bisa mematikan minus dan koma per ronde | P0 | 1 |
| L-03 | Ronde aktif | Peserta hanya melihat ronde yang aktif. **Perubahan dari sistem lama:** teks soal tidak ditampilkan karena soal ditayangkan di luar sistem | P0 | 1 |
| L-04 | Jawaban benar | Peserta mendapat status benar dan melihat hasilnya (kini berupa pop up, N-03) | P0 | 1 |
| L-05 | Jawaban salah | Tercatat, peserta boleh mengirim lagi selama pengiriman terbuka | P0 | 1 |
| L-06 | Riwayat sendiri | Daftar percobaan: nomor, jawaban, Benar atau Salah, jam kirim. Selisih tidak ditampilkan ke peserta | P0 | 1 |
| L-07 | Tidak berhak ikut | Peserta yang tidak memenuhi syarat ronde melihat pesan "Kamu tidak ikut babak ini" dan tombol kirim terkunci | P0 | 1 |
| L-08 | Status otomatis | Halaman peserta berubah sendiri saat ronde berganti atau pengiriman dibuka atau ditutup (sistem lama polling 2,5 detik, sistem baru realtime, N-06) | P0 | 1 |
| L-09 | Login PIN | Ada PIN Superadmin dan PIN Admin lewat environment variable. Bila tidak diatur, PIN acak dicetak di terminal. Salah 8 kali dari satu alamat dikunci 1 menit | P0 | 1 |
| L-10 | Daftar peserta | Tempel banyak nama sekaligus (satu per baris). Maksimal 500 peserta | P0 | 1 |
| L-11 | Kelola ronde | Admin: tambah dan hapus ronde (maks 30 per babak), isi nama. **Kunci hanya diisi dan diubah Superadmin.** Nomor urut menyesuaikan saat ronde dihapus | P0 | 1 |
| L-12 | Kontrol ronde | **Jadikan ronde aktif** (pengiriman ronde sebelumnya otomatis ditutup), **Buka pengiriman**, **Tutup pengiriman** | P0 | 1 |
| L-13 | Tabel peserta | Status per ronde: benar hijau, salah merah, selalu disertai ikon atau teks | P0 | 1 |
| L-14 | Papan peringkat | Aturan bagian 10.1, tampilan bagian 9 | P0 | 1 |
| L-15 | Riwayat kiriman | Semua kiriman per ronde, terbaru di atas: jam kirim, detik sejak dibuka, jawaban, hasil. Selisih hanya terlihat Superadmin sampai hasil difinalisasi karena selisih bersama jawaban bisa membuka kunci | P0 | 1 |
| L-16 | Syarat peserta babak | Sistem lama hanya punya "hanya yang lolos babak sebelumnya". **Diperluas:** tiap babak punya syarat asal peserta: semua, yang lolos babak sebelumnya, atau yang **gagal** babak sebelumnya (dibutuhkan Death Match) | P0 | 1 |
| L-17 | Reset | **Kosongkan jawaban ronde ini** (hanya Superadmin). Mengganti kunci dianggap soal baru, hanya ronde itu yang dikosongkan | P0 | 1 |
| L-18 | Jam mulai | Dicatat saat Buka pengiriman. Bila belum ada jawaban, dihitung ulang tiap dibuka. Bila sudah ada jawaban, tidak berubah saat ditutup lalu dibuka. Direset oleh Kosongkan jawaban dan ganti kunci | P0 | 1 |
| L-19 | Ekspor | **CSV rekap** (per peserta, dengan kolom peringkat tiap ronde) dan **CSV riwayat** (babak, nama, jam kirim, detik sejak dibuka, jawaban, selisih, hasil). Ditambah kolom prodi | P0 | 1 |
| L-20 | Validasi dan batas | Jeda 2 detik antar kiriman, maksimal 200 percobaan per peserta per ronde. Jawaban bulat, desimal (`3,5` atau `3.5`), negatif. Perbandingan dibulatkan sampai 6 desimal | P0 | 1 |
| L-21 | Keamanan inti | Kunci diperiksa di server, tidak pernah dikirim ke browser. Waktu memakai jam server. Data tersimpan permanen, lokasinya dapat dikonfigurasi | P0 | 1 |

### 8.2 Fitur baru

| ID | Fitur | Deskripsi | P | Fase |
|---|---|---|---|---|
| N-01 | Foto peserta | Bagian 9.3 | P0 | 1 |
| N-02 | Halaman Display | Halaman proyektor `/display`, hanya baca. Mode: pembuka, hitung mundur, leaderboard live, leaderboard final, papan per prodi, undian tim, papan tim, skor final, podium | P0 | 1 |
| N-03 | Pop up hasil | Setelah kirim, muncul pop up Benar (peringkat sementara dan waktu) atau Salah ("Coba lagi"). Tidak menampilkan selisih | P0 | 1 |
| N-04 | Seleksi dan finalisasi | Aturan seleksi per babak (per prodi, top N, eliminasi bertahap, top tim). Tombol **Finalisasi hasil** (Superadmin) menetapkan status lolos dan gugur. Superadmin boleh mengubah manual dengan catatan di log | P0 | 1 |
| N-05 | Kode akses peserta | Tiap peserta punya kode unik. Memilih nama saja tidak cukup. Admin bisa mencetak daftar kode | P0 | 1 |
| N-06 | Realtime | Server-Sent Events (SSE) dengan cadangan polling otomatis. Pembaruan leaderboard ke Display di bawah 2 detik | P0 | 1 |
| N-07 | Timer jendela jawab | Opsional per ronde. Pengiriman tertutup otomatis saat habis, hitung mundur tampil di HP dan Display | P1 | 1 |
| N-08 | Input manual | Admin menginput jawaban atas nama peserta atau tim. Ditandai "manual" di riwayat dan log | P0 | 1 |
| N-09 | Log audit | Semua aksi Admin dan Superadmin tercatat | P1 | 1 |
| N-10 | Backup otomatis | Salinan data tiap beberapa menit, dan ekspor penuh (JSON dan CSV) | P0 | 1 |
| N-11 | Impor peserta dan foto | Impor CSV (nama, prodi, NIM, nama berkas foto) dan unggah foto massal | P1 | 1 |
| N-12 | Mode latihan | Sakelar Latihan atau Acara. Tryout dengan GM memakai data terpisah dan dapat direset satu klik | P1 | 1 |
| N-13 | Akun Admin bernama | Tiap Admin punya PIN sendiri supaya log mencatat pelaku | P1 | 1 |
| N-14 | Kunci hanya Superadmin | Kunci (angka, kata dengan variasi, atau huruf) diisi dan dilihat hanya Superadmin. Admin melihat kunci tersamar dan respons API Admin tidak memuat kunci | P0 | 1 |
| N-15 | Papan per prodi | Sepuluh kartu prodi berisi lima peserta, dua teratas disorot | P1 | 1 |
| N-16 | Konfigurasi babak | Superadmin mengatur nama, tipe, syarat peserta, aturan seleksi, jumlah ronde, poin, dan tie-break per babak | P0 | 1 |
| N-17 | Jawaban atas nama tim | Anggota tim mana pun boleh mengirim. Yang dihitung adalah jawaban terbaik tim per ronde. Riwayat dan pop up tampil ke semua anggota tim | P0 | 2 |
| N-18 | Jawaban kata | Kunci kata dengan beberapa variasi, pencocokan tanpa memperhatikan huruf besar, spasi, dan tanda baca, koreksi manual oleh pengawas pos | P0 | 2 |
| N-20 | Pengacak tim | Bagian 7.3 | P0 | 2 |
| N-21 | Entitas tim | Tim dan anggota, tampil di HP peserta dan Display | P0 | 2 |
| N-22 | Pos dan Tim masuk | Layar pengawas pos: daftar tim, tombol Tim masuk untuk memulai waktu per tim per pos, koreksi manual jawaban kata. Ronde tiap pos berjalan paralel | P0 | 2 |
| N-23 | Seleksi manual | Superadmin memilih peserta atau tim yang lolos untuk babak tanpa sistem (Babak 3, dan tahap Final yang belum memakai sistem). Tercatat di log | P0 | 2 |
| N-25 | Pilihan ganda A sampai E | Layar P8 dan penilaian otomatis untuk Final tahap 2 (Top 6), serta Top 9 bila diputuskan. Plus input rekap kartu oleh pengawas | P0 | 3 |
| N-26 | Papan skor operator | Bagian 7.6, hanya bila Top 3 diputuskan memakai sistem | P2 | Opsional |
| N-27 | Ekspor untuk Sekretaris dan EP | Daftar juara dan rekap tiap babak sesuai kebutuhan sertifikat dan publikasi | P1 | 3 |
| N-30 | Buzzer digital | Penekan pertama di HP untuk Top 3 | P2 | Opsional |
| N-31 | Video dari Display | Pemutaran video soal dari sistem | P2 | Opsional |

### 8.3 Detail fitur foto (N-01)

- Admin mengunggah satu foto per peserta (drag and drop, atau massal lewat N-11). Format JPG, PNG, WEBP, maksimal 5 MB per berkas.
- Sistem memotong ke persegi (admin bisa menggeser) dan mengecilkan ke 400 x 400 piksel WEBP, di bawah 100 KB.
- Bila belum ada foto, tampil avatar inisial dengan nuansa merah gelap yang konsisten per peserta.
- Foto kemungkinan tersedia dari sesi foto peserta (4 sampai 8 Januari, bersama EP). Sebelum itu sistem tetap berjalan dengan avatar inisial.
- Foto hanya tampil di Display dan panel Admin. Peserta atau prodi yang menolak fotonya ditampilkan memakai avatar inisial.

## 9. Spesifikasi leaderboard

Mengacu pada leaderboard Clash of Champions (gambar referensi disimpan di `docs/referensi-leaderboard.png`). Yang ditiru adalah susunan dan nuansanya. Logo, nama, dan aset Ruangguru tidak dipakai, diganti identitas UCC 2027.

### 9.1 Leaderboard individu (Babak 1, Death Match, Final)

- Bagian atas: logo UCC 2027, judul "Leaderboard" beserta nama babak dari pengaturan, dan nama ronde.
- Tabel **dua kolom**, default 10 baris per kolom (20 peserta per layar, dapat diatur 8 sampai 13). Layar berganti otomatis tiap sekitar 10 detik, atau diatur manual dari Admin.
- Tiap baris dari kiri ke kanan:

| Elemen | Keterangan |
|---|---|
| Rank | Angka besar |
| Foto | Di ujung kiri bar nama, persegi bersudut membulat, avatar inisial bila belum ada |
| Nama dan prodi | Nama tebal, prodi kecil di bawahnya |
| Jawaban | Terbuka setelah Finalisasi, saat live tampil tanda strip |
| Selisih | Selisih ke kunci, 0 berarti tepat. Terbuka setelah Finalisasi |
| Waktu | Detik sejak pengiriman dibuka, dua angka di belakang koma. Tampil saat live |

- Urutan mengikuti bagian 10.1 dan diperbarui langsung dengan animasi bergeser halus.
- **Cap status setelah Finalisasi:** peserta yang tidak lolos diberi cap miring (**DEATHMATCH** di Babak 1, **GUGUR** di babak eliminasi). Karena kelolosan Babak 1 dihitung per prodi, cap bisa muncul pada peringkat berapa pun dan **bukan** ditentukan oleh garis peringkat 20. Peserta yang lolos diberi tag hijau "Lolos".
- Catatan kaki dengan titik merah: "Jika selisih sama, peringkat ditentukan dari waktu tercepat."
- Peserta yang belum mengirim tampil redup di paling bawah. Tiga peringkat teratas memiliki garis tepi merah lebih terang.
- Warna: bar nama hitam dengan gradasi merah tua di ujung kanan, kotak nilai abu hangat terang dengan angka hitam.

### 9.2 Papan per prodi (D5)

Sepuluh kartu, satu per prodi, masing-masing berisi lima peserta urut peringkat dalam prodi. Dua teratas diberi tag "Lolos" setelah Finalisasi. Layar ini langsung menjawab "siapa yang lolos dari prodi saya" di Babak 1.

### 9.3 Papan tim (Babak 2) dan papan skor final

- **D7 papan tim:** sepuluh baris, kolom Pos 1, 2, 3 (tanda benar dan waktu), total skor, waktu total, cap **GUGUR** untuk tim di luar enam besar.
- **D9 papan skor final:** enam peserta (Top 6) dengan foto besar, skor, dan peringkat, serta Top 9 dan Top 3 bila memakai sistem. D10 adalah podium juara.

## 10. Aturan bisnis

### 10.1 Peringkat individu (tipe `angka_cepat`)

Peringkat ditentukan oleh **kedekatan jawaban dengan kunci**, lalu **waktu tercepat**:

1. Urutkan berdasarkan **selisih** jawaban terhadap kunci (nilai mutlak) dari yang terkecil. Selisih 0 berarti tepat dan berada paling atas.
2. Bila selisih sama, **waktu tercepat** berada di atas. Waktu dihitung detik sejak pengiriman dibuka, jam server, ketelitian milidetik.
3. Bila waktu juga sama, yang lebih dulu tercatat server berada di atas.
4. Peserta yang belum mengirim berada paling bawah.

Bila peserta mengirim lebih dari sekali pada satu ronde, yang dihitung adalah **satu jawaban terbaiknya** (selisih terkecil, lalu waktu tercepat).

**Banyak ronde (AS-04):** urutan dihitung dari (1) jumlah ronde yang tepat, terbanyak di atas, (2) total selisih terkecil, (3) total waktu terkecil. Untuk satu ronde, aturan ini menghasilkan urutan yang sama dengan aturan di atas dan dengan sistem lama.

Aturan tie-break resmi yang berbeda (bila diputuskan BPI atau CP) harus dapat diganti lewat pengaturan.

### 10.2 Seleksi per prodi (Babak 1)

1. Peringkat dihitung terpisah **di dalam tiap prodi** dengan aturan 10.1.
2. Dua teratas tiap prodi lolos, tiga lainnya ke Death Match (AS-02).
3. **Semua salah dalam satu prodi:** peserta tetap diperingkat dari kedekatan jawaban, sehingga dua terbaik prodi itu tetap lolos dan jumlah lolos selalu 20. Tersedia pengaturan alternatif "hanya yang benar yang boleh lolos", yang bisa membuat jumlah lolos kurang dari 20 (AS-02).
4. **Seri di batas lolos** (peringkat ke-2 dan ke-3 dalam prodi sama persis pada selisih dan waktu): finalisasi ditahan dan Superadmin memilih manual atau menambah ronde penentu (AS-03).

### 10.3 Eliminasi bertahap (Death Match, Top 9, Top 6)

Setelah tiap ronde difinalisasi, K peserta di peringkat terbawah ditandai gugur (K diatur Superadmin). Bila peringkat batas seri persis, finalisasi ditahan seperti 10.2.

### 10.4 Pilihan ganda

Skor adalah jumlah benar dikalikan poin per soal, dikurangi penalti salah bila diaktifkan. Tie-break: total waktu jawab terkecil, lalu keputusan Superadmin.

### 10.5 Skor tim Babak 2

Babak 2 memakai aturan 10.1 dengan unit tim dan tiap pos sebagai ronde: (1) jumlah pos yang tepat, (2) total selisih pada pos berjawaban angka, (3) total waktu. Pada jawaban kata tidak ada selisih: benar dihitung tepat, salah dihitung tidak tepat tanpa selisih. Waktu tiap pos dihitung dari Tim masuk sampai jawaban terkirim.

### 10.6 Validasi

- Angka: bulat, desimal koma atau titik, negatif. Kolom kosong dan teks non-angka ditolak di klien dan server.
- Pengiriman hanya diterima bila ronde aktif, pengiriman terbuka, dan peserta berhak ikut babak itu.
- Kiriman ganda akibat sinyal lambat idempoten (kiriman sama dalam jeda 2 detik tidak dihitung dua kali).

## 11. Desain UI dan UX

### 11.1 Arah visual

Nuansa **arena kuis kompetisi** ala Clash of Champions: gelap, tegas, dramatis, tetapi rapi dan mudah dibaca. Warna **merah dan hitam**, mengikuti identitas visual UCC 2027 dari tim EP. Peserta dan Display memakai gaya dark arena dengan panel kaca halus. Admin dan Superadmin memakai versi **Cozy Minimalist**: padat dan minim efek kaca. Aset resmi Clash of Champions Ruangguru tidak disalin.

Elemen paling berkesan: **leaderboard dua kolom dengan foto, animasi pergeseran peringkat, dan cap status**. Elemen lain dibuat tenang.

### 11.2 Token desain

| Token | Nilai | Pemakaian |
|---|---|---|
| `--black-900` | `#0B0809` | Latar halaman |
| `--black-800` | `#141012` | Permukaan panel |
| `--black-700` | `#1E1719` | Kartu, bar nama |
| `--line` | `#3A2A2D` | Garis dan pemisah |
| `--red-700` | `#7A0B1A` | Ujung gradasi bar |
| `--red-600` | `#C8102E` | Tombol utama (teks putih, kontras sekitar 5,9:1) |
| `--red-500` | `#E5202F` | Highlight, progress, tepi tiga besar |
| `--red-300` | `#FF6B78` | Teks aksen di atas gelap, cap status |
| `--text` | `#F6F0EE` | Teks utama |
| `--muted` | `#B9A9AB` | Teks sekunder |
| `--cell` / `--cell-ink` | `#EDE6E4` / `#1A1214` | Kotak nilai leaderboard |
| `--ok` / `--ok-bg` | `#4ADE80` / `rgba(74,222,128,0.14)` | Benar dan lolos |
| `--warn` / `--warn-bg` | `#F5B94C` / `rgba(245,185,76,0.14)` | Peringatan, menunggu |
| `--glass` / `--glass-border` | `rgba(255,255,255,0.06)` / `rgba(255,255,255,0.12)` | Panel kaca gelap |
| `--glow` | `0 0 32px rgba(229,32,47,0.25)` | Cahaya merah pada elemen penting |

Kaca: `backdrop-filter: blur(14px)` dengan cadangan `@supports not (backdrop-filter)` berupa permukaan solid `--black-700`. Batasi jumlah elemen berkaca bertumpuk di Display. Radius: kartu 16 px, tombol dan input 12 px, kotak nilai 8 px, avatar penuh.

### 11.3 Tipografi

- Judul, peringkat, angka besar: **Oswald**. Isi: **Plus Jakarta Sans**. Angka memakai `font-variant-numeric: tabular-nums`.
- **Font dibundel lokal** (misalnya `@fontsource`), tidak memuat dari internet, karena jaringan acara bisa tanpa internet.
- Teks antarmuka sentence case. Huruf kapital hanya untuk cap status.

### 11.4 Layar yang harus ada

**Peserta (mobile first, 360 px)**

| ID | Layar | Isi | Fase |
|---|---|---|---|
| P1 | Masuk | Pilih nama (cari cepat) dan kode akses | 1 |
| P2 | Menunggu | "Menunggu soal dibuka", nama dan prodi | 1 |
| P3 | Perhatikan layar | Pesan singkat saat video diputar | 1 |
| P4 | Isi jawaban | Keypad angka besar (tombol minimal 56 px), atau kolom teks untuk jawaban kata di Babak 2 (Pelangi). Hitung mundur, tombol Kirim, riwayat | 1 (kata: 2) |
| P5 | Pop up hasil | Benar (animasi dan peringkat sementara) atau Salah (coba lagi) | 1 |
| P6 | Status akhir | Lolos, Deathmatch, atau Gugur, dan pesan menunggu | 1 |
| P7 | Koneksi putus | Pesan jelas dan sambung ulang otomatis | 1 |
| P8 | Pilihan ganda | Lima tombol besar A sampai E, hitung mundur, Kirim. Dipakai di Top 6, dan tahap Final lain bila diputuskan memakai sistem | 3 |
| P9 | Tim saya | Nama tim dan anggota setelah undian | 2 |

**Display (16:9, dibaca dari jauh)**

| ID | Layar | Fase |
|---|---|---|
| D1 | Pembuka (logo UCC 2027, nama babak) | 1 |
| D2 | Hitung mundur dan jumlah yang sudah mengirim | 1 |
| D3 | Leaderboard live (bagian 9.1, jawaban dan selisih disembunyikan) | 1 |
| D4 | Leaderboard final (jawaban, selisih, cap status) | 1 |
| D5 | Papan per prodi | 1 |
| D6 | Undian tim (pengungkapan satu per satu) | 2 |
| D7 | Papan tim Babak 2 | 2 |
| D9 | Papan skor Final (Top 6, serta Top 9 dan Top 3 bila memakai sistem) | 3 |
| D10 | Podium juara | 3 |

**Admin dan Superadmin (laptop atau tablet)**

| ID | Layar | Role | Fase |
|---|---|---|---|
| A1 | Login | Semua | 1 |
| A2 | Kontrol langsung (ronde aktif, buka dan tutup, hitung mundur, jumlah pengirim, kiriman terbaru, kunci tersamar) | Admin, Superadmin | 1 |
| A3 | Peserta (daftar, foto, kode, Lepas nama, impor) | Admin, Superadmin | 1 |
| A4 | Babak dan ronde (nama, kuota, syarat peserta, jenis jawaban) | Admin, Superadmin | 1 |
| A5 | Leaderboard dan riwayat, input manual, pengaturan pergantian layar Display | Admin, Superadmin | 1 |
| A6 | Ekspor dan cadangan, sakelar Latihan atau Acara | Admin, Superadmin | 1 |
| S1 | Kunci jawaban (satu kolom kunci per ronde dan tombol Simpan, tanpa kolom soal) | Superadmin | 1 |
| S2 | Finalisasi dan pengaturan (aturan seleksi, ubah status lolos, akun, reset ronde, log audit) | Superadmin | 1 |
| A7 | Pembentukan tim (pratinjau, tukar manual, kunci) | Admin, Superadmin | 2 |
| A8 | Pos (daftar tim, tombol Tim masuk, koreksi manual jawaban kata) | Admin pengawas pos | 2 |
| A10 | Seleksi manual (memilih peserta atau tim yang lolos untuk babak tanpa sistem) | Superadmin | 2 |
| A9 | Papan skor operator (Top 3, hanya bila diputuskan memakai sistem) | Admin | Opsional |

### 11.5 Gerak dan aksesibilitas

- Gerak menonjol dibatasi pada: pop up Benar (percikan merah singkat), pergeseran peringkat, cap status saat finalisasi, dan pengungkapan tim. Sisanya diam atau transisi halus.
- Hormati `prefers-reduced-motion`.
- Status memakai warna **dan** ikon atau teks. Kontras teks minimal WCAG AA.
- Semua teks antarmuka berbahasa Indonesia, kalimat singkat, tombol berkata kerja ("Kirim jawaban", "Buka pengiriman").

## 12. Model data (usulan)

| Tabel | Kolom utama |
|---|---|
| `prodi` | id, nama |
| `accounts` | id, nama, role (superadmin, admin), pin_hash, batas_pos (opsional) |
| `participants` | id, nama, prodi_id, nim, kode_akses, foto_path, device_id, aktif |
| `teams` | id, nama, babak_asal, terkunci |
| `team_members` | team_id, participant_id |
| `babak` | id, urutan, nama, tipe, asal_peserta (semua, lolos, gagal), aturan_seleksi (JSON: mode, kuota, jumlah gugur), poin, tie_break, status |
| `rounds` | id, babak_id, urutan, kunci (hanya Superadmin), jenis_jawaban (angka, kata, huruf), boleh_desimal, boleh_negatif, status (draft, aktif, selesai), pengiriman (buka, tutup), mulai_at, batas_detik |
| `attempts` | id, round_id, participant_id atau team_id, nilai, benar, selisih, submitted_at, ms_sejak_buka, sumber (peserta, manual, pengawas) |
| `pos` | id, babak_id, nama, ruang |
| `pos_runs` | id, pos_id, team_id, masuk_at (ditekan pengawas pos), selesai_at (dari kiriman tim), koreksi_manual |
| `standings` | babak_id, unit_id, peringkat, status (lolos, gugur, deathmatch), sumber (otomatis, manual) |
| `settings` | kunci-nilai (mode Latihan atau Acara, jeda kirim, batas percobaan, nama babak) |
| `audit_log` | id, waktu, pelaku, aksi, detail |

Kunci hanya dibaca oleh logika server dan panel Superadmin.

## 13. API dan realtime (ringkas)

| Kelompok | Contoh endpoint |
|---|---|
| Publik | `GET /api/public` (ronde aktif, status pengiriman, tanpa kunci) |
| Peserta | `POST /api/claim`, `POST /api/release`, `GET /api/me`, `POST /api/answer` |
| Display | `GET /api/display/*` (leaderboard, papan prodi, papan tim, skor). Jawaban dan selisih baru ada setelah Finalisasi |
| Admin | `/api/admin/*` untuk peserta, foto, babak dan ronde, kontrol, input manual, tim, pos, ekspor. Respons tanpa kunci |
| Superadmin | `/api/superadmin/*` untuk kunci, finalisasi, ubah status lolos, konfigurasi babak, akun, reset ronde, log |
| Realtime | `GET /api/stream` (SSE): `round.changed`, `submission.opened`, `submission.closed`, `leaderboard.updated`, `result.finalized`, `team.revealed`, `timer.updated` |

Tiap role hanya menerima data haknya. Event untuk Peserta dan Display tidak memuat kunci.

## 14. Kebutuhan non-fungsional

| Aspek | Target |
|---|---|
| Kapasitas | 50 peserta, 5 Admin, 2 Display bersamaan tanpa lag |
| Kecepatan | Kirim jawaban sampai pop up di bawah 1 detik. Leaderboard di Display di bawah 2 detik |
| Perangkat | Browser HP Android dan iOS 3 tahun terakhir, tanpa instal. Display di Chrome atau Edge |
| Jaringan | Berjalan penuh di jaringan lokal tanpa internet |
| Ketersediaan | Server restart tidak menghilangkan data dan klien tersambung ulang otomatis |
| Menjalankan | Satu perintah di laptop panitia (`npm start`) |

## 15. Keamanan dan privasi

- Kunci tidak pernah ada di respons ke Peserta, Display, atau Admin. Jawaban dan selisih disembunyikan dari Display dan Admin sampai difinalisasi.
- PIN disimpan di konfigurasi, bukan di kode. Pembatasan percobaan PIN dipertahankan.
- Kode akses peserta diacak dan dapat dibuat ulang.
- Foto peserta adalah data pribadi: hanya dipakai untuk acara ini, hanya tampil di Display dan Admin, dan dihapus setelah arsip akhir (5 sampai 15 Feb) sesuai keputusan BPI.
- Bila memakai hosting online, wajib HTTPS.
- Semua aksi Admin dan Superadmin tercatat di log audit.

## 16. Rencana cadangan dan SOP gangguan

Bahan untuk SOP gangguan teknis (deadline 15 Des):

| Gangguan | Respons |
|---|---|
| Wi-Fi mati atau perangkat saling terisolasi (sering di jaringan kampus) | Router atau hotspot milik panitia. Peserta menyambung ke jaringan itu |
| Server laptop mati | Laptop cadangan dengan salinan terbaru. Pulihkan dari backup otomatis |
| HP peserta bermasalah | Input manual oleh Admin (N-08) atau HP cadangan |
| Display macet | Buka ulang `/display`, tidak mengganggu data |
| Tim atau pos tanpa perangkat | Catat di kertas, Admin menginput manual atas nama tim |
| Sistem gagal total | Jawaban ditulis di kertas, pengawas mengumpulkan, hasil dihitung di spreadsheet dari template ekspor |

Setiap gladi (29 dan 30 Jan) wajib menjalankan minimal satu skenario gangguan.

## 17. Kriteria penerimaan

1. Semua baris L-01 sampai L-21 lolos uji fungsi satu per satu.
2. Simulasi 60 klien mengirim jawaban hampir bersamaan: semua tercatat benar, tidak ada yang ganda, leaderboard konsisten.
3. Kunci tidak ditemukan di respons jaringan Peserta, Display, dan Admin. Hanya sesi Superadmin yang bisa membacanya.
4. Peringkat benar pada kasus: selisih sama dengan waktu berbeda, selisih dan waktu sama, peserta belum mengirim, dan banyak ronde.
5. Seleksi per prodi menghasilkan tepat 20 lolos (2 per prodi), termasuk saat satu prodi menjawab salah semua. Kasus seri di batas lolos menahan finalisasi.
6. Death Match hanya bisa diikuti 30 peserta yang gagal di Babak 1. Peserta lain melihat pesan "Kamu tidak ikut babak ini".
7. Eliminasi bertahap menghasilkan tepat 10 peserta lolos dan hanya yang lolos bisa ikut ronde berikutnya.
8. Pengacak tim menghasilkan 10 tim berisi 3 orang dari 3 prodi berbeda pada 100 kali percobaan acak. Tukar manual yang melanggar syarat menampilkan peringatan.
9. Babak 2: jawaban dikirim atas nama tim oleh anggota mana pun, hanya jawaban terbaik tim per pos yang dihitung, waktu dihitung dari Tim masuk, jawaban kata dicocokkan dengan variasi kunci dan dapat dikoreksi manual. Papan tim dan urutan benar.
10. Seleksi manual: Superadmin dapat memilih peserta atau tim yang lolos untuk babak tanpa sistem (Babak 3), statusnya masuk ke Final, dan tercatat di log audit.
11. Pilihan ganda A sampai E (Top 6) dinilai otomatis dengan alur yang sama seperti Babak 1. Input rekap kartu oleh pengawas menghasilkan skor yang sama.
12. Admin tidak bisa membuka layar S1 dan S2 dan tidak bisa mengubah kunci atau hasil final.
13. Leaderboard Display berbentuk dua kolom, 20 peserta per layar, berganti otomatis, dan cap status muncul hanya setelah finalisasi.
14. Foto dengan ukuran dan rasio berbeda tampil rapi. Peserta tanpa foto tampil avatar inisial.
15. Server dimatikan dan dinyalakan di tengah ronde: data utuh dan klien tersambung lagi.
16. Mode Latihan tidak mengubah data Acara.
17. Tryout #1 (27 Des) berjalan untuk Babak 1 dan Death Match tanpa intervensi kode.

## 18. Rencana kerja

| Periode | Target |
|---|---|
| 5 Des | Kirim pertanyaan wajib ke GM dan CP. Ajukan platform ke BPI memakai dokumen ini |
| 6 sampai 13 Des | **Fase 1 inti:** peserta, Admin, Superadmin, kunci, leaderboard Babak 1, seleksi per prodi |
| 14 sampai 20 Des | **Fase 1 lengkap:** Display, foto, Death Match dan eliminasi, backup, mode Latihan. SOP gangguan (15 Des). Sistem siap (20 Des) |
| 27 Des | Tryout #1 memakai sistem (Babak 1 dan Death Match). Uji coba menyeluruh sampai 31 Des |
| 28 Des sampai 9 Jan | **Fase 2:** pengacak tim, Babak 2 berkelompok (jawaban tim, jawaban kata, pos), seleksi manual untuk Babak 3. Tryout #2 (2 Jan) dan #3 (9 Jan). Foto peserta diunggah (4 sampai 8 Jan) |
| 10 sampai 20 Jan | **Fase 3:** pilihan ganda A sampai E untuk Final, podium, ekspor untuk Sekretaris dan EP, serta penyesuaian bila Top 9 atau Top 3 ternyata memakai sistem. Kode dibekukan pada 20 Jan |
| 15 Jan | Technical meeting |
| 21 sampai 28 Jan | Uji beban dan latihan operator |
| 29 dan 30 Jan | Gladi kotor dan gladi bersih (termasuk skenario gangguan) |
| 31 Jan | Hari H |
| 5 Feb | Ekspor data, backup, catatan kendala |

Jika Fase 2 atau 3 terlambat, jalur manual (input Admin dan spreadsheet dari template ekspor) menjadi cadangan.

## 19. Asumsi dan pertanyaan terbuka

### 19.1 Asumsi sementara

| ID | Asumsi | Dasar |
|---|---|---|
| AS-01 | Nama resmi Babak 1: **Symphonic Math** (sudah ditetapkan). Semua nama babak tetap disimpan sebagai pengaturan | Keputusan 5 Des 2026. Juknis dan PPT masih memakai nama lama |
| AS-02 | Lolos Babak 1 adalah 2 terbaik per prodi. Prodi yang menjawab salah semua tetap meloloskan 2 terbaik (kedekatan jawaban), sehingga jumlah lolos selalu 20. Alternatif "hanya yang benar" tersedia | Juknis: 20 orang, 2 per prodi |
| AS-03 | Seri di batas lolos: finalisasi ditahan, Superadmin memutuskan | Tidak ada tie-break di juknis |
| AS-04 | Jumlah ronde Babak 1 fleksibel. Skor banyak ronde: tepat terbanyak, total selisih, total waktu | Juknis hanya satu contoh soal |
| AS-05 | Aturan hitung berurutan (termasuk akar dan pangkat) dan kuncinya urusan GM | Contoh soal juknis bisa menghasilkan 62 atau 45 tergantung aturan |
| AS-06 | Jawaban angka boleh negatif dan desimal, dibulatkan 6 desimal | Sistem lama, dan Death Match memuat pembagian |
| AS-07 | Death Match memakai sistem yang sama dengan Babak 1 (**terkonfirmasi**). Eliminasi bertahap, jumlah ronde dan gugur per ronde diatur Superadmin, tanpa kuota per prodi, tersisa 10 | Konfirmasi panitia 5 Des. Rincian ronde belum ada |
| AS-08 | Tim dibentuk lewat pengacak berkendala dengan pratinjau, tukar manual, dan pengunci | Juknis hanya mensyaratkan 3 prodi berbeda |
| AS-09 | Babak 2 memakai sistem yang sama dengan Babak 1, dikerjakan berkelompok (**terkonfirmasi**). Jawaban dikirim tim lewat HP, bukan diinput pengawas. Pengawas pos hanya menekan Tim masuk dan mengoreksi jawaban kata | Konfirmasi panitia 5 Des |
| AS-10 | Skor Babak 2: aturan banyak ronde (pos tepat, total selisih angka, total waktu), 6 tim teratas lolos | Juknis tidak memberi kriteria |
| AS-11 | Babak 3 (debat) **tidak memakai sistem** (terkonfirmasi). 9 orang ke Final dipilih manual oleh Superadmin, bisa berupa 3 tim atau 9 individu | Konfirmasi panitia 5 Des. Juknis: "diambil 9 orang" |
| AS-12 | "Babak final yang ke-(2)" ditafsirkan sebagai Top 6, memakai sistem yang sama dengan Babak 1 dengan jawaban A sampai E. Top 9 dicatat manual sampai ada keputusan | Konfirmasi panitia 5 Des, tafsiran perlu dicek |
| AS-13 | Top 3 tanpa sistem sampai ada keputusan. Papan skor operator disiapkan sebagai opsi, tanpa bel digital | Jawaban panitia tidak menyebut Top 3 |
| AS-14 | Semua soal dan materi visual ditayangkan di luar sistem (terkonfirmasi untuk Babak 1) | Konfirmasi panitia 5 Des |
| AS-15 | Kunci berupa angka, kata (beberapa variasi), atau huruf, diisi Superadmin | Jenis jawaban berbeda per babak |
| AS-16 | Babak 2: anggota tim mana pun boleh mengirim atas nama tim, yang dihitung jawaban terbaik tim | Tim bebas masuk bersama atau terbagi |
| AS-17 | Babak 2: ronde ketiga pos terbuka bersamaan. Waktu dihitung dari Tim masuk (atau dari pos dibuka bila tidak ditekan) | Tim bebas memilih urutan pos |

### 19.2 Pertanyaan terbuka

Tanda **(wajib)** artinya menentukan isi sistem Fase 1 atau Fase 2.

| No | Pertanyaan | Ke | Terkait |
|---|---|---|---|
| 1 | **Terjawab:** Symphonic Math. Juknis dan PPT rapat perlu diperbarui agar seragam. Nama babak lain (Death Match, Babak 2, Babak 3, Final) masih perlu ditetapkan | CP, GM | AS-01 |
| 2 | **(wajib)** Berapa jumlah soal Babak 1, dan bagaimana skor digabung? | GM, CP | AS-04 |
| 3 | **(wajib)** Seleksi 2 per prodi: bagaimana bila seri atau semua salah dalam satu prodi? | GM, BPI | AS-02, AS-03 |
| 4 | **(wajib)** Death Match: jumlah ronde, jumlah gugur per ronde, dan kuota per prodi atau bebas? | GM | AS-07 |
| 5 | **(wajib)** Siapa pembuat video soal (GM atau tim Multimedia), siapa yang memutarnya, dan bagaimana aba-aba ke Admin untuk Buka pengiriman? | CP, GM, IT | AS-14 |
| 6 | Aturan hitung berurutan untuk akar dan pangkat, beserta kunci contoh soal | GM | AS-05 |
| 7 | Batas waktu mengisi jawaban setelah video, boleh kirim ulang atau tidak, ada penalti atau tidak | CP, BPI | N-07 |
| 8 | Aturan peserta: boleh mencoret kertas, memakai kalkulator, bersuara? Sanksinya? | CP | |
| 9 | Pembentukan tim: diacak, diundi, atau diatur panitia? Perlu layar undian di proyektor? | CP, BPI | AS-08 |
| 10 | **(wajib)** Babak 2: apakah satu HP per tim atau tiap anggota memakai HP sendiri? Siapa yang mengetik jawaban Pelangi (kata)? | CP, GM | AS-09, AS-16 |
| 11 | Babak 2: pos mana di CM 101, 102, 103, berapa soal per pos, urutan dan durasi pos, berapa tim bersamaan? | GM, CP | 7.4 |
| 12 | Babak 2: penilaian (poin, waktu, atau gabungan) dan kriteria 10 menjadi 6 tim | GM, BPI | AS-10 |
| 13 | Babak 2: apa itu "kode gabungan" di PPT CP dan apakah ada dalam juknis? | CP | 7.4 |
| 14 | Babak 2: Laser dan lampu sorot berupa gambar atau fisik? | GM, Logtrans | |
| 15 | Babak 3: 9 orang ke Final berupa 3 tim terbaik atau 9 individu terbaik, dan siapa yang menetapkan? Hasilnya cukup dicatat Superadmin? | GM, BPI | AS-11 |
| 16 | **(wajib)** Maksud "babak final yang ke-(2)": apakah Top 6? Bagaimana Top 9 dan Top 3, memakai sistem atau manual? | CP, GM | AS-12, AS-13 |
| 17 | Top 6 (dan Top 9 bila memakai sistem): jumlah soal, poin, penalti, waktu jawab, dan tie-break | GM | 10.4 |
| 18 | Top 3: jumlah soal, cara jawab (bel atau tertulis), penentuan juara, aturan operasi antarprovinsi | GM | AS-13 |
| 19 | Sumber dan tahun data provinsi (PPT menulis 38 provinsi) | GM | |
| 20 | Siapa pemegang akun Superadmin dan siapa saja Admin dan pengawas pos di hari H? | CP, GM, IT | Bagian 5 |
| 21 | Jawaban dan selisih boleh tampil di Display setelah finalisasi? Foto peserta boleh tampil ke seluruh ruangan? | BPI | Bagian 9 |
| 22 | Jaringan acara: router sendiri, hotspot, atau Wi-Fi kampus? Peserta memakai HP sendiri? | Logtrans, BPI | Bagian 16 |
| 23 | Durasi tiap babak dan total (PPT: maksimal 8 sampai 9 jam, satu atau dua hari) | CP, BPI | |
| 24 | Kategori award: juknis hanya juara 1, 2, 3, sedangkan PPT menyebut kategori lain | CP, BPI, Sekretaris | 7.7 |
| 25 | Tryout 27 Des: apakah sistem harus siap, dan bagaimana soal tryout diserahkan? | GM, IT | Bagian 18 |

## 20. Panduan vibecoding di Antigravity

### 20.1 Aturan untuk agen coding (tempel di awal proyek)

- Bahasa antarmuka: Indonesia.
- Backend: Node.js 18 atau lebih baru dengan Express. Database: SQLite (`better-sqlite3`). Realtime: Server-Sent Events.
- Frontend: React + Vite + Tailwind CSS, dibuild menjadi berkas statis yang dilayani Express. Satu perintah menjalankan (`npm start`).
- Semua font dan aset dibundel lokal. Tidak ada CDN atau permintaan internet saat acara.
- Rancang **mesin babak yang modular**: tipe `angka_cepat` (unit individu atau tim, jawaban angka atau kata), `pilihan_ganda`, `manual` (tanpa jawaban di sistem), dan `papan_skor` (opsional) sesuai bagian 6.1. Nama babak, kuota, aturan seleksi, poin, dan tie-break adalah data di database, bukan konstanta di kode.
- Ada empat role: Superadmin, Admin, Peserta, Display. Kunci jawaban hanya boleh dibaca dan diubah Superadmin dan tidak boleh ada di respons API role lain. Debat Babak 3 tidak memakai sistem, jadi tidak ada role Juri.
- Tidak ada fitur teks soal, video soal, atau gambar soal di sistem (AS-14).
- Semua fungsi pada bagian 8.1 adalah acuan perilaku. Jangan mengubah aturan peringkat (10.1) tanpa instruksi.
- Hormati token desain bagian 11.2, leaderboard bagian 9 dan gambar `docs/referensi-leaderboard.png` (tanpa logo atau aset pihak lain), dan `prefers-reduced-motion`.
- Mobile first untuk Peserta. Display dioptimalkan untuk 1920 x 1080.
- Konfigurasi dari environment variable (`SUPERADMIN_PIN`, `ADMIN_PIN`, `DISPLAY_CODE`, `DATA_DIR`, `PORT`).

### 20.2 Struktur repo yang disarankan

```
sistem-ucc/
├── server/            API, SSE, mesin babak, peringkat, seleksi, ekspor
├── web/               React: peserta, display, admin
├── data/              database dan foto (tidak masuk git)
├── docs/PRD.md        dokumen ini
├── docs/referensi-leaderboard.png
└── README.md          cara menjalankan di laptop acara
```

### 20.3 Urutan prompt per tahap

Kerjakan satu tahap, uji, baru lanjut. Setiap prompt diawali "Baca docs/PRD.md terlebih dahulu".

**Fase 1 (siap tryout 27 Des)**
1. **Fondasi.** Struktur repo, server, skema bagian 12 (tabel fase 1), login PIN Superadmin dan Admin dengan pembatasan percobaan, seed 50 peserta dari 10 prodi.
2. **Inti kuis (L-01 sampai L-08, L-20, L-21).** Pilih nama dengan kode akses, keypad, kirim jawaban, validasi, jeda 2 detik, batas 200 percobaan, riwayat, SSE.
3. **Panel Admin dan Superadmin (L-09 sampai L-19, N-14, N-16).** Peserta, babak dan ronde, kontrol buka dan tutup, aturan jam mulai, syarat peserta (semua, lolos, gagal), ekspor CSV. Kunci dan reset hanya lewat S1 dan S2.
4. **Peringkat dan seleksi (bagian 10.1 sampai 10.3, N-04).** Peringkat individu, seleksi 2 per prodi, penanganan seri, eliminasi bertahap, finalisasi, dan perpindahan status antar babak.
5. **Display (N-02, bagian 9).** Leaderboard dua kolom dengan animasi, papan per prodi, cap status.
6. **Foto dan pop up (N-01, N-03, N-11).** Unggah, crop, kompres, avatar inisial, pop up Benar dan Salah.
7. **Tema dan polesan (bagian 11).** Tema merah dan hitam, panel kaca dengan cadangan.
8. **Ketahanan (N-08, N-09, N-10, N-12, bagian 16).** Input manual, log audit, backup, mode Latihan, skrip uji 60 klien.

**Fase 2 (sebelum tryout 2 dan 3)**
9. **Tim (N-20, N-21, N-17).** Entitas tim, pengacak tim berkendala, pratinjau, tukar manual, layar undian D6, layar P9, dan pengiriman jawaban atas nama tim.
10. **Babak 2 (N-18, N-22, bagian 7.4).** Ronde per pos berjalan paralel, tombol Tim masuk, jawaban kata dengan variasi kunci, koreksi manual, skor tim, papan tim D7.

**Fase 3 (sebelum 20 Jan)**
11. **Seleksi manual (N-23).** Layar A10 untuk memilih peserta atau tim yang lolos pada babak tanpa sistem, dengan log audit.
12. **Final (N-25, N-27, bagian 7.6).** Pilihan ganda A sampai E untuk Top 6 (dan Top 9 bila diputuskan), podium, ekspor untuk Sekretaris dan EP. Papan skor operator (N-26) hanya bila Top 3 diputuskan memakai sistem.
13. **Uji penerimaan.** Jalankan seluruh bagian 17 dan perbaiki yang gagal.

### 20.4 Contoh prompt tahap 4

> Baca docs/PRD.md. Kerjakan tahap 4: peringkat dan seleksi. Implementasikan bagian 10.1 sampai 10.3 sebagai modul murni di `server/ranking` dengan tes unit untuk semua kasus pada kriteria penerimaan nomor 4 sampai 7: selisih sama, seri persis, peserta belum mengirim, banyak ronde, prodi yang semuanya salah, dan eliminasi bertahap. Aturan seleksi dibaca dari kolom `aturan_seleksi` pada tabel `babak`, bukan ditulis di kode. Finalisasi harus ditahan dan meminta keputusan Superadmin bila terjadi seri di batas lolos. Jelaskan di akhir apa yang sudah lolos dan apa yang belum.
