-- =============================================================================
-- SISTEM KOMPETISI UCC 2027 (PRD v1.2)
-- SEED DATA: 10 PRODI UISI, 25 PESERTA TESTING PANITIA + FOTO, & BABAK 1
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. SEED 10 PROGRAM STUDI UISI
-- -----------------------------------------------------------------------------
INSERT INTO prodi (id, nama) VALUES
  (1, 'S1 Teknik Informatika'),
  (2, 'S1 Sistem Informasi'),
  (3, 'S1 Teknik Industri'),
  (4, 'S1 Teknik Logistik'),
  (5, 'S1 Teknik Kimia'),
  (6, 'S1 Manajemen Rekayasa'),
  (7, 'S1 Manajemen'),
  (8, 'S1 Akuntansi'),
  (9, 'S1 Ekonomi Syariah'),
  (10, 'S1 Desain Komunikasi Visual')
ON CONFLICT (id) DO UPDATE SET nama = EXCLUDED.nama;

-- -----------------------------------------------------------------------------
-- 2. SEED DEFAULT ACCOUNTS (Hanya Superadmin & Admin; tanpa role Juri)
-- Superadmin PIN: 202799
-- Admin PIN: 202711
-- -----------------------------------------------------------------------------
INSERT INTO accounts (id, nama, role, pin_hash, aktif) VALUES
  (1, 'Superadmin Utama', 'superadmin', '202799', true),
  (2, 'Admin Panitia', 'admin', '202711', true)
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  role = EXCLUDED.role,
  pin_hash = EXCLUDED.pin_hash;

-- -----------------------------------------------------------------------------
-- 3. SEED 25 PESERTA TESTING PANITIA DENGAN FOTO & KODE AKSES UNIK
-- -----------------------------------------------------------------------------
INSERT INTO participants (id, nama, prodi_id, nim, kode_akses, foto_path, tampilkan_foto, aktif) VALUES
  (1, 'Abdul Azis', 2, '230101', 'UCC-01A', '/photos/abdul-azis.jpg', true, true),
  (2, 'Aisya Adya Indria Mecca', 6, '230102', 'UCC-02B', '/photos/aisya-adya-indria-mecca.jpg', true, true),
  (3, 'Arli Maulana Alifiansyah', 2, '230103', 'UCC-03C', '/photos/arli-maulana-alifiansyah.jpg', true, true),
  (4, 'Athiya Isnatul Shalihah Al-khansa', 5, '230104', 'UCC-04D', '/photos/athiya-isnatul-shalihah-al-khansa.jpg', true, true),
  (5, 'Aufa Atha Oktadias', 2, '230105', 'UCC-05E', '/photos/aufa-atha-oktadias.jpg', true, true),
  (6, 'Azarina Moch', 7, '230106', 'UCC-06F', '/photos/azarina-moch.jpg', true, true),
  (7, 'Dhinny Adya Mecca', 8, '230107', 'UCC-07G', '/photos/dhinny-adya-mecca.jpg', true, true),
  (8, 'Fatmah Nasfiya Salwa', 2, '230108', 'UCC-08H', '/photos/fatmah-nasfiya-salwa.jpg', true, true),
  (9, 'Febri Ayu Kirana', 5, '230109', 'UCC-09I', '/photos/febri-ayu-kirana-tekim.jpg', true, true),
  (10, 'Febri Ayu Kirana', 4, '230110', 'UCC-10J', '/photos/febri-ayu-kirana-teklog.jpg', true, true),
  (11, 'M. Aliefta Rizky Alvansyah', 1, '230111', 'UCC-11K', '/photos/m-aliefta-rizky-alvansyah.jpg', true, true),
  (12, 'Marry Desy Chatrin Ora', 2, '230112', 'UCC-12L', '/photos/marry-desy-chatrin-ora.jpg', true, true),
  (13, 'Muftizar Farabi Ramadhan', 8, '230113', 'UCC-13M', '/photos/muftizar-farabi-ramadhan.jpg', true, true),
  (14, 'Muhammad Abi Manyu Firmanzah', 4, '230114', 'UCC-14N', '/photos/muhammad-abi-manyu-firmanzah.jpg', true, true),
  (15, 'Muhammad Sulthan Farhan', 6, '230115', 'UCC-15O', '/photos/muhammad-sulthan-farhan.jpg', true, true),
  (16, 'Nabila Dwi Maulia', 6, '230116', 'UCC-16P', '/photos/nabila-dwi-maulia.jpg', true, true),
  (17, 'Nabila Maharani', 2, '230117', 'UCC-17Q', '/photos/nabila-maharani.jpg', true, true),
  (18, 'Nur Intan Aulia Rahman', 9, '230118', 'UCC-18R', '/photos/nur-intan-aulia-rahman.jpg', true, true),
  (19, 'Rahma wahyuda', 7, '230119', 'UCC-19S', '/photos/rahma-wahyuda.jpg', true, true),
  (20, 'Regitha Eka Purwananditha Candraningtyas', 2, '230120', 'UCC-20T', '/photos/regitha-eka-purwananditha-candraningtyas.jpg', true, true),
  (21, 'Risma Aulia Putri', 5, '230121', 'UCC-21U', '/photos/risma-aulia-putri.jpg', true, true),
  (22, 'Shela Jasmine Azzahra', 2, '230122', 'UCC-22V', '/photos/shela-jasmine-azzahra.jpg', true, true),
  (23, 'Siti Sheza Falisha Shereen', 2, '230123', 'UCC-23W', '/photos/siti-sheza-falisha-shereen.jpg', true, true),
  (24, 'Tabita Shakilla Azzahrah', 2, '230124', 'UCC-24X', '/photos/tabita-shakilla-azzahrah.jpg', true, true),
  (25, 'Tsania Mei Naura Albaity', 9, '230125', 'UCC-25Y', '/photos/tsania-mei-naura-albaity.jpg', true, true)
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  prodi_id = EXCLUDED.prodi_id,
  nim = EXCLUDED.nim,
  kode_akses = EXCLUDED.kode_akses,
  foto_path = EXCLUDED.foto_path;

-- -----------------------------------------------------------------------------
-- 4. SEED BABAK KOMPETISI (Nama babak dinamis dari DB per PRD 2.3)
-- -----------------------------------------------------------------------------
INSERT INTO babak (id, urutan, nama, tipe, asal_peserta, aturan_seleksi, status) VALUES
  (1, 1, 'Symphonic Math', 'angka_cepat', 'semua', '{"mode": "per_prodi", "per_prodi": 2, "kuota": 20}'::jsonb, 'aktif'),
  (2, 2, 'Death Match', 'angka_cepat', 'gagal', '{"mode": "top_n", "kuota": 10}'::jsonb, 'draft'),
  (3, 3, 'Babak 2', 'angka_cepat', 'lolos', '{"mode": "top_n", "kuota": 6}'::jsonb, 'draft'),
  (4, 4, 'Final Top 6', 'pilihan_ganda', 'lolos', '{"mode": "top_n", "kuota": 3}'::jsonb, 'draft')
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  tipe = EXCLUDED.tipe,
  aturan_seleksi = EXCLUDED.aturan_seleksi,
  status = EXCLUDED.status;

-- -----------------------------------------------------------------------------
-- 5. SEED MULTI-RONDE (Siap diisi kunci jauh sebelum hari H)
-- -----------------------------------------------------------------------------
INSERT INTO rounds (
  id, babak_id, urutan, nama, jenis_jawaban, boleh_desimal, boleh_negatif,
  status, pengiriman, mulai_at, batas_detik, kuota_lolos, mode_lolos, hanya_lolos_sebelumnya
) VALUES
  (1, 1, 1, 'Ronde 1', 'angka', true, true, 'aktif', 'tutup', NULL, 60, 20, 'per_prodi', false),
  (2, 1, 2, 'Ronde 2', 'angka', true, true, 'draft', 'tutup', NULL, 60, 20, 'per_prodi', false),
  (3, 1, 3, 'Ronde 3', 'angka', true, true, 'draft', 'tutup', NULL, 60, 20, 'per_prodi', false),
  (4, 2, 1, 'Ronde 1', 'angka', true, true, 'draft', 'tutup', NULL, 60, 10, 'top_n', false),
  (5, 3, 1, 'Pos Not Musik', 'angka', true, true, 'draft', 'tutup', NULL, 120, 6, 'top_n', false),
  (6, 3, 2, 'Pos Laser', 'angka', true, true, 'draft', 'tutup', NULL, 120, 6, 'top_n', false),
  (7, 3, 3, 'Pos Pelangi', 'kata', false, false, 'draft', 'tutup', NULL, 120, 6, 'top_n', false),
  (8, 4, 1, 'Soal 1', 'huruf', false, false, 'draft', 'tutup', NULL, 45, 3, 'top_n', false)
ON CONFLICT (id) DO UPDATE SET
  babak_id = EXCLUDED.babak_id,
  urutan = EXCLUDED.urutan,
  nama = EXCLUDED.nama,
  jenis_jawaban = EXCLUDED.jenis_jawaban,
  mode_lolos = EXCLUDED.mode_lolos,
  status = EXCLUDED.status;

-- -----------------------------------------------------------------------------
-- 6. SEED KUNCI RAHASIA (Di round_secrets, terisolasi)
-- -----------------------------------------------------------------------------
INSERT INTO round_secrets (round_id, kunci, kunci_num, updated_by) VALUES
  (1, '42', 42.0, 'Superadmin Utama'),
  (2, '18,5', 18.5, 'Superadmin Utama'),
  (3, '-7', -7.0, 'Superadmin Utama')
ON CONFLICT (round_id) DO UPDATE SET
  kunci = EXCLUDED.kunci,
  kunci_num = EXCLUDED.kunci_num,
  updated_at = now();

-- -----------------------------------------------------------------------------
-- 7. SEED SETTINGS SISTEM
-- -----------------------------------------------------------------------------
INSERT INTO settings (key, value, description) VALUES
  ('is_practice', 'false', 'Mode Latihan (true) vs Acara (false)'),
  ('reveal_after_final', 'true', 'Tampilkan jawaban dan selisih di Display setelah finalisasi'),
  ('submission_cooldown_seconds', '2', 'Jeda minimal antar kiriman per peserta'),
  ('max_attempts_per_round', '200', 'Batas maksimal kiriman per peserta per ronde'),
  ('tiebreak', 'fastest_time', 'Aturan pembeda seri: fastest_time')
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  description = EXCLUDED.description;

-- -----------------------------------------------------------------------------
-- 8. SUPABASE STORAGE BUCKET: participant-photos
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'participant-photos',
  'participant-photos',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read participant photos" ON storage.objects;
CREATE POLICY "Public read participant photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'participant-photos');

DROP POLICY IF EXISTS "Allow photo upload" ON storage.objects;
CREATE POLICY "Allow photo upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'participant-photos');

-- -----------------------------------------------------------------------------
-- 9. INITIAL AUDIT LOG
-- -----------------------------------------------------------------------------
INSERT INTO audit_log (pelaku, aksi, detail)
VALUES ('SYSTEM', 'SEED_INIT', 'Sistem di-seed dengan 10 prodi UISI, 25 peserta testing panitia beserta foto, dan Babak 1 (seleksi 2 terbaik per prodi)');

-- -----------------------------------------------------------------------------
-- 10. RESET SERIAL SEQUENCES (Wajib setelah INSERT ID eksplisit agar + Tambah Ronde dll aman)
-- -----------------------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('prodi', 'id'), coalesce(max(id), 1)) FROM prodi;
SELECT setval(pg_get_serial_sequence('accounts', 'id'), coalesce(max(id), 1)) FROM accounts;
SELECT setval(pg_get_serial_sequence('participants', 'id'), coalesce(max(id), 1)) FROM participants;
SELECT setval(pg_get_serial_sequence('babak', 'id'), coalesce(max(id), 1)) FROM babak;
SELECT setval(pg_get_serial_sequence('rounds', 'id'), coalesce(max(id), 1)) FROM rounds;
