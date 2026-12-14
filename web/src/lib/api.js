import { supabase, isConfigured } from './supabase';
import committeeParticipants from './committeeParticipants.json';

/**
 * Supabase API & RPC Client Service (PRD v1.2)
 * Enforces PRD security: server-side clock, no key leakage, RPC execution.
 * Supports Multi-Babak, Multi-Ronde (max 30/babak), and PRD 10.1 score aggregation.
 */

const localState = {
  isPractice: false,
  babakList: [
    {
      id: 1,
      urutan: 1,
      nama: 'Symphonic Math',
      tipe: 'angka_cepat',
      asal_peserta: 'semua',
      aturan_seleksi: { mode: 'per_prodi', per_prodi: 2, kuota: 20 },
      status: 'aktif',
    },
    {
      id: 2,
      urutan: 2,
      nama: 'Death Match',
      tipe: 'angka_cepat',
      asal_peserta: 'gagal',
      aturan_seleksi: { mode: 'top_n', kuota: 10 },
      status: 'draft',
    },
    {
      id: 3,
      urutan: 3,
      nama: 'Babak 2',
      tipe: 'angka_cepat',
      asal_peserta: 'lolos',
      aturan_seleksi: { mode: 'top_n', kuota: 6 },
      status: 'draft',
    },
    {
      id: 4,
      urutan: 4,
      nama: 'Final Top 6',
      tipe: 'pilihan_ganda',
      asal_peserta: 'lolos',
      aturan_seleksi: { mode: 'top_n', kuota: 3 },
      status: 'draft',
    },
  ],
  rounds: [
    {
      id: 1,
      babak_id: 1,
      urutan: 1,
      nama: 'Ronde 1',
      jenis_jawaban: 'angka',
      status: 'aktif',
      pengiriman: 'buka',
      mulai_at: new Date(Date.now() - 32000).toISOString(),
      batas_detik: 60,
      kuota_lolos: 20,
      mode_lolos: 'per_prodi',
      final_at: null,
    },
    {
      id: 2,
      babak_id: 1,
      urutan: 2,
      nama: 'Ronde 2',
      jenis_jawaban: 'angka',
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 60,
      kuota_lolos: 20,
      mode_lolos: 'per_prodi',
      final_at: null,
    },
    {
      id: 3,
      babak_id: 1,
      urutan: 3,
      nama: 'Ronde 3',
      jenis_jawaban: 'angka',
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 60,
      kuota_lolos: 20,
      mode_lolos: 'per_prodi',
      final_at: null,
    },
    {
      id: 4,
      babak_id: 2,
      urutan: 1,
      nama: 'Ronde 1',
      jenis_jawaban: 'angka',
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 60,
      kuota_lolos: 10,
      mode_lolos: 'top_n',
      final_at: null,
    },
    {
      id: 5,
      babak_id: 3,
      urutan: 1,
      nama: 'Pos Not Musik',
      jenis_jawaban: 'angka',
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 120,
      kuota_lolos: 6,
      mode_lolos: 'top_n',
      final_at: null,
    },
    {
      id: 6,
      babak_id: 3,
      urutan: 2,
      nama: 'Pos Laser',
      jenis_jawaban: 'angka',
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 120,
      kuota_lolos: 6,
      mode_lolos: 'top_n',
      final_at: null,
    },
    {
      id: 7,
      babak_id: 3,
      urutan: 3,
      nama: 'Pos Pelangi',
      jenis_jawaban: 'kata',
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 120,
      kuota_lolos: 6,
      mode_lolos: 'top_n',
      final_at: null,
    },
    {
      id: 8,
      babak_id: 4,
      urutan: 1,
      nama: 'Soal 1',
      jenis_jawaban: 'huruf',
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 45,
      kuota_lolos: 3,
      mode_lolos: 'top_n',
      final_at: null,
    },
  ],
  secretKeys: {
    1: '42',
    2: '18,5',
    3: '-7',
  },
  standings: {},
  attempts: committeeParticipants
    .map((p, idx) => {
      if (idx >= 22) return null;
      const ms = 11400 + idx * 420;
      const isExact = idx === 0 || idx === 1;
      const diff = isExact ? 0 : idx * 120000;
      return {
        id: idx + 1,
        round_id: 1,
        participant_id: p.id,
        participant_nama: p.nama,
        prodi: p.prodi,
        prodi_id: p.prodi_id,
        nilai: isExact ? '42,00' : (42 + idx * 0.12).toFixed(2).replace('.', ','),
        selisih_e6: diff,
        benar: isExact,
        submitted_at: new Date(Date.now() - (25000 - idx * 400)).toISOString(),
        ms_sejak_buka: ms,
        sumber: 'peserta',
      };
    })
    .filter(Boolean),
  auditLogs: [
    {
      id: 1,
      waktu: new Date(Date.now() - 60000).toISOString(),
      pelaku: 'Superadmin Utama',
      aksi: 'SIMPAN_KUNCI',
      detail: 'Menyetel kunci jawaban Ronde 1, 2, dan 3 untuk Babak 1',
    },
  ],
};

function getLocalActiveRound() {
  return localState.rounds.find((r) => r.status === 'aktif') || localState.rounds[0];
}

function getLocalBabakForRound(round) {
  return localState.babakList.find((b) => b.id === round?.babak_id) || localState.babakList[0];
}

// -----------------------------------------------------------------------------
// 1. VERIFY PIN (Superadmin / Admin)
// -----------------------------------------------------------------------------
export async function verifyPin(pin) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('verify_pin', { p_pin: pin });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  if (pin === '202799') {
    return { valid: true, account_id: 1, nama: 'Superadmin Utama', role: 'superadmin' };
  }
  if (pin === '202711') {
    return { valid: true, account_id: 2, nama: 'Admin Panitia', role: 'admin' };
  }
  return { valid: false, error: 'PIN tidak cocok' };
}

// -----------------------------------------------------------------------------
// 2. SUBMIT ANSWER (RPC submit_answer)
// -----------------------------------------------------------------------------
export async function submitAnswer({ participantId, kodeAkses, roundId, nilai, sumber = 'peserta' }) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('submit_answer', {
      p_participant_id: participantId,
      p_kode_akses: kodeAkses,
      p_round_id: roundId,
      p_nilai: nilai,
      p_sumber: sumber,
      p_nonce: `${Date.now()}-${Math.random()}`,
    });

    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  const cleanVal = String(nilai).trim().replace(',', '.');
  const numVal = parseFloat(cleanVal);
  if (isNaN(numVal)) {
    throw new Error('Jawaban harus berupa angka');
  }

  const participant = committeeParticipants.find((p) => p.id === participantId) || committeeParticipants[0];
  const rawKey = localState.secretKeys[roundId] || '42';
  const keyNum = parseFloat(String(rawKey).trim().replace(',', '.'));
  const diff = Math.abs(numVal - keyNum);
  const isCorrect = diff < 0.000001;
  const msBuka = Math.floor(Math.random() * 15000) + 10000;
  const detik = (msBuka / 1000.0).toFixed(2).replace('.', ',');

  const newAttempt = {
    id: Date.now(),
    round_id: roundId,
    participant_id: participant.id,
    participant_nama: participant.nama,
    prodi: participant.prodi,
    prodi_id: participant.prodi_id,
    nilai: nilai,
    selisih_e6: Math.round(diff * 1000000),
    benar: isCorrect,
    submitted_at: new Date().toISOString(),
    ms_sejak_buka: msBuka,
    sumber,
  };
  localState.attempts.push(newAttempt);

  return {
    status: isCorrect ? 'benar' : 'salah',
    benar: isCorrect,
    is_correct: isCorrect,
    rank: isCorrect ? 1 : Math.min(localState.attempts.length, 4),
    ms_sejak_buka: msBuka,
    detik,
    attempt_id: newAttempt.id,
  };
}

export async function getParticipantAttempts(participantId, roundId) {
  if (!participantId || !roundId) return [];

  if (isConfigured) {
    const { data, error } = await supabase
      .from('attempts')
      .select('id, nilai, benar, submitted_at')
      .eq('participant_id', participantId)
      .eq('round_id', roundId)
      .order('submitted_at', { ascending: false })
      .limit(30);

    if (error) throw new Error(error.message);
    return (data || []).map((a) => ({
      id: a.id,
      jawaban: a.nilai,
      waktu: new Date(a.submitted_at).toLocaleTimeString('id-ID'),
      is_correct: Boolean(a.benar),
      status: a.benar ? 'benar' : 'salah',
    }));
  }

  return localState.attempts
    .filter((a) => a.participant_id === participantId && a.round_id === roundId)
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
    .map((a) => ({
      id: a.id,
      jawaban: a.nilai,
      waktu: new Date(a.submitted_at).toLocaleTimeString('id-ID'),
      is_correct: Boolean(a.benar),
      status: a.benar ? 'benar' : 'salah',
    }));
}

// -----------------------------------------------------------------------------
// 3. MULTI-BABAK & MULTI-RONDE MANAGEMENT (Superadmin S1 & Admin A2)
// -----------------------------------------------------------------------------
export async function getAllBabak() {
  if (isConfigured) {
    const { data, error } = await supabase
      .from('babak')
      .select('*')
      .order('urutan', { ascending: true });
    if (error) throw new Error(error.message);
    return data || [];
  }
  return localState.babakList;
}

export async function getRoundsByBabak(babakId) {
  if (isConfigured) {
    const { data, error } = await supabase
      .from('rounds')
      .select('*')
      .eq('babak_id', babakId)
      .order('urutan', { ascending: true });
    if (error) throw new Error(error.message);
    return data || [];
  }
  return localState.rounds
    .filter((r) => r.babak_id === babakId)
    .sort((a, b) => a.urutan - b.urutan);
}

export async function getSuperadminRoundKeys(pin, babakId) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('get_superadmin_round_keys', {
      p_pin: pin,
      p_babak_id: babakId,
    });
    if (error) throw new Error(error.message);
    return data || {};
  }

  if (pin !== '202799') {
    throw new Error('Akses ditolak: Hanya Superadmin yang dapat melihat kunci jawaban');
  }
  const roundIds = localState.rounds.filter((r) => r.babak_id === babakId).map((r) => r.id);
  const result = {};
  for (const rid of roundIds) {
    if (localState.secretKeys[rid] !== undefined) {
      result[rid] = localState.secretKeys[rid];
    }
  }
  return result;
}

export async function manageRound(pin, babakId, action, { roundId = null, nama = null, jenisJawaban = 'angka' } = {}) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('manage_round', {
      p_pin: pin,
      p_babak_id: babakId,
      p_action: action,
      p_round_id: roundId,
      p_nama: nama,
      p_jenis_jawaban: jenisJawaban,
    });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  const babak = localState.babakList.find((b) => b.id === babakId);
  if (!babak) throw new Error('Babak tidak ditemukan');

  if (action === 'tambah') {
    const existing = localState.rounds.filter((r) => r.babak_id === babakId);
    if (existing.length >= 30) {
      throw new Error('Maksimal 30 ronde per babak (PRD L-11)');
    }
    const nextUrutan = existing.length + 1;
    const newId = Math.max(0, ...localState.rounds.map((r) => r.id)) + 1;
    const newRound = {
      id: newId,
      babak_id: babakId,
      urutan: nextUrutan,
      nama: (nama && nama.trim()) || `Ronde ${nextUrutan}`,
      jenis_jawaban: jenisJawaban || (babak.tipe === 'pilihan_ganda' ? 'huruf' : 'angka'),
      status: 'draft',
      pengiriman: 'tutup',
      mulai_at: null,
      batas_detik: 60,
      kuota_lolos: babak.aturan_seleksi?.kuota || 20,
      mode_lolos: babak.aturan_seleksi?.mode || 'per_prodi',
      final_at: null,
    };
    localState.rounds.push(newRound);
    localState.auditLogs.unshift({
      id: Date.now(),
      waktu: new Date().toISOString(),
      pelaku: 'Superadmin Utama',
      aksi: 'TAMBAH_RONDE',
      detail: `Menambah ${newRound.nama} di ${babak.nama}`,
    });
    return { success: true, round_id: newId };
  }

  if (action === 'hapus') {
    localState.rounds = localState.rounds.filter((r) => !(r.id === roundId && r.babak_id === babakId));
    delete localState.secretKeys[roundId];
    // PRD L-11: Rapikan urutan
    let seq = 1;
    for (const r of localState.rounds) {
      if (r.babak_id === babakId) {
        r.urutan = seq++;
      }
    }
    localState.auditLogs.unshift({
      id: Date.now(),
      waktu: new Date().toISOString(),
      pelaku: 'Superadmin Utama',
      aksi: 'HAPUS_RONDE',
      detail: `Menghapus ronde ID ${roundId} dari ${babak.nama}`,
    });
    return { success: true };
  }

  throw new Error(`Aksi tidak dikenal: ${action}`);
}

export async function updateBabakConfig(pin, babakId, { modeLolos, kuotaLolos, perProdi = 2 }) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('update_babak_config', {
      p_pin: pin,
      p_babak_id: babakId,
      p_mode_lolos: modeLolos,
      p_kuota_lolos: kuotaLolos,
      p_per_prodi: perProdi,
    });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  if (pin !== '202799') {
    throw new Error('Akses ditolak: Hanya Superadmin yang berhak mengubah pengaturan babak');
  }

  const babak = localState.babakList.find((b) => b.id === babakId);
  if (babak) {
    babak.aturan_seleksi = { mode: modeLolos, kuota: kuotaLolos, per_prodi: perProdi };
  }
  for (const r of localState.rounds) {
    if (r.babak_id === babakId) {
      r.mode_lolos = modeLolos;
      r.kuota_lolos = kuotaLolos;
    }
  }
  localState.auditLogs.unshift({
    id: Date.now(),
    waktu: new Date().toISOString(),
    pelaku: 'Superadmin Utama',
    aksi: 'ATUR_BABAK',
    detail: `Babak ${babak?.nama || babakId}: mode=${modeLolos}, kuota=${kuotaLolos}`,
  });
  return { success: true };
}

// -----------------------------------------------------------------------------
// 4. SAVE ROUND KEY (RPC save_round_key - Superadmin only)
// -----------------------------------------------------------------------------
export async function saveRoundKey(pin, roundId, kunci) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('save_round_key', {
      p_pin: pin,
      p_round_id: roundId,
      p_kunci: kunci,
    });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  if (pin !== '202799') {
    throw new Error('Akses ditolak: Hanya Superadmin yang berhak mengatur kunci jawaban');
  }

  localState.secretKeys[roundId] = kunci;
  localState.attempts = localState.attempts.filter((a) => a.round_id !== roundId);
  const round = localState.rounds.find((r) => r.id === roundId);
  if (round) round.final_at = null;

  localState.auditLogs.unshift({
    id: Date.now(),
    waktu: new Date().toISOString(),
    pelaku: 'Superadmin Utama',
    aksi: 'SIMPAN_KUNCI',
    detail: `Menyetel kunci ${round?.nama || `Ronde ${roundId}`} dan mereset percobaan ronde tersebut`,
  });

  return { success: true, message: `Kunci ${round?.nama || 'ronde'} berhasil disimpan` };
}

// -----------------------------------------------------------------------------
// 5. FINALIZE ROUND (RPC finalize_round - Superadmin only)
// -----------------------------------------------------------------------------
export async function finalizeRound(pin, roundId) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('finalize_round', {
      p_pin: pin,
      p_round_id: roundId,
    });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  if (pin !== '202799') {
    throw new Error('Akses ditolak: Hanya Superadmin yang berhak memfinalisasi hasil');
  }

  const targetRound = localState.rounds.find((r) => r.id === roundId) || getLocalActiveRound();
  targetRound.final_at = new Date().toISOString();
  targetRound.pengiriman = 'tutup';

  const rows = await getDisplayLeaderboard(targetRound.id);
  const totalLolos = rows.filter((r) => r.lolos).length;
  const totalDeathmatch = rows.length - totalLolos;

  // Save standings for eligibility check in subsequent babak
  const babakStanding = {};
  for (const r of rows) {
    babakStanding[r.participant_id] = r.lolos ? 'lolos' : targetRound.babak_id === 1 ? 'deathmatch' : 'gugur';
  }
  localState.standings[targetRound.babak_id] = babakStanding;

  localState.auditLogs.unshift({
    id: Date.now(),
    waktu: new Date().toISOString(),
    pelaku: 'Superadmin Utama',
    aksi: 'FINALISASI_HASIL',
    detail: `Finalisasi hasil ${targetRound.nama} (${targetRound.mode_lolos}): ${totalLolos} lolos, ${totalDeathmatch} deathmatch`,
  });

  return {
    success: true,
    final_at: targetRound.final_at,
    total_lolos: totalLolos,
    total_deathmatch: totalDeathmatch,
  };
}

// -----------------------------------------------------------------------------
// 6. ADMIN CONTROL ROUND (RPC admin_control_round - PRD L-12)
// -----------------------------------------------------------------------------
export async function adminControlRound(pin, roundId, action) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('admin_control_round', {
      p_pin: pin,
      p_round_id: roundId,
      p_action: action,
    });

    if (error) {
      // Fallback if deployed Supabase RPC still lacks WHERE clause (pg_safeupdate)
      if (action === 'aktifkan' && error.message?.includes('UPDATE requires a WHERE clause')) {
        await verifyPin(pin);

        const { data: targetRound, error: fetchErr } = await supabase
          .from('rounds')
          .select('*')
          .eq('id', roundId)
          .single();
        if (fetchErr || !targetRound) {
          throw new Error(fetchErr?.message || 'Ronde tidak ditemukan');
        }

        // Deactivate other rounds with explicit WHERE (.neq)
        const { error: deactErr } = await supabase
          .from('rounds')
          .update({ pengiriman: 'tutup', status: 'draft' })
          .neq('id', roundId)
          .eq('status', 'aktif');

        const { error: closeErr } = await supabase
          .from('rounds')
          .update({ pengiriman: 'tutup' })
          .neq('id', roundId)
          .eq('pengiriman', 'buka');

        // Activate selected round with explicit WHERE (.eq)
        const { data: updatedRound, error: actErr } = await supabase
          .from('rounds')
          .update({ status: 'aktif', pengiriman: 'tutup' })
          .eq('id', roundId)
          .select()
          .single();

        if (deactErr || closeErr || actErr) {
          throw new Error(
            'Fungsi admin_control_round di Supabase perlu diperbarui (UPDATE requires a WHERE clause). Jalankan SQL update fungsi di Supabase SQL Editor.'
          );
        }

        if (targetRound.babak_id) {
          await supabase.from('babak').update({ status: 'draft' }).neq('id', targetRound.babak_id);
          await supabase.from('babak').update({ status: 'aktif' }).eq('id', targetRound.babak_id);
        }

        return { success: true, round: updatedRound };
      }

      throw new Error(error.message);
    }

    return data;
  }

  const targetRound = localState.rounds.find((r) => r.id === roundId);
  if (!targetRound) throw new Error('Ronde tidak ditemukan');

  if (action === 'aktifkan') {
    // PRD L-12: Jadikan ronde aktif (pengiriman ronde sebelumnya otomatis ditutup)
    for (const r of localState.rounds) {
      r.pengiriman = 'tutup';
      if (r.id === roundId) {
        r.status = 'aktif';
      } else if (r.status === 'aktif') {
        const hadAttempts = localState.attempts.some((a) => a.round_id === r.id);
        r.status = hadAttempts ? 'selesai' : 'draft';
      }
    }
    // Activate corresponding babak
    for (const b of localState.babakList) {
      b.status = b.id === targetRound.babak_id ? 'aktif' : 'draft';
    }
  } else if (action === 'buka') {
    const hadAttempts = localState.attempts.some((a) => a.round_id === roundId);
    if (!targetRound.mulai_at || !hadAttempts) {
      targetRound.mulai_at = new Date().toISOString();
    }
    targetRound.pengiriman = 'buka';
  } else if (action === 'tutup') {
    targetRound.pengiriman = 'tutup';
  } else if (action === '+15s') {
    targetRound.batas_detik = (targetRound.batas_detik || 60) + 15;
  }

  localState.auditLogs.unshift({
    id: Date.now(),
    waktu: new Date().toISOString(),
    pelaku: 'Admin Panitia',
    aksi: 'KONTROL_RONDE',
    detail: `Aksi "${action}" pada ${targetRound.nama}`,
  });

  const babak = getLocalBabakForRound(targetRound);
  return { success: true, round: { ...targetRound, babak_nama: babak.nama } };
}

// -----------------------------------------------------------------------------
// 7. GET DISPLAY LEADERBOARD (PRD 10.1 Banyak Ronde + PRD 10.2 Per Prodi)
// -----------------------------------------------------------------------------
export async function getDisplayLeaderboard(roundId) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('get_display_leaderboard', {
      p_round_id: roundId,
    });
    if (error) throw new Error(error.message);
    return data || [];
  }

  const targetRound = localState.rounds.find((r) => r.id === roundId) || getLocalActiveRound();
  const babakRounds = localState.rounds.filter((r) => r.babak_id === targetRound.babak_id);
  const babakRoundIds = new Set(babakRounds.map((r) => r.id));
  const isFinal = Boolean(targetRound.final_at);
  const modeLolos = targetRound.mode_lolos || 'per_prodi';

  // Pick best attempt per (round_id, participant_id)
  const bestPerRoundParticipant = new Map();
  for (const att of localState.attempts) {
    if (!babakRoundIds.has(att.round_id)) continue;
    const key = `${att.round_id}:${att.participant_id}`;
    const prev = bestPerRoundParticipant.get(key);
    if (
      !prev ||
      att.selisih_e6 < prev.selisih_e6 ||
      (att.selisih_e6 === prev.selisih_e6 && att.ms_sejak_buka < prev.ms_sejak_buka) ||
      (att.selisih_e6 === prev.selisih_e6 && att.ms_sejak_buka === prev.ms_sejak_buka && att.id < prev.id)
    ) {
      bestPerRoundParticipant.set(key, att);
    }
  }

  // Aggregate across all rounds in the babak per PRD 10.1:
  // (1) jumlah_tepat DESC, (2) total_selisih_e6 ASC, (3) total_ms ASC
  const combined = committeeParticipants.map((p) => {
    let rondeDijawab = 0;
    let jumlahTepat = 0;
    let totalSelisih = 0;
    let totalMs = 0;
    let firstId = Number.MAX_SAFE_INTEGER;
    let currentNilai = null;

    for (const r of babakRounds) {
      const best = bestPerRoundParticipant.get(`${r.id}:${p.id}`);
      if (best) {
        rondeDijawab += 1;
        if (best.benar) jumlahTepat += 1;
        totalSelisih += best.selisih_e6;
        totalMs += best.ms_sejak_buka;
        firstId = Math.min(firstId, best.id);
        if (r.id === targetRound.id) currentNilai = best.nilai;
      }
    }

    const hasAttempt = rondeDijawab > 0;
    return {
      participant_id: p.id,
      nama: p.nama,
      prodi_id: p.prodi_id,
      prodi: p.prodi,
      nim: p.nim,
      foto_path: p.foto_path,
      tampilkan_foto: p.tampilkan_foto,
      hasAttempt,
      ronde_dijawab: rondeDijawab,
      jumlah_tepat: jumlahTepat,
      selisih_e6: hasAttempt ? totalSelisih : Number.MAX_SAFE_INTEGER,
      ms_sejak_buka: hasAttempt ? totalMs : Number.MAX_SAFE_INTEGER,
      nilai: currentNilai,
      attempt_id: firstId,
    };
  });

  combined.sort((a, b) => {
    if (a.hasAttempt !== b.hasAttempt) return a.hasAttempt ? -1 : 1;
    if (a.jumlah_tepat !== b.jumlah_tepat) return b.jumlah_tepat - a.jumlah_tepat;
    if (a.selisih_e6 !== b.selisih_e6) return a.selisih_e6 - b.selisih_e6;
    if (a.ms_sejak_buka !== b.ms_sejak_buka) return a.ms_sejak_buka - b.ms_sejak_buka;
    if (a.attempt_id !== b.attempt_id) return a.attempt_id - b.attempt_id;
    return a.nama.localeCompare(b.nama);
  });

  const prodiCounter = new Map();
  return combined.map((item, idx) => {
    const globalRank = idx + 1;
    const pRank = (prodiCounter.get(item.prodi_id) || 0) + 1;
    prodiCounter.set(item.prodi_id, pRank);

    const isLolos =
      modeLolos === 'per_prodi'
        ? pRank <= 2
        : modeLolos === 'benar'
        ? item.jumlah_tepat > 0
        : globalRank <= (targetRound.kuota_lolos || 20);

    const skorVal = item.hasAttempt
      ? Math.max(0, 100 - item.selisih_e6 / 1000000).toFixed(1).replace('.', ',')
      : null;

    return {
      rank: globalRank,
      prodi_rank: pRank,
      participant_id: item.participant_id,
      nama: item.nama,
      prodi_id: item.prodi_id,
      prodi: item.prodi,
      nim: item.nim,
      foto_path: item.foto_path,
      tampilkan_foto: item.tampilkan_foto,
      jumlah_tepat: item.jumlah_tepat,
      ronde_dijawab: item.ronde_dijawab,
      skor: skorVal,
      jawaban: isFinal && item.hasAttempt ? item.nilai : null,
      selisih:
        isFinal && item.hasAttempt
          ? item.selisih_e6 === 0
            ? '0,00'
            : `+${(item.selisih_e6 / 1000000).toFixed(2).replace('.', ',')}`
          : null,
      waktu_detik: item.hasAttempt ? (item.ms_sejak_buka / 1000).toFixed(2).replace('.', ',') : null,
      lolos: isFinal ? isLolos : null,
      status_cap: isFinal && !isLolos ? 'DEATHMATCH' : null,
    };
  });
}

// -----------------------------------------------------------------------------
// 7B. GET PANITIA LEADERBOARD (Admin & Superadmin: Inputan, Selisih, Status Lulus)
// -----------------------------------------------------------------------------
export async function getPanitiaLeaderboard(pin, roundId) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('get_panitia_leaderboard', {
      p_pin: pin,
      p_round_id: roundId,
    });
    if (error) throw new Error(error.message);
    return data || [];
  }

  // Local fallback with full jawaban, selisih, skor, and lulus status
  const targetRound = localState.rounds.find((r) => r.id === roundId) || getLocalActiveRound();
  const prevFinal = targetRound.final_at;
  targetRound.final_at = targetRound.final_at || new Date().toISOString();
  const rows = await getDisplayLeaderboard(targetRound.id);
  targetRound.final_at = prevFinal;

  return rows.map((r) => ({
    ...r,
    lulus: Boolean(r.lolos),
  }));
}

// -----------------------------------------------------------------------------
// 8. GET ACTIVE BABAK, ROUND, PARTICIPANTS & AUDIT LOGS
// -----------------------------------------------------------------------------
export async function getActiveBabak() {
  if (isConfigured) {
    const { data, error } = await supabase
      .from('babak')
      .select('*')
      .eq('status', 'aktif')
      .order('urutan', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data || localState.babakList[0];
  }

  return localState.babakList.find((b) => b.status === 'aktif') || localState.babakList[0];
}

export async function getActiveRound() {
  if (isConfigured) {
    const { data, error } = await supabase
      .from('rounds')
      .select('*, babak:babak_id(id, urutan, nama, tipe, asal_peserta, aturan_seleksi)')
      .eq('status', 'aktif')
      .order('urutan', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (data) {
      return {
        ...data,
        babak_nama: data.babak?.nama || data.nama,
        babak_urutan: data.babak?.urutan || 1,
        asal_peserta: data.babak?.asal_peserta || 'semua',
      };
    }
  }

  const r = getLocalActiveRound();
  const b = getLocalBabakForRound(r);
  return {
    ...r,
    babak_nama: b.nama,
    babak_urutan: b.urutan,
    asal_peserta: b.asal_peserta || 'semua',
  };
}

/**
 * Checks participant eligibility for current babak/round (PRD L-07)
 * and final qualification status (PRD P6)
 */
export async function getParticipantEligibility(participantId, round) {
  if (!participantId || !round) {
    return { eligible: true, finalStatus: null, message: null };
  }

  const asal = round.asal_peserta || 'semua';

  if (isConfigured) {
    // Check final status of current round if finalized
    let finalStatus = null;
    if (round.final_at) {
      const { data: q } = await supabase
        .from('qualifications')
        .select('lolos')
        .eq('round_id', round.id)
        .eq('participant_id', participantId)
        .maybeSingle();
      if (q) {
        finalStatus = q.lolos ? 'lolos' : round.babak_urutan === 1 ? 'deathmatch' : 'gugur';
      }
    }

    if (asal === 'semua') {
      return { eligible: true, finalStatus, message: null };
    }

    // Check standing from Babak 1 (for Death Match) or previous babak (for Babak 2 / Final)
    const { data: stList } = await supabase
      .from('standings')
      .select('babak_id, status')
      .eq('unit_id', participantId)
      .order('babak_id', { ascending: false })
      .limit(1);

    const prevStatus = stList?.[0]?.status;
    if (!prevStatus) {
      return { eligible: true, finalStatus, message: null };
    }

    if (asal === 'gagal') {
      const eligible = prevStatus === 'deathmatch' || prevStatus === 'gugur';
      return {
        eligible,
        finalStatus,
        message: eligible
          ? null
          : 'Kamu sudah lolos dari babak sebelumnya. Tunggu pengumuman babak berikutnya',
      };
    }

    if (asal === 'lolos') {
      const eligible = prevStatus === 'lolos';
      return {
        eligible,
        finalStatus,
        message: eligible ? null : 'Kamu tidak ikut babak ini',
      };
    }

    return { eligible: true, finalStatus, message: null };
  }

  // Local fallback
  let finalStatus = null;
  if (round.final_at) {
    const curStanding = localState.standings[round.babak_id];
    if (curStanding && curStanding[participantId]) {
      finalStatus = curStanding[participantId];
    }
  }

  if (asal === 'semua') {
    return { eligible: true, finalStatus, message: null };
  }

  // Look at Babak 1 (or previous babak) standings
  const prevBabakId = round.babak_id > 1 ? round.babak_id - 1 : 1;
  const prevStanding = localState.standings[prevBabakId] || localState.standings[1];
  if (!prevStanding) {
    // If not yet finalized in local preview, allow access
    return { eligible: true, finalStatus, message: null };
  }

  const prevStatus = prevStanding[participantId];
  if (asal === 'gagal') {
    const eligible = prevStatus === 'deathmatch' || prevStatus === 'gugur';
    return {
      eligible,
      finalStatus,
      message: eligible
        ? null
        : 'Kamu sudah lolos dari babak sebelumnya. Tunggu pengumuman babak berikutnya',
    };
  }

  if (asal === 'lolos') {
    const eligible = prevStatus === 'lolos';
    return {
      eligible,
      finalStatus,
      message: eligible ? null : 'Kamu tidak ikut babak ini',
    };
  }

  return { eligible: true, finalStatus, message: null };
}

export async function getParticipants() {
  if (isConfigured) {
    const { data, error } = await supabase
      .from('participants')
      .select('id, nama, nim, kode_akses, foto_path, tampilkan_foto, prodi_id, prodi:prodi_id(nama)')
      .eq('aktif', true)
      .order('id', { ascending: true });

    if (error) throw new Error(error.message);
    return (data || []).map((p) => ({
      ...p,
      prodi: p.prodi?.nama || 'UISI',
    }));
  }

  return committeeParticipants;
}

export async function getAuditLogs() {
  if (isConfigured) {
    const { data, error } = await supabase
      .from('audit_log')
      .select('*')
      .order('waktu', { ascending: false })
      .limit(50);

    if (error) throw new Error(error.message);
    return data || [];
  }

  return localState.auditLogs;
}

export async function adminManualSubmit(pin, participantId, roundId, nilai) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('admin_manual_submit', {
      p_pin: pin,
      p_participant_id: participantId,
      p_round_id: roundId,
      p_nilai: nilai,
    });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  await submitAnswer({
    participantId,
    kodeAkses: committeeParticipants.find((p) => p.id === participantId)?.kode_akses || 'UCC-01A',
    roundId,
    nilai,
    sumber: 'manual',
  });

  localState.auditLogs.unshift({
    id: Date.now(),
    waktu: new Date().toISOString(),
    pelaku: 'Admin Panitia',
    aksi: 'INPUT_MANUAL',
    detail: `Input manual peserta ${participantId} nilai ${nilai}`,
  });
  return { success: true, message: 'Tercatat' };
}

export async function adminReleaseParticipant(pin, participantId) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('admin_release_participant', {
      p_pin: pin,
      p_participant_id: participantId,
    });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  localState.auditLogs.unshift({
    id: Date.now(),
    waktu: new Date().toISOString(),
    pelaku: 'Admin Panitia',
    aksi: 'LEPAS_NAMA',
    detail: `Melepas nama perangkat peserta ID ${participantId}`,
  });
  return { success: true, message: 'Nama peserta berhasil dilepas dari perangkat' };
}

export async function togglePracticeMode(pin, isPractice) {
  if (isConfigured) {
    const { data, error } = await supabase.rpc('toggle_practice_mode', {
      p_pin: pin,
      p_is_practice: isPractice,
    });
    if (error) throw new Error(error.message);
    const isCorrect = Boolean(data?.is_correct ?? data?.benar ?? data?.status === 'benar');
    return {
      ...data,
      is_correct: isCorrect,
      benar: isCorrect,
      status: isCorrect ? 'benar' : 'salah',
    };
  }

  localState.isPractice = isPractice;
  localState.auditLogs.unshift({
    id: Date.now(),
    waktu: new Date().toISOString(),
    pelaku: 'Admin Panitia',
    aksi: 'GANTI_MODE',
    detail: `Mode diubah ke is_practice = ${isPractice}`,
  });

  return { success: true, is_practice: isPractice };
}

// -----------------------------------------------------------------------------
// REALTIME SUBSCRIPTIONS
// -----------------------------------------------------------------------------
export function subscribeToArena({ onRoundUpdate, onAttemptUpdate, onQualificationUpdate }) {
  if (!isConfigured) {
    return () => {};
  }

  const channel = supabase
    .channel('arena-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'babak' }, (payload) => {
      if (onRoundUpdate) onRoundUpdate(payload.new);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'rounds' }, (payload) => {
      if (onRoundUpdate) onRoundUpdate(payload.new);
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'attempts' }, (payload) => {
      if (onAttemptUpdate) onAttemptUpdate(payload.new);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'qualifications' }, (payload) => {
      if (onQualificationUpdate) onQualificationUpdate(payload.new);
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'standings' }, (payload) => {
      if (onQualificationUpdate) onQualificationUpdate(payload.new);
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
