import React from 'react';

/**
 * 3-Slice background renderer for /images/lower-third-bg.png (2048x318).
 * Keeps the left hexagon frame and right bevel cap at true 1:1 aspect ratio
 * while stretching only the uniform horizontal middle bar (x=1050..1550).
 */
export function LowerThirdBackground() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-stretch pointer-events-none select-none overflow-hidden"
    >
      {/* Left Cap: Rank slot + Hexagon frame (pixels 0..1050 => 198px at 60px height) */}
      <div
        className="w-[198px] h-full shrink-0"
        style={{
          backgroundImage: "url('/images/lower-third-bg.png')",
          backgroundSize: 'auto 100%',
          backgroundPosition: 'left center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Middle Bar: Uniform horizontal segment (pixels 1050..1550 stretched cleanly) */}
      <div className="flex-1 h-full relative overflow-hidden">
        <img
          src="/images/lower-third-bg.png"
          alt=""
          className="h-full max-w-none block"
          style={{
            width: '409.6%',
            transform: 'translateX(-51.27%)',
          }}
        />
      </div>

      {/* Right Cap: Bevel chevron end (pixels 1550..2048 => 94px at 60px height) */}
      <div
        className="w-[94px] h-full shrink-0"
        style={{
          backgroundImage: "url('/images/lower-third-bg.png')",
          backgroundSize: 'auto 100%',
          backgroundPosition: 'right center',
          backgroundRepeat: 'no-repeat',
        }}
      />
    </div>
  );
}
