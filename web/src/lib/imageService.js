import { supabase } from './supabase';

/**
 * Resizes and center-crops an image file to a 400x400 WEBP (<100KB)
 * according to PRD 6.3 & ARCHITECTURE 9.
 *
 * @param {File} file
 * @param {number} size Target width/height (default 400)
 * @param {number} quality Compression quality (0-1, default 0.85)
 * @returns {Promise<Blob>}
 */
export async function cropAndCompressToWebp(file, size = 400, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Center crop calculation
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;

        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Gagal mengonversi ke format WEBP'));
              return;
            }
            resolve(blob);
          },
          'image/webp',
          quality
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a cropped photo blob to Supabase Storage 'participant-photos' bucket
 * and updates participant record with the public URL.
 *
 * @param {number} participantId
 * @param {Blob} photoBlob
 * @returns {Promise<string>} Public URL
 */
export async function uploadParticipantPhoto(participantId, photoBlob) {
  const fileName = `participants/${participantId}.webp`;

  const { error: uploadError } = await supabase.storage
    .from('participant-photos')
    .upload(fileName, photoBlob, {
      contentType: 'image/webp',
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Upload storage gagal: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from('participant-photos')
    .getPublicUrl(fileName);

  const publicUrl = data?.publicUrl;

  // Update participant table with the photo path
  await supabase
    .from('participants')
    .update({ foto_path: publicUrl })
    .eq('id', participantId);

  return publicUrl;
}
