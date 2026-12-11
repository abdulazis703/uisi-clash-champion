# ARCHITECTURE

## 1. Stack

Node.js 18+, Express, SQLite lewat `better-sqlite3`, Server-Sent Events untuk realtime. Frontend React + Vite + Tailwind CSS, dibuild ke `web/dist` dan dilayani Express. Satu proses, satu perintah.

Dependensi tambahan yang diizinkan: `sharp` (foto), `multer` atau setara (unggah), `framer-motion` atau FLIP buatan sendiri (animasi peringkat), `lucide-react`, `@fontsource/*`, `qrcode` (opsional, lokal). Tambahan lain dicatat di `DECISIONS-LOG.md`. Tes memakai `node:test` bawaan.

`sharp` dan `better-sqlite3` memuat biner native. Jalankan `npm ci` **saat masih ada internet** pada mesin yang sama jenisnya dengan laptop acara, dan simpan salinan folder jadi (dengan `node_modules` produksi dan `web/dist`) di laptop cadangan.

## 2. Struktur

```
symphony-math/
├── AGENTS.md
├── server/
│   ├── index.js              start, cetak IP LAN dan PIN acak
│   ├── config.js             baca env, nilai default
│   ├── db/                   koneksi, skema, migrasi, seed
│   ├── lib/
│   │   ├── ranking.js        fungsi murni, satu-satunya sumber aturan peringkat
│   │   ├── numbers.js        parse dan bandingkan angka
│   │   ├── serializers.js    satu serializer per role
│   │   ├── hub.js            SSE per audiens
│   │   └── audit.js
│   ├── routes/               public, peserta, display, admin, superadmin, stream
│   └── middleware/           session, requireRole, rateLimitPin
├── web/src/
│   ├── peserta/  display/  admin/  superadmin/
│   ├── components/  hooks/  styles/tokens.css
├── scripts/                  simulate.js, leakcheck.js
├── data/                     db, foto, backup (tidak masuk git)
├── design/stitch/            PNG dan HTML dari Stitch
└── docs/
```

## 3. Role dan sesi

- Cookie sesi bertanda tangan HMAC (`SESSION_SECRET`), `HttpOnly`, `SameSite=Lax`. Isi: role dan id akun atau peserta.
- **Superadmin** dan **Admin**: masuk dengan PIN. Pembatasan: 8 salah dari satu alamat, dikunci 60 detik (L-09). PIN dibandingkan dengan `crypto.timingSafeEqual`.
- **Peserta**: memilih nama dan memasukkan `kode_akses`. Berhasil, nama terkunci ke `device_id` (UUID di cookie). Admin bisa Lepas nama.
- **Display**: tautan `/display?kode=...`. Kode ditukar dengan cookie sesi role display.
- `requireRole('superadmin')` dan `requireRole('admin', 'superadmin')` di tingkat router. UI hanya menyembunyikan, server yang menolak.

## 4. Serializer dan kebocoran kunci

Aturan paling penting sistem ini.

- `serializers.js` mengekspor `forPeserta`, `forDisplay`, `forAdmin`, `forSuperadmin`. Masing-masing menyusun objek dari **daftar field eksplisit**. Tidak boleh ada `{...row}` atau `SELECT *` yang langsung dikirim.
- Kolom `rounds.kunci` hanya dibaca di dua tempat: modul penilaian (`ranking.js` dan penerimaan jawaban) dan route Superadmin.
- Matriks yang terlihat per role (sebelum Finalisasi):

| Data | Peserta | Display | Admin | Superadmin |
|---|---|---|---|---|
| Kunci | tidak | tidak | tidak (tersamar) | ya |
| Jawaban peserta lain | tidak | tidak | tidak | ya |
| Selisih | tidak | tidak | tidak | ya |
| Benar/salah milik sendiri | ya | | | |
| Benar/salah semua peserta | | tidak | tidak | ya |
| Urutan, nama, prodi, foto, waktu | | ya | ya | ya |

Setelah Finalisasi: Display dan Admin melihat jawaban dan selisih (bila `reveal_after_final`). Kunci tetap hanya Superadmin. Lihat ASSUMPTIONS K3.

- Event SSE dibangun per audiens dari serializer yang sama.
- `scripts/leakcheck.js` menjaga semua ini (lihat `TESTING.md`).

## 5. Skema database

SQLite, mode WAL, `PRAGMA foreign_keys = ON`. Waktu disimpan sebagai epoch milidetik (integer).

```sql
CREATE TABLE prodi (id INTEGER PRIMARY KEY, nama TEXT NOT NULL UNIQUE);

CREATE TABLE accounts (
  id INTEGER PRIMARY KEY, nama TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin','admin')),
  pin_hash TEXT NOT NULL
);

CREATE TABLE participants (
  id INTEGER PRIMARY KEY, nama TEXT NOT NULL, prodi_id INTEGER REFERENCES prodi(id),
  nim TEXT, kode_akses TEXT NOT NULL UNIQUE, foto_path TEXT,
  tampilkan_foto INTEGER NOT NULL DEFAULT 1,
  device_id TEXT, aktif INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE rounds (
  id INTEGER PRIMARY KEY, urutan INTEGER NOT NULL, nama TEXT NOT NULL,
  kunci TEXT,                       -- hanya Superadmin
  boleh_desimal INTEGER NOT NULL DEFAULT 1, boleh_negatif INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','aktif','selesai')),
  pengiriman TEXT NOT NULL DEFAULT 'tutup' CHECK (pengiriman IN ('buka','tutup')),
  mulai_at INTEGER, batas_detik INTEGER,
  kuota_lolos INTEGER NOT NULL DEFAULT 20,
  mode_lolos TEXT NOT NULL DEFAULT 'top_n' CHECK (mode_lolos IN ('top_n','benar')),
  hanya_lolos_sebelumnya INTEGER NOT NULL DEFAULT 0,
  final_at INTEGER
);

CREATE TABLE attempts (
  id INTEGER PRIMARY KEY, round_id INTEGER NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants(id),
  nilai TEXT NOT NULL,              -- teks yang diketik, dinormalkan
  nilai_num REAL NOT NULL, selisih_e6 INTEGER NOT NULL,  -- |nilai - kunci| x 1e6, dibulatkan
  benar INTEGER NOT NULL, submitted_at INTEGER NOT NULL, ms_sejak_buka INTEGER NOT NULL,
  sumber TEXT NOT NULL DEFAULT 'peserta' CHECK (sumber IN ('peserta','manual')),
  nonce TEXT, UNIQUE (round_id, participant_id, nonce)
);
CREATE INDEX attempts_rank ON attempts(round_id, participant_id, selisih_e6, ms_sejak_buka);

CREATE TABLE qualifications (
  round_id INTEGER NOT NULL, participant_id INTEGER NOT NULL,
  lolos INTEGER NOT NULL, sumber TEXT NOT NULL CHECK (sumber IN ('otomatis','manual')),
  PRIMARY KEY (round_id, participant_id)
);

CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY, waktu INTEGER NOT NULL, pelaku TEXT NOT NULL,
  aksi TEXT NOT NULL, detail TEXT
);
```

Ronde dihapus: nomor `urutan` dirapatkan dalam satu transaksi.

## 6. Penerimaan jawaban

Semua langkah dalam **satu transaksi** SQLite (`better-sqlite3` sinkron, jadi kiriman serentak otomatis berurutan).

1. Pastikan sesi peserta valid, ronde aktif, `pengiriman = 'buka'`, dan syarat lolos ronde sebelumnya terpenuhi (L-07).
2. Throttle 2 detik per peserta dan batas 200 percobaan per ronde. Respons 429 dengan teks dari `COPY.md`.
3. Normalkan angka (bagian 7). Tolak yang tidak valid dengan pesan tanpa menyentuh kunci.
4. `submitted_at = Date.now()` di server. `ms_sejak_buka = submitted_at - rounds.mulai_at`.
5. Hitung `selisih_e6` dan `benar` terhadap kunci, simpan.
6. Idempotensi: `nonce` dari klien dengan `UNIQUE`. Kiriman identik dalam 2 detik tidak dihitung dua kali dan mengembalikan hasil yang sama.
7. Tulis `audit_log` bila sumbernya manual.
8. Setelah commit: siapkan respons pop-up (hanya hasil milik peserta itu dan peringkat sementara) lalu siarkan `leaderboard.updated`.

Jam mulai (L-18): dicatat saat Buka pengiriman. Bila belum ada jawaban, dihitung ulang tiap dibuka. Bila sudah ada, tidak berubah saat ditutup lalu dibuka. Direset oleh Kosongkan jawaban dan ganti kunci.

## 7. Angka dan peringkat

`lib/numbers.js`: ganti koma dengan titik, buang spasi, terima pola `^-?\d+([.,]\d+)?$`, panjang maksimal 20, tolak `NaN`, `Infinity`, dan notasi ilmiah. `-0` dibaca 0. Selisih dihitung sebagai `Math.round(Math.abs(a - kunci) * 1e6)` (integer), supaya perbandingan seri tidak terkena galat floating point.

`lib/ranking.js`: fungsi murni `rank(participants, attempts, options)` tanpa akses database.

1. Per peserta ambil satu percobaan terbaik: `selisih_e6` terkecil, lalu `ms_sejak_buka` terkecil, lalu `id` terkecil.
2. Urutkan peserta: selisih naik, waktu naik, `id` percobaan naik. Peserta tanpa percobaan di paling bawah, urut nama.
3. Kembalikan baris dengan `rank`, `adaSeriDiBatas` (peringkat N dan N+1 identik pada selisih dan waktu).

Finalisasi menolak berjalan bila `adaSeriDiBatas` sampai Superadmin menetapkan lolos manual. Tie-break lain dipasang lewat `options.tiebreak`, bukan dengan mengubah isi fungsi.

## 8. Realtime (SSE)

- `GET /api/stream` memilih kanal dari role sesi: `peserta`, `display`, `admin`, `superadmin`.
- Event: `round.changed`, `submission.opened`, `submission.closed`, `leaderboard.updated`, `result.finalized`. Payload dibangun per kanal.
- Kirim komentar `: ping` tiap 15 detik agar proksi tidak memutus. Setiap event membawa `id` naik. Pada sambung ulang klien memanggil endpoint snapshot bila ada celah.
- Klien: sambung ulang otomatis, dan setelah 3 kegagalan beralih ke polling 2,5 detik sampai SSE pulih. Tampilkan P7 saat putus.
- Pembaruan leaderboard dikumpulkan (debounce 100 ms) agar 50 kiriman serentak tidak membanjiri Display.

## 9. Foto

Unggah (JPG, PNG, WEBP, maksimal 5 MB) lalu `sharp`: putar sesuai EXIF, crop tengah persegi (admin bisa menggeser titik fokus sebelum simpan), ubah ke 400 x 400 WEBP kualitas yang menghasilkan di bawah 100 KB. Nama berkas disimpan sebagai `participants/<id>.webp`, tidak memakai nama berkas asli. Impor massal mencocokkan nama berkas dengan kolom CSV (N-11).

## 10. Mode Latihan dan Acara, backup, dan pemulihan

- Dua berkas database: `data/acara.db` dan `data/latihan.db`. Mode aktif disimpan di `data/mode.json`. Beralih mode menutup satu koneksi dan membuka yang lain. Layar admin menampilkan mode aktif secara menonjol.
- Backup otomatis tiap 5 menit selama ada ronde aktif, memakai `db.backup()` ke `data/backups/`, menyimpan 24 terakhir, plus satu salinan tiap Finalisasi.
- Ekspor penuh (JSON dan CSV) tersedia di A6.
- Server restart: data utuh (WAL), klien menyambung ulang sendiri.

## 11. Ekspor

Format CSV mengikuti sistem lama ditambah kolom prodi (kriteria uji 8). Ada dua berkas: rekap per peserta dengan kolom peringkat tiap ronde, dan riwayat kiriman (babak, nama, prodi, jam kirim, detik sejak dibuka, jawaban, selisih, hasil). Tulis dengan BOM UTF-8 supaya terbuka benar di Excel. Untuk Admin sebelum Finalisasi, kolom jawaban, selisih, dan hasil dikosongkan (ASSUMPTIONS K3).
