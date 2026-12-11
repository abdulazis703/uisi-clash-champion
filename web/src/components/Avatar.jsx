import React, { useState } from 'react';

// Five deterministic dark red / burgundy tone gradients between --red-700 and --black-700
const AVATAR_BG_TONES = [
  'bg-[#7A0B1A]',
  'bg-[#680011]',
  'bg-[#540914]',
  'bg-[#3D0F16]',
  'bg-[#2B0E14]',
];

export default function Avatar({
  src,
  nama = 'Peserta',
  id = 1,
  size = 40,
  className = '',
  showInitialFallback = true,
}) {
  const [imgError, setImgError] = useState(false);

  // Compute initials: e.g. "Ahmad Zaki Pratama" -> "AZ"
  const initials = nama
    ? nama
        .trim()
        .split(/\s+/)
        .map((p) => p[0]?.toUpperCase() || '')
        .filter(Boolean)
        .slice(0, 2)
        .join('')
    : 'UCC';

  const tone = AVATAR_BG_TONES[Math.abs(Number(id) || 0) % AVATAR_BG_TONES.length];

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={nama}
        onError={() => setImgError(true)}
        className={`object-cover object-top rounded-lg border border-line ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  if (showInitialFallback) {
    return (
      <div
        className={`flex items-center justify-center font-headline text-text font-bold select-none rounded-lg border border-line/60 shadow-inner ${tone} ${className}`}
        style={{ width: size, height: size, fontSize: Math.max(12, Math.floor(size * 0.42)) }}
        title={nama}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src="/assets/avatar-default.webp"
      alt={nama}
      className={`object-cover object-top rounded-lg border border-line ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
