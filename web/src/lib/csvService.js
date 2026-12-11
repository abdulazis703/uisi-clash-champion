/**
 * CSV Export & Import Service with UTF-8 BOM support (\uFEFF)
 * according to ARCHITECTURE 11 & PRD L-19.
 */

export function downloadCsv(content, filename) {
  // \uFEFF ensures Excel renders UTF-8 and Indonesian names properly
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates Rekap CSV per participant across rounds
 * Columns: No, Nama, Program Studi, NIM, Status Lolos, Peringkat Ronde 1, Waktu Terbaik
 */
export function generateRekapCsv(participants, qualifications = [], roundName = 'Babak Aktif') {
  const headers = ['No', 'Nama Peserta', 'Program Studi', 'NIM', 'Status Kelolosan', 'Ronde', 'Keterangan'];
  const rows = participants.map((p, idx) => {
    const q = qualifications.find((item) => item.participant_id === p.id);
    const statusLolos = q ? (q.lolos ? 'LOLOS' : 'DEATHMATCH') : '-';
    return [
      idx + 1,
      `"${p.nama.replace(/"/g, '""')}"`,
      `"${(p.prodi || '').replace(/"/g, '""')}"`,
      `"${p.nim || ''}"`,
      statusLolos,
      `"${roundName}"`,
      `"${p.aktif ? 'Aktif' : 'Nonaktif'}"`,
    ];
  });

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

/**
 * Generates Riwayat CSV per attempt
 * Columns: Babak, Nama, Program Studi, Jam Kirim, Detik Sejak Dibuka, Jawaban, Selisih, Hasil
 * (If not final and role is Admin, jawaban & selisih are masked per ASSUMPTIONS K3)
 */
export function generateRiwayatCsv(attempts, isFinal = true) {
  const headers = [
    'No',
    'Babak',
    'Nama Peserta',
    'Program Studi',
    'Jam Kirim',
    'Detik Sejak Dibuka',
    'Jawaban',
    'Selisih',
    'Hasil',
    'Sumber',
  ];

  const rows = attempts.map((a, idx) => {
    const jam = a.submitted_at
      ? new Date(a.submitted_at).toLocaleTimeString('id-ID')
      : '-';
    const detik = a.ms_sejak_buka != null
      ? (a.ms_sejak_buka / 1000.0).toFixed(2).replace('.', ',')
      : '-';

    const jawaban = isFinal ? a.nilai : '••••';
    const selisih = isFinal
      ? (a.selisih_e6 === 0 ? '0,00' : (a.selisih_e6 / 1000000.0).toFixed(2).replace('.', ','))
      : '••••';
    const hasil = isFinal
      ? (a.benar ? 'Benar' : 'Salah')
      : 'Tercatat';

    return [
      idx + 1,
      `"${(a.round_nama || 'Babak Aktif').replace(/"/g, '""')}"`,
      `"${(a.participant_nama || '').replace(/"/g, '""')}"`,
      `"${(a.prodi || '').replace(/"/g, '""')}"`,
      `"${jam}"`,
      `"${detik}"`,
      `"${jawaban}"`,
      `"${selisih}"`,
      hasil,
      a.sumber || 'peserta',
    ];
  });

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

/**
 * Parses Bulk Participant CSV
 * Format: nama,prodi,nim,kode_akses,foto_file
 */
export function parseParticipantsCsv(csvText) {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/^["']|["']$/g, ''));
  const results = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    // Simple CSV parse handling quotes
    const parts = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
    if (parts.length >= 2) {
      const cleanParts = parts.map((p) => p.trim().replace(/^["']|["']$/g, ''));
      results.push({
        nama: cleanParts[0] || `Peserta ${i}`,
        prodi: cleanParts[1] || 'UISI',
        nim: cleanParts[2] || '',
        kode_akses: cleanParts[3] || `UCC-${String(i).padStart(2, '0')}`,
        foto_file: cleanParts[4] || null,
      });
    }
  }

  return results;
}
