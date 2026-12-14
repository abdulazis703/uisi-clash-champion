-- =============================================================================
-- SISTEM KOMPETISI UCC 2027 (PRD v1.2)
-- SUPABASE POSTGRESQL SCHEMA, RLS & RPC FUNCTIONS
-- Catatan: Debat Babak 3 tidak memakai sistem (tidak ada tabel rubric/judge_scores)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABEL PRODI (10 Program Studi UISI)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prodi (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE
);

-- -----------------------------------------------------------------------------
-- 2. TABEL ACCOUNTS (Hanya Superadmin & Admin; tanpa role Juri)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS accounts (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'admin')),
  pin_hash TEXT NOT NULL,
  batas_pos INTEGER,
  aktif BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 3. TABEL PARTICIPANTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS participants (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  prodi_id INTEGER REFERENCES prodi(id) ON DELETE SET NULL,
  nim TEXT,
  kode_akses TEXT NOT NULL UNIQUE,
  foto_path TEXT,
  tampilkan_foto BOOLEAN NOT NULL DEFAULT true,
  device_id TEXT,
  aktif BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_participants_prodi ON participants(prodi_id);
CREATE INDEX IF NOT EXISTS idx_participants_kode ON participants(kode_akses);

-- -----------------------------------------------------------------------------
-- 4. TABEL BABAK (PRD v1.2 Bagian 12 - Nama babak dinamis dari DB)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS babak (
  id SERIAL PRIMARY KEY,
  urutan INTEGER NOT NULL,
  nama TEXT NOT NULL,
  tipe TEXT NOT NULL DEFAULT 'angka_cepat' CHECK (tipe IN ('angka_cepat', 'pilihan_ganda', 'manual', 'papan_skor')),
  asal_peserta TEXT NOT NULL DEFAULT 'semua' CHECK (asal_peserta IN ('semua', 'lolos', 'gagal')),
  aturan_seleksi JSONB NOT NULL DEFAULT '{"mode": "per_prodi", "per_prodi": 2, "kuota": 20}'::jsonb,
  poin INTEGER NOT NULL DEFAULT 1,
  tie_break TEXT NOT NULL DEFAULT 'fastest_time',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'aktif', 'selesai')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 5. TABEL ROUNDS (Ronde di dalam Babak - Tanpa Kunci Jawaban)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rounds (
  id SERIAL PRIMARY KEY,
  babak_id INTEGER REFERENCES babak(id) ON DELETE CASCADE,
  urutan INTEGER NOT NULL,
  nama TEXT NOT NULL,
  jenis_jawaban TEXT NOT NULL DEFAULT 'angka' CHECK (jenis_jawaban IN ('angka', 'kata', 'huruf')),
  boleh_desimal BOOLEAN NOT NULL DEFAULT true,
  boleh_negatif BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'aktif', 'selesai')),
  pengiriman TEXT NOT NULL DEFAULT 'tutup' CHECK (pengiriman IN ('buka', 'tutup')),
  mulai_at TIMESTAMPTZ,
  batas_detik INTEGER,
  kuota_lolos INTEGER NOT NULL DEFAULT 20,
  mode_lolos TEXT NOT NULL DEFAULT 'per_prodi' CHECK (mode_lolos IN ('per_prodi', 'top_n', 'benar')),
  hanya_lolos_sebelumnya BOOLEAN NOT NULL DEFAULT false,
  final_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rounds_status ON rounds(status, pengiriman);

-- -----------------------------------------------------------------------------
-- 6. TABEL PRIVAT ROUND_SECRETS (Kunci Jawaban Terisolasi Penuh)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS round_secrets (
  round_id INTEGER PRIMARY KEY REFERENCES rounds(id) ON DELETE CASCADE,
  kunci TEXT NOT NULL,
  kunci_num DOUBLE PRECISION,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT
);

-- -----------------------------------------------------------------------------
-- 7. TABEL TEAMS & TEAM_MEMBERS (Fase 2 - Babak 2 Berkelompok)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teams (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  babak_asal INTEGER REFERENCES babak(id) ON DELETE SET NULL,
  terkunci BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS team_members (
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  PRIMARY KEY (team_id, participant_id)
);

-- -----------------------------------------------------------------------------
-- 8. TABEL POS & POS_RUNS (Fase 2 - Babak 2 Posko)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pos (
  id SERIAL PRIMARY KEY,
  babak_id INTEGER NOT NULL REFERENCES babak(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  ruang TEXT
);

CREATE TABLE IF NOT EXISTS pos_runs (
  id BIGSERIAL PRIMARY KEY,
  pos_id INTEGER NOT NULL REFERENCES pos(id) ON DELETE CASCADE,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  masuk_at TIMESTAMPTZ,
  selesai_at TIMESTAMPTZ,
  koreksi_manual BOOLEAN
);

-- -----------------------------------------------------------------------------
-- 9. TABEL ATTEMPTS (Riwayat Kiriman Jawaban)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attempts (
  id BIGSERIAL PRIMARY KEY,
  round_id INTEGER NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  participant_id INTEGER REFERENCES participants(id) ON DELETE CASCADE,
  team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
  nilai TEXT NOT NULL,
  nilai_num DOUBLE PRECISION,
  selisih_e6 BIGINT NOT NULL DEFAULT 0,
  benar BOOLEAN NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ms_sejak_buka INTEGER NOT NULL DEFAULT 0,
  sumber TEXT NOT NULL DEFAULT 'peserta' CHECK (sumber IN ('peserta', 'manual', 'pengawas')),
  nonce TEXT,
  CONSTRAINT uq_round_participant_nonce UNIQUE (round_id, participant_id, nonce)
);

CREATE INDEX IF NOT EXISTS idx_attempts_ranking ON attempts(round_id, participant_id, selisih_e6, ms_sejak_buka);
CREATE INDEX IF NOT EXISTS idx_attempts_round ON attempts(round_id, submitted_at DESC);

-- -----------------------------------------------------------------------------
-- 10. TABEL STANDINGS & QUALIFICATIONS (Status Kelolosan per Babak/Ronde)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS standings (
  babak_id INTEGER NOT NULL REFERENCES babak(id) ON DELETE CASCADE,
  unit_id INTEGER NOT NULL,
  peringkat INTEGER,
  status TEXT NOT NULL CHECK (status IN ('lolos', 'gugur', 'deathmatch')),
  sumber TEXT NOT NULL DEFAULT 'otomatis' CHECK (sumber IN ('otomatis', 'manual')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (babak_id, unit_id)
);

CREATE TABLE IF NOT EXISTS qualifications (
  round_id INTEGER NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  lolos BOOLEAN NOT NULL,
  sumber TEXT NOT NULL DEFAULT 'otomatis' CHECK (sumber IN ('otomatis', 'manual')),
  catatan TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (round_id, participant_id)
);

-- -----------------------------------------------------------------------------
-- 11. TABEL SETTINGS & AUDIT_LOG
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  waktu TIMESTAMPTZ NOT NULL DEFAULT now(),
  pelaku TEXT NOT NULL,
  aksi TEXT NOT NULL,
  detail TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_waktu ON audit_log(waktu DESC);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
ALTER TABLE prodi ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE babak ENABLE ROW LEVEL SECURITY;
ALTER TABLE rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE round_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read prodi" ON prodi;
CREATE POLICY "Public read prodi" ON prodi FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read participants" ON participants;
CREATE POLICY "Public read participants" ON participants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read babak" ON babak;
CREATE POLICY "Public read babak" ON babak FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read rounds" ON rounds;
CREATE POLICY "Public read rounds" ON rounds FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read teams" ON teams;
CREATE POLICY "Public read teams" ON teams FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read team_members" ON team_members;
CREATE POLICY "Public read team_members" ON team_members FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read pos" ON pos;
CREATE POLICY "Public read pos" ON pos FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read pos_runs" ON pos_runs;
CREATE POLICY "Public read pos_runs" ON pos_runs FOR SELECT USING (true);

-- round_secrets TERKUNCI TOTAL (tidak ada SELECT policy)
DROP POLICY IF EXISTS "No public read round_secrets" ON round_secrets;

DROP POLICY IF EXISTS "Public read attempts" ON attempts;
CREATE POLICY "Public read attempts" ON attempts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read standings" ON standings;
CREATE POLICY "Public read standings" ON standings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read qualifications" ON qualifications;
CREATE POLICY "Public read qualifications" ON qualifications FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read settings" ON settings;
CREATE POLICY "Public read settings" ON settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Read audit log" ON audit_log;
CREATE POLICY "Read audit log" ON audit_log FOR SELECT USING (true);

-- =============================================================================
-- HELPER & RPC FUNCTIONS (SECURITY DEFINER)
-- =============================================================================

CREATE OR REPLACE FUNCTION internal_verify_account(p_pin TEXT)
RETURNS TABLE (id INTEGER, nama TEXT, role TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT a.id, a.nama, a.role
  FROM accounts a
  WHERE a.aktif = true
    AND (
      a.pin_hash = p_pin
      OR a.pin_hash = encode(digest(p_pin, 'sha256'), 'hex')
    )
  LIMIT 1;
END;
$$;

CREATE OR REPLACE FUNCTION verify_pin(p_pin TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);

  IF v_account.id IS NULL THEN
    RETURN jsonb_build_object('valid', false, 'error', 'PIN tidak cocok');
  END IF;

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (v_account.nama, 'LOGIN', 'Masuk sebagai ' || v_account.role);

  RETURN jsonb_build_object(
    'valid', true,
    'account_id', v_account.id,
    'nama', v_account.nama,
    'role', v_account.role
  );
END;
$$;

CREATE OR REPLACE FUNCTION save_round_key(
  p_pin TEXT,
  p_round_id INTEGER,
  p_kunci TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
  v_round RECORD;
  v_clean_kunci TEXT;
  v_kunci_num DOUBLE PRECISION := NULL;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL OR v_account.role <> 'superadmin' THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Superadmin yang berhak mengatur kunci jawaban';
  END IF;

  SELECT * INTO v_round FROM rounds WHERE id = p_round_id;
  IF v_round.id IS NULL THEN
    RAISE EXCEPTION 'Ronde tidak ditemukan';
  END IF;

  IF v_round.jenis_jawaban = 'angka' THEN
    v_clean_kunci := trim(replace(p_kunci, ',', '.'));
    BEGIN
      v_kunci_num := v_clean_kunci::DOUBLE PRECISION;
    EXCEPTION WHEN OTHERS THEN
      RAISE EXCEPTION 'Format kunci jawaban tidak valid. Harus berupa angka.';
    END;
  ELSIF v_round.jenis_jawaban = 'huruf' THEN
    v_clean_kunci := upper(trim(p_kunci));
    IF v_clean_kunci !~ '^[A-E]$' THEN
      RAISE EXCEPTION 'Format kunci pilihan ganda harus berupa huruf A sampai E.';
    END IF;
  END IF;

  INSERT INTO round_secrets (round_id, kunci, kunci_num, updated_at, updated_by)
  VALUES (p_round_id, trim(p_kunci), v_kunci_num, now(), v_account.nama)
  ON CONFLICT (round_id) DO UPDATE SET
    kunci = EXCLUDED.kunci,
    kunci_num = EXCLUDED.kunci_num,
    updated_at = now(),
    updated_by = EXCLUDED.updated_by;

  DELETE FROM attempts WHERE round_id = p_round_id;
  DELETE FROM qualifications WHERE round_id = p_round_id;

  UPDATE rounds
  SET mulai_at = NULL, final_at = NULL
  WHERE id = p_round_id;

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (v_account.nama, 'SIMPAN_KUNCI', 'Menyetel kunci jawaban dan mengosongkan percobaan ronde ' || p_round_id);

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Kunci jawaban berhasil disimpan dan data percobaan ronde direset'
  );
END;
$$;

CREATE OR REPLACE FUNCTION submit_answer(
  p_participant_id INTEGER,
  p_kode_akses TEXT,
  p_round_id INTEGER,
  p_nilai TEXT,
  p_sumber TEXT DEFAULT 'peserta',
  p_nonce TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_part RECORD;
  v_round RECORD;
  v_secret RECORD;
  v_clean_nilai TEXT;
  v_nilai_num DOUBLE PRECISION;
  v_selisih_e6 BIGINT;
  v_benar BOOLEAN;
  v_ms_sejak_buka INTEGER;
  v_last_attempt_at TIMESTAMPTZ;
  v_attempt_count INTEGER;
  v_already_correct BOOLEAN;
  v_rank INTEGER;
  v_attempt_id BIGINT;
  v_now TIMESTAMPTZ := now();
  v_detik_text TEXT;
BEGIN
  SELECT id, nama, kode_akses, device_id, aktif INTO v_part
  FROM participants WHERE id = p_participant_id;

  IF v_part.id IS NULL THEN
    RAISE EXCEPTION 'Peserta tidak ditemukan';
  END IF;

  IF v_part.kode_akses <> upper(trim(p_kode_akses)) THEN
    RAISE EXCEPTION 'Kode akses tidak cocok';
  END IF;

  SELECT * INTO v_round FROM rounds WHERE id = p_round_id;
  IF v_round.id IS NULL THEN
    RAISE EXCEPTION 'Ronde tidak ditemukan';
  END IF;

  IF v_round.status <> 'aktif' OR v_round.pengiriman <> 'buka' THEN
    RAISE EXCEPTION 'Pengiriman sudah ditutup';
  END IF;

  IF v_round.hanya_lolos_sebelumnya AND v_round.urutan > 1 THEN
    PERFORM 1 FROM qualifications q
    JOIN rounds r_prev ON r_prev.id = q.round_id
    WHERE q.participant_id = p_participant_id
      AND r_prev.urutan = (v_round.urutan - 1)
      AND q.lolos = true;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Kamu tidak ikut babak ini';
    END IF;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM attempts
    WHERE round_id = p_round_id AND participant_id = p_participant_id AND benar = true
  ) INTO v_already_correct;

  IF v_already_correct THEN
    SELECT id, ms_sejak_buka INTO v_attempt_id, v_ms_sejak_buka
    FROM attempts
    WHERE round_id = p_round_id AND participant_id = p_participant_id AND benar = true
    LIMIT 1;

    v_detik_text := to_char(round(v_ms_sejak_buka / 1000.0, 2), 'FM999990.00');
    RETURN jsonb_build_object(
      'status', 'benar',
      'benar', true,
      'rank', 1,
      'ms_sejak_buka', v_ms_sejak_buka,
      'detik', replace(v_detik_text, '.', ','),
      'message', 'Jawabanmu benar dan sudah tercatat'
    );
  END IF;

  SELECT submitted_at INTO v_last_attempt_at
  FROM attempts
  WHERE round_id = p_round_id AND participant_id = p_participant_id
  ORDER BY submitted_at DESC
  LIMIT 1;

  IF v_last_attempt_at IS NOT NULL AND (v_now - v_last_attempt_at) < interval '2 seconds' THEN
    RAISE EXCEPTION 'Tunggu sebentar sebelum mengirim lagi';
  END IF;

  SELECT count(*) INTO v_attempt_count
  FROM attempts
  WHERE round_id = p_round_id AND participant_id = p_participant_id;

  IF v_attempt_count >= 200 THEN
    RAISE EXCEPTION 'Batas percobaan untuk ronde ini sudah habis';
  END IF;

  SELECT * INTO v_secret FROM round_secrets WHERE round_id = p_round_id;
  IF v_secret.round_id IS NULL THEN
    RAISE EXCEPTION 'Kunci jawaban belum disetel oleh panitia';
  END IF;

  IF v_round.jenis_jawaban = 'angka' THEN
    v_clean_nilai := trim(replace(p_nilai, ',', '.'));

    IF v_clean_nilai !~ '^-?\d+(\.\d+)?$' THEN
      RAISE EXCEPTION 'Jawaban harus berupa angka';
    END IF;

    IF NOT v_round.boleh_negatif AND v_clean_nilai ~ '^-' THEN
      RAISE EXCEPTION 'Jawaban tidak boleh bertanda minus';
    END IF;

    IF NOT v_round.boleh_desimal AND v_clean_nilai ~ '\.' THEN
      RAISE EXCEPTION 'Jawaban harus berupa bilangan bulat';
    END IF;

    v_nilai_num := v_clean_nilai::DOUBLE PRECISION;
    v_selisih_e6 := round(abs(v_nilai_num - v_secret.kunci_num) * 1000000)::BIGINT;
    v_benar := (v_selisih_e6 = 0);

  ELSIF v_round.jenis_jawaban = 'huruf' THEN
    v_clean_nilai := upper(trim(p_nilai));
    IF v_clean_nilai !~ '^[A-E]$' THEN
      RAISE EXCEPTION 'Jawaban pilihan ganda harus berupa huruf A sampai E';
    END IF;
    v_nilai_num := NULL;
    v_benar := (v_clean_nilai = upper(trim(v_secret.kunci)));
    v_selisih_e6 := CASE WHEN v_benar THEN 0 ELSE 1000000 END;

  ELSE
    -- Jenis jawaban 'kata' (Babak 2 Pos Pelangi): abaikan huruf besar, spasi berlebih, tanda baca
    v_clean_nilai := lower(regexp_replace(trim(p_nilai), '[^a-zA-Z0-9\s]', '', 'g'));
    v_clean_nilai := regexp_replace(v_clean_nilai, '\s+', ' ', 'g');
    v_nilai_num := NULL;
    v_benar := EXISTS (
      SELECT 1
      FROM unnest(string_to_array(v_secret.kunci, ',')) AS var_kunci
      WHERE lower(regexp_replace(regexp_replace(trim(var_kunci), '[^a-zA-Z0-9\s]', '', 'g'), '\s+', ' ', 'g')) = v_clean_nilai
    );
    v_selisih_e6 := CASE WHEN v_benar THEN 0 ELSE 1000000 END;
  END IF;

  IF v_round.mulai_at IS NOT NULL THEN
    v_ms_sejak_buka := greatest(0, floor(extract(epoch from (v_now - v_round.mulai_at)) * 1000)::INTEGER);
  ELSE
    v_ms_sejak_buka := 0;
  END IF;

  INSERT INTO attempts (
    round_id, participant_id, nilai, nilai_num, selisih_e6, benar,
    submitted_at, ms_sejak_buka, sumber, nonce
  )
  VALUES (
    p_round_id, p_participant_id, p_nilai, v_nilai_num, v_selisih_e6, v_benar,
    v_now, v_ms_sejak_buka, p_sumber, p_nonce
  )
  RETURNING id INTO v_attempt_id;

  WITH best_attempts AS (
    SELECT DISTINCT ON (participant_id)
      participant_id,
      selisih_e6 AS min_selisih,
      ms_sejak_buka AS min_waktu,
      id AS first_id
    FROM attempts
    WHERE round_id = p_round_id
    ORDER BY participant_id, selisih_e6 ASC, ms_sejak_buka ASC, id ASC
  ),
  ranked AS (
    SELECT
      participant_id,
      row_number() OVER (ORDER BY min_selisih ASC, min_waktu ASC, first_id ASC) AS pos
    FROM best_attempts
  )
  SELECT pos INTO v_rank FROM ranked WHERE participant_id = p_participant_id;

  v_detik_text := to_char(round(v_ms_sejak_buka / 1000.0, 2), 'FM999990.00');

  RETURN jsonb_build_object(
    'status', CASE WHEN v_benar THEN 'benar' ELSE 'salah' END,
    'benar', v_benar,
    'rank', coalesce(v_rank, 1),
    'ms_sejak_buka', v_ms_sejak_buka,
    'detik', replace(v_detik_text, '.', ','),
    'attempt_id', v_attempt_id
  );
END;
$$;

-- -----------------------------------------------------------------------------
-- RPC 4: finalize_round
-- PRD v1.2 Bagian 10.2: Default Babak 1 adalah 2 terbaik per prodi!
-- Mendukung mode 'per_prodi', 'top_n', dan 'benar'.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION finalize_round(
  p_pin TEXT,
  p_round_id INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
  v_round RECORD;
  v_kuota INTEGER;
  v_total_lolos INTEGER := 0;
  v_total_deathmatch INTEGER := 0;
  v_now TIMESTAMPTZ := now();
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL OR v_account.role <> 'superadmin' THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Superadmin yang berhak memfinalisasi hasil';
  END IF;

  SELECT * INTO v_round FROM rounds WHERE id = p_round_id;
  IF v_round.id IS NULL THEN
    RAISE EXCEPTION 'Ronde tidak ditemukan';
  END IF;

  v_kuota := coalesce(v_round.kuota_lolos, 20);
  DELETE FROM qualifications WHERE round_id = p_round_id;

  IF v_round.mode_lolos = 'per_prodi' THEN
    -- PRD 10.2: 2 terbaik per prodi (diperingkat dari kedekatan jawaban -> waktu tercepat)
    WITH best_attempts AS (
      SELECT DISTINCT ON (participant_id)
        participant_id,
        selisih_e6,
        ms_sejak_buka,
        id AS first_id
      FROM attempts
      WHERE round_id = p_round_id
      ORDER BY participant_id, selisih_e6 ASC, ms_sejak_buka ASC, id ASC
    ),
    prodi_ranked AS (
      SELECT
        p.id AS participant_id,
        p.prodi_id,
        row_number() OVER (
          PARTITION BY p.prodi_id
          ORDER BY
            CASE WHEN ba.participant_id IS NOT NULL THEN 0 ELSE 1 END ASC,
            ba.selisih_e6 ASC NULLS LAST,
            ba.ms_sejak_buka ASC NULLS LAST,
            ba.first_id ASC NULLS LAST,
            p.nama ASC
        ) AS prodi_pos
      FROM participants p
      LEFT JOIN best_attempts ba ON ba.participant_id = p.id
      WHERE p.aktif = true
    )
    INSERT INTO qualifications (round_id, participant_id, lolos, sumber)
    SELECT
      p_round_id,
      pr.participant_id,
      (pr.prodi_pos <= 2),
      'otomatis'
    FROM prodi_ranked pr;

  ELSIF v_round.mode_lolos = 'top_n' THEN
    WITH best_attempts AS (
      SELECT DISTINCT ON (participant_id)
        participant_id,
        selisih_e6,
        ms_sejak_buka,
        id AS first_id
      FROM attempts
      WHERE round_id = p_round_id
      ORDER BY participant_id, selisih_e6 ASC, ms_sejak_buka ASC, id ASC
    ),
    ranked AS (
      SELECT
        participant_id,
        row_number() OVER (ORDER BY selisih_e6 ASC, ms_sejak_buka ASC, first_id ASC) AS pos
      FROM best_attempts
    )
    INSERT INTO qualifications (round_id, participant_id, lolos, sumber)
    SELECT p_round_id, p.id, coalesce(r.pos <= v_kuota, false), 'otomatis'
    FROM participants p
    LEFT JOIN ranked r ON r.participant_id = p.id
    WHERE p.aktif = true;

  ELSE
    INSERT INTO qualifications (round_id, participant_id, lolos, sumber)
    SELECT
      p_round_id,
      p.id,
      EXISTS (
        SELECT 1 FROM attempts a
        WHERE a.round_id = p_round_id AND a.participant_id = p.id AND a.benar = true
      ),
      'otomatis'
    FROM participants p
    WHERE p.aktif = true;
  END IF;

  -- Sinkronkan ke standings jika ronde punya babak_id
  IF v_round.babak_id IS NOT NULL THEN
    DELETE FROM standings WHERE babak_id = v_round.babak_id;
    INSERT INTO standings (babak_id, unit_id, status, sumber)
    SELECT
      v_round.babak_id,
      q.participant_id,
      CASE WHEN q.lolos THEN 'lolos' ELSE 'deathmatch' END,
      q.sumber
    FROM qualifications q
    WHERE q.round_id = p_round_id;
  END IF;

  UPDATE rounds SET final_at = v_now, pengiriman = 'tutup' WHERE id = p_round_id;

  SELECT count(*) INTO v_total_lolos FROM qualifications WHERE round_id = p_round_id AND lolos = true;
  SELECT count(*) INTO v_total_deathmatch FROM qualifications WHERE round_id = p_round_id AND lolos = false;

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (
    v_account.nama,
    'FINALISASI_HASIL',
    format('Finalisasi ronde %s (%s): %s lolos, %s deathmatch', p_round_id, v_round.mode_lolos, v_total_lolos, v_total_deathmatch)
  );

  RETURN jsonb_build_object(
    'success', true,
    'final_at', v_now,
    'total_lolos', v_total_lolos,
    'total_deathmatch', v_total_deathmatch
  );
END;
$$;

CREATE OR REPLACE FUNCTION admin_control_round(
  p_pin TEXT,
  p_round_id INTEGER,
  p_action TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
  v_round RECORD;
  v_attempt_count INTEGER;
  v_now TIMESTAMPTZ := now();
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL THEN
    RAISE EXCEPTION 'PIN tidak valid';
  END IF;

  SELECT * INTO v_round FROM rounds WHERE id = p_round_id;
  IF v_round.id IS NULL THEN
    RAISE EXCEPTION 'Ronde tidak ditemukan';
  END IF;

  IF p_action = 'aktifkan' THEN
    -- PRD L-12: Jadikan ronde aktif (pengiriman ronde sebelumnya otomatis ditutup)
    UPDATE rounds
    SET
      pengiriman = 'tutup',
      status = CASE
        WHEN id = p_round_id THEN 'aktif'
        WHEN status = 'aktif' AND EXISTS (SELECT 1 FROM attempts a WHERE a.round_id = rounds.id) THEN 'selesai'
        WHEN status = 'aktif' THEN 'draft'
        ELSE status
      END
    WHERE id IS NOT NULL;

    -- Sinkronkan status babak aktif
    IF v_round.babak_id IS NOT NULL THEN
      UPDATE babak
      SET status = CASE WHEN id = v_round.babak_id THEN 'aktif' ELSE 'draft' END
      WHERE id IS NOT NULL;
    END IF;
  ELSIF p_action = 'buka' THEN
    SELECT count(*) INTO v_attempt_count FROM attempts WHERE round_id = p_round_id;
    IF v_round.mulai_at IS NULL OR v_attempt_count = 0 THEN
      UPDATE rounds SET mulai_at = v_now, pengiriman = 'buka' WHERE id = p_round_id;
    ELSE
      UPDATE rounds SET pengiriman = 'buka' WHERE id = p_round_id;
    END IF;
  ELSIF p_action = 'tutup' THEN
    UPDATE rounds SET pengiriman = 'tutup' WHERE id = p_round_id;
  ELSIF p_action = '+15s' THEN
    UPDATE rounds SET batas_detik = coalesce(batas_detik, 60) + 15 WHERE id = p_round_id;
  ELSE
    RAISE EXCEPTION 'Aksi tidak dikenal: %', p_action;
  END IF;

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (v_account.nama, 'KONTROL_RONDE', format('Aksi %s pada ronde %s', p_action, p_round_id));

  SELECT * INTO v_round FROM rounds WHERE id = p_round_id;
  RETURN jsonb_build_object('success', true, 'round', row_to_json(v_round));
END;
$$;

CREATE OR REPLACE FUNCTION get_display_leaderboard(p_round_id INTEGER)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_round RECORD;
  v_is_final BOOLEAN;
  v_result JSONB;
BEGIN
  SELECT * INTO v_round FROM rounds WHERE id = p_round_id;
  IF v_round.id IS NULL THEN
    RETURN jsonb_build_array();
  END IF;

  v_is_final := (v_round.final_at IS NOT NULL);

  WITH babak_rounds AS (
    SELECT id FROM rounds
    WHERE (v_round.babak_id IS NOT NULL AND babak_id = v_round.babak_id)
       OR (v_round.babak_id IS NULL AND id = p_round_id)
  ),
  best_per_round AS (
    SELECT DISTINCT ON (a.round_id, a.participant_id)
      a.round_id,
      a.participant_id,
      a.nilai,
      a.selisih_e6,
      a.ms_sejak_buka,
      a.benar,
      a.id AS first_id
    FROM attempts a
    JOIN babak_rounds br ON br.id = a.round_id
    ORDER BY a.round_id, a.participant_id, a.selisih_e6 ASC, a.ms_sejak_buka ASC, a.id ASC
  ),
  agg_scores AS (
    -- PRD 10.1 Banyak ronde: (1) jumlah tepat terbanyak, (2) total selisih terkecil, (3) total waktu terkecil
    SELECT
      participant_id,
      count(*) AS ronde_dijawab,
      count(*) FILTER (WHERE benar = true) AS jumlah_tepat,
      sum(selisih_e6)::BIGINT AS total_selisih_e6,
      sum(ms_sejak_buka)::BIGINT AS total_ms,
      min(first_id) AS first_id,
      max(nilai) FILTER (WHERE round_id = p_round_id) AS current_nilai
    FROM best_per_round
    GROUP BY participant_id
  ),
  participant_scores AS (
    SELECT
      p.id AS participant_id,
      p.nama,
      p.prodi_id,
      coalesce(pr.nama, 'UISI') AS prodi,
      p.nim,
      p.foto_path,
      p.tampilkan_foto,
      ags.current_nilai AS nilai,
      coalesce(ags.jumlah_tepat, 0) AS jumlah_tepat,
      coalesce(ags.ronde_dijawab, 0) AS ronde_dijawab,
      ags.total_selisih_e6 AS selisih_e6,
      ags.total_ms AS ms_sejak_buka,
      ags.first_id,
      q.lolos,
      CASE WHEN ags.participant_id IS NOT NULL THEN 1 ELSE 0 END AS has_attempt
    FROM participants p
    LEFT JOIN prodi pr ON pr.id = p.prodi_id
    LEFT JOIN agg_scores ags ON ags.participant_id = p.id
    LEFT JOIN qualifications q ON q.round_id = p_round_id AND q.participant_id = p.id
    WHERE p.aktif = true
  ),
  ranked AS (
    SELECT
      ps.*,
      row_number() OVER (
        ORDER BY ps.has_attempt DESC, ps.jumlah_tepat DESC, ps.selisih_e6 ASC NULLS LAST, ps.ms_sejak_buka ASC NULLS LAST, ps.first_id ASC NULLS LAST, ps.nama ASC
      ) AS rank,
      row_number() OVER (
        PARTITION BY ps.prodi_id
        ORDER BY ps.has_attempt DESC, ps.jumlah_tepat DESC, ps.selisih_e6 ASC NULLS LAST, ps.ms_sejak_buka ASC NULLS LAST, ps.first_id ASC NULLS LAST, ps.nama ASC
      ) AS prodi_rank
    FROM participant_scores ps
  )
  SELECT jsonb_agg(
    jsonb_build_object(
      'rank', r.rank,
      'prodi_rank', r.prodi_rank,
      'participant_id', r.participant_id,
      'nama', r.nama,
      'prodi_id', r.prodi_id,
      'prodi', r.prodi,
      'nim', r.nim,
      'foto_path', r.foto_path,
      'tampilkan_foto', r.tampilkan_foto,
      'jumlah_tepat', r.jumlah_tepat,
      'ronde_dijawab', r.ronde_dijawab,
      'skor', CASE
        WHEN r.has_attempt = 1 THEN
          replace(to_char(round(greatest(0, 100.0 - (coalesce(r.selisih_e6, 0) / 1000000.0)), 1), 'FM999990.0'), '.', ',')
        ELSE NULL
      END,
      'jawaban', CASE WHEN v_is_final THEN r.nilai ELSE NULL END,
      'selisih', CASE
        WHEN v_is_final AND r.selisih_e6 IS NOT NULL THEN
          CASE
            WHEN r.selisih_e6 = 0 THEN '0,00'
            ELSE replace(to_char(r.selisih_e6 / 1000000.0, 'FM999990.00'), '.', ',')
          END
        ELSE NULL
      END,
      'waktu_detik', CASE
        WHEN r.ms_sejak_buka IS NOT NULL THEN
          replace(to_char(round(r.ms_sejak_buka / 1000.0, 2), 'FM999990.00'), '.', ',')
        ELSE NULL
      END,
      'lolos', CASE
        WHEN v_is_final THEN coalesce(r.lolos, CASE WHEN v_round.mode_lolos = 'per_prodi' THEN (r.prodi_rank <= 2) ELSE (r.rank <= v_round.kuota_lolos) END)
        ELSE NULL
      END,
      'status_cap', CASE
        WHEN v_is_final AND NOT coalesce(r.lolos, CASE WHEN v_round.mode_lolos = 'per_prodi' THEN (r.prodi_rank <= 2) ELSE (r.rank <= v_round.kuota_lolos) END) THEN 'DEATHMATCH'
        ELSE NULL
      END
    )
    ORDER BY r.rank ASC
  ) INTO v_result
  FROM ranked r;

  RETURN coalesce(v_result, jsonb_build_array());
END;
$$;

CREATE OR REPLACE FUNCTION admin_manual_submit(
  p_pin TEXT,
  p_participant_id INTEGER,
  p_round_id INTEGER,
  p_nilai TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
  v_kode_akses TEXT;
  v_sub_result JSONB;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL THEN
    RAISE EXCEPTION 'PIN tidak valid';
  END IF;

  SELECT kode_akses INTO v_kode_akses FROM participants WHERE id = p_participant_id;
  v_sub_result := submit_answer(p_participant_id, v_kode_akses, p_round_id, p_nilai, 'manual');

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (v_account.nama, 'INPUT_MANUAL', format('Input manual untuk peserta %s pada ronde %s', p_participant_id, p_round_id));

  RETURN jsonb_build_object('success', true, 'message', 'Tercatat');
END;
$$;

CREATE OR REPLACE FUNCTION admin_release_participant(
  p_pin TEXT,
  p_participant_id INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL THEN
    RAISE EXCEPTION 'PIN tidak valid';
  END IF;

  UPDATE participants SET device_id = NULL WHERE id = p_participant_id;

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (v_account.nama, 'LEPAS_NAMA', format('Melepas perangkat peserta ID %s', p_participant_id));

  RETURN jsonb_build_object('success', true, 'message', 'Nama peserta berhasil dilepas dari perangkat');
END;
$$;

CREATE OR REPLACE FUNCTION toggle_practice_mode(
  p_pin TEXT,
  p_is_practice BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL THEN
    RAISE EXCEPTION 'PIN tidak valid';
  END IF;

  INSERT INTO settings (key, value, description, updated_at)
  VALUES ('is_practice', p_is_practice::text, 'Mode Latihan / Acara', now())
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (v_account.nama, 'GANTI_MODE', format('Mode sistem diubah ke is_practice = %s', p_is_practice));

  RETURN jsonb_build_object('success', true, 'is_practice', p_is_practice);
END;
$$;

-- -----------------------------------------------------------------------------
-- RPC 10: manage_round (PRD L-11)
-- Tambah (maks 30 ronde per babak) atau hapus ronde (merapatkan urutan)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION manage_round(
  p_pin TEXT,
  p_babak_id INTEGER,
  p_action TEXT,
  p_round_id INTEGER DEFAULT NULL,
  p_nama TEXT DEFAULT NULL,
  p_jenis_jawaban TEXT DEFAULT 'angka'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
  v_babak RECORD;
  v_count INTEGER;
  v_next_urutan INTEGER;
  v_new_id INTEGER;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL THEN
    RAISE EXCEPTION 'PIN tidak valid';
  END IF;

  SELECT * INTO v_babak FROM babak WHERE id = p_babak_id;
  IF v_babak.id IS NULL THEN
    RAISE EXCEPTION 'Babak tidak ditemukan';
  END IF;

  IF p_action = 'tambah' THEN
    SELECT count(*) INTO v_count FROM rounds WHERE babak_id = p_babak_id;
    IF v_count >= 30 THEN
      RAISE EXCEPTION 'Maksimal 30 ronde per babak (PRD L-11)';
    END IF;

    v_next_urutan := v_count + 1;
    INSERT INTO rounds (
      babak_id, urutan, nama, jenis_jawaban, status, pengiriman,
      kuota_lolos, mode_lolos
    ) VALUES (
      p_babak_id,
      v_next_urutan,
      coalesce(nullif(trim(p_nama), ''), 'Ronde ' || v_next_urutan),
      coalesce(p_jenis_jawaban, 'angka'),
      'draft',
      'tutup',
      coalesce((v_babak.aturan_seleksi->>'kuota')::INTEGER, 20),
      coalesce(v_babak.aturan_seleksi->>'mode', 'per_prodi')
    )
    RETURNING id INTO v_new_id;

    INSERT INTO audit_log (pelaku, aksi, detail)
    VALUES (v_account.nama, 'TAMBAH_RONDE', format('Menambah Ronde %s di babak %s', v_next_urutan, v_babak.nama));

    RETURN jsonb_build_object('success', true, 'round_id', v_new_id);

  ELSIF p_action = 'hapus' THEN
    DELETE FROM rounds WHERE id = p_round_id AND babak_id = p_babak_id;

    -- PRD L-11: Rapikan nomor urut saat ronde dihapus
    WITH reordered AS (
      SELECT id, row_number() OVER (ORDER BY urutan ASC, id ASC) AS new_urutan
      FROM rounds
      WHERE babak_id = p_babak_id
    )
    UPDATE rounds r
    SET urutan = re.new_urutan
    FROM reordered re
    WHERE r.id = re.id;

    INSERT INTO audit_log (pelaku, aksi, detail)
    VALUES (v_account.nama, 'HAPUS_RONDE', format('Menghapus ronde ID %s dari babak %s', p_round_id, v_babak.nama));

    RETURN jsonb_build_object('success', true);
  ELSE
    RAISE EXCEPTION 'Aksi tidak dikenal: %', p_action;
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- RPC 11: update_babak_config (Superadmin only)
-- Mengatur Mode Kelolosan dan Kuota Lolos per babak tanpa mengubah kode
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_babak_config(
  p_pin TEXT,
  p_babak_id INTEGER,
  p_mode_lolos TEXT,
  p_kuota_lolos INTEGER,
  p_per_prodi INTEGER DEFAULT 2
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL OR v_account.role <> 'superadmin' THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Superadmin yang berhak mengubah pengaturan babak';
  END IF;

  UPDATE babak
  SET aturan_seleksi = jsonb_build_object(
    'mode', p_mode_lolos,
    'kuota', p_kuota_lolos,
    'per_prodi', p_per_prodi
  )
  WHERE id = p_babak_id;

  UPDATE rounds
  SET mode_lolos = p_mode_lolos, kuota_lolos = p_kuota_lolos
  WHERE babak_id = p_babak_id;

  INSERT INTO audit_log (pelaku, aksi, detail)
  VALUES (
    v_account.nama,
    'ATUR_BABAK',
    format('Babak %s: mode=%s, kuota=%s', p_babak_id, p_mode_lolos, p_kuota_lolos)
  );

  RETURN jsonb_build_object('success', true);
END;
$$;

-- -----------------------------------------------------------------------------
-- RPC 12: get_superadmin_round_keys (Superadmin only)
-- Mengembalikan kunci jawaban hanya jika PIN adalah Superadmin
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_superadmin_round_keys(
  p_pin TEXT,
  p_babak_id INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
  v_result JSONB;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL OR v_account.role <> 'superadmin' THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Superadmin yang dapat melihat kunci jawaban';
  END IF;

  SELECT jsonb_object_agg(r.id::text, rs.kunci)
  INTO v_result
  FROM rounds r
  JOIN round_secrets rs ON rs.round_id = r.id
  WHERE r.babak_id = p_babak_id;

  RETURN coalesce(v_result, '{}'::jsonb);
END;
$$;

-- -----------------------------------------------------------------------------
-- RPC 13: get_panitia_leaderboard (Admin & Superadmin only)
-- Menampilkan hasil inputan peserta, selisih terhadap kunci, skor, dan status lulus/tidak lulus
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_panitia_leaderboard(
  p_pin TEXT,
  p_round_id INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_account RECORD;
  v_round RECORD;
  v_result JSONB;
BEGIN
  SELECT * INTO v_account FROM internal_verify_account(p_pin);
  IF v_account.id IS NULL THEN
    RAISE EXCEPTION 'Akses ditolak: PIN Panitia tidak valid';
  END IF;

  SELECT * INTO v_round FROM rounds WHERE id = p_round_id;
  IF v_round.id IS NULL THEN
    RETURN jsonb_build_array();
  END IF;

  WITH babak_rounds AS (
    SELECT id FROM rounds
    WHERE (v_round.babak_id IS NOT NULL AND babak_id = v_round.babak_id)
       OR (v_round.babak_id IS NULL AND id = p_round_id)
  ),
  best_per_round AS (
    SELECT DISTINCT ON (a.round_id, a.participant_id)
      a.round_id,
      a.participant_id,
      a.nilai,
      a.selisih_e6,
      a.ms_sejak_buka,
      a.benar,
      a.id AS first_id
    FROM attempts a
    JOIN babak_rounds br ON br.id = a.round_id
    ORDER BY a.round_id, a.participant_id, a.selisih_e6 ASC, a.ms_sejak_buka ASC, a.id ASC
  ),
  agg_scores AS (
    SELECT
      participant_id,
      count(*) AS ronde_dijawab,
      count(*) FILTER (WHERE benar = true) AS jumlah_tepat,
      sum(selisih_e6)::BIGINT AS total_selisih_e6,
      sum(ms_sejak_buka)::BIGINT AS total_ms,
      min(first_id) AS first_id,
      max(nilai) FILTER (WHERE round_id = p_round_id) AS current_nilai
    FROM best_per_round
    GROUP BY participant_id
  ),
  participant_scores AS (
    SELECT
      p.id AS participant_id,
      p.nama,
      p.prodi_id,
      coalesce(pr.nama, 'UISI') AS prodi,
      p.nim,
      p.foto_path,
      ags.current_nilai AS nilai,
      coalesce(ags.jumlah_tepat, 0) AS jumlah_tepat,
      coalesce(ags.ronde_dijawab, 0) AS ronde_dijawab,
      ags.total_selisih_e6 AS selisih_e6,
      ags.total_ms AS ms_sejak_buka,
      ags.first_id,
      q.lolos,
      CASE WHEN ags.participant_id IS NOT NULL THEN 1 ELSE 0 END AS has_attempt
    FROM participants p
    LEFT JOIN prodi pr ON pr.id = p.prodi_id
    LEFT JOIN agg_scores ags ON ags.participant_id = p.id
    LEFT JOIN qualifications q ON q.round_id = p_round_id AND q.participant_id = p.id
    WHERE p.aktif = true
  ),
  ranked AS (
    SELECT
      ps.*,
      row_number() OVER (
        ORDER BY ps.has_attempt DESC, ps.jumlah_tepat DESC, ps.selisih_e6 ASC NULLS LAST, ps.ms_sejak_buka ASC NULLS LAST, ps.first_id ASC NULLS LAST, ps.nama ASC
      ) AS rank,
      row_number() OVER (
        PARTITION BY ps.prodi_id
        ORDER BY ps.has_attempt DESC, ps.jumlah_tepat DESC, ps.selisih_e6 ASC NULLS LAST, ps.ms_sejak_buka ASC NULLS LAST, ps.first_id ASC NULLS LAST, ps.nama ASC
      ) AS prodi_rank
    FROM participant_scores ps
  )
  SELECT jsonb_agg(
    jsonb_build_object(
      'rank', r.rank,
      'prodi_rank', r.prodi_rank,
      'participant_id', r.participant_id,
      'nama', r.nama,
      'prodi', r.prodi,
      'nim', r.nim,
      'foto_path', r.foto_path,
      'jawaban', r.nilai,
      'selisih', CASE
        WHEN r.selisih_e6 IS NOT NULL THEN
          CASE
            WHEN r.selisih_e6 = 0 THEN '0,00'
            ELSE replace(to_char(r.selisih_e6 / 1000000.0, 'FM999990.00'), '.', ',')
          END
        ELSE NULL
      END,
      'skor', CASE
        WHEN r.has_attempt = 1 THEN
          replace(to_char(round(greatest(0, 100.0 - (coalesce(r.selisih_e6, 0) / 1000000.0)), 1), 'FM999990.0'), '.', ',')
        ELSE NULL
      END,
      'waktu_detik', CASE
        WHEN r.ms_sejak_buka IS NOT NULL THEN
          replace(to_char(round(r.ms_sejak_buka / 1000.0, 2), 'FM999990.00'), '.', ',')
        ELSE NULL
      END,
      'lulus', coalesce(
        r.lolos,
        CASE
          WHEN v_round.mode_lolos = 'per_prodi' THEN (r.prodi_rank <= 2)
          WHEN v_round.mode_lolos = 'benar' THEN (r.jumlah_tepat > 0)
          ELSE (r.rank <= v_round.kuota_lolos)
        END
      )
    )
    ORDER BY r.rank ASC
  ) INTO v_result
  FROM ranked r;

  RETURN coalesce(v_result, jsonb_build_array());
END;
$$;

-- =============================================================================
-- SUPABASE REALTIME & PERMISSIONS (Untuk setup database dari 0)
-- =============================================================================
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['babak', 'rounds', 'attempts', 'qualifications', 'standings', 'audit_log'] LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE %I', t);
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END LOOP;
END;
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON prodi, participants, babak, rounds, teams, team_members, pos, pos_runs, attempts, standings, qualifications, settings, audit_log TO anon, authenticated;
GRANT EXECUTE ON FUNCTION verify_pin(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION save_round_key(TEXT, INTEGER, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION submit_answer(INTEGER, TEXT, INTEGER, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION finalize_round(TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_control_round(TEXT, INTEGER, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_display_leaderboard(INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_manual_submit(TEXT, INTEGER, INTEGER, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_release_participant(TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION toggle_practice_mode(TEXT, BOOLEAN) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION manage_round(TEXT, INTEGER, TEXT, INTEGER, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION update_babak_config(TEXT, INTEGER, TEXT, INTEGER, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_superadmin_round_keys(TEXT, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_panitia_leaderboard(TEXT, INTEGER) TO anon, authenticated;
