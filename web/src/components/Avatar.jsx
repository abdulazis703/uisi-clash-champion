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
  shape = 'rounded',
}) {
  const [imgError, setImgError] = useState(false);

  const isHexagon = shape === 'hexagon';
  const hexClip = 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)';
  const shapeClass = isHexagon ? '' : 'rounded-lg border border-line';
  const shapeStyle = isHexagon
    ? { width: size, height: size, clipPath: hexClip }
    : { width: size, height: size };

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
        className={`object-cover object-top ${shapeClass} ${className}`}
        style={shapeStyle}
      />
    );
  }

  if (showInitialFallback) {
    return (
      <div
        className={`flex items-center justify-center font-headline text-text font-bold select-none shadow-inner ${
          isHexagon ? '' : 'rounded-lg border border-line/60'
        } ${tone} ${className}`}
        style={{
          ...shapeStyle,
          fontSize: typeof size === 'number' ? Math.max(12, Math.floor(size * 0.4)) : 28,
        }}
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
      className={`object-cover object-top ${shapeClass} ${className}`}
      style={shapeStyle}
    />
  );
}
