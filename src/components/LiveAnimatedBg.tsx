import React from 'react';

export function LiveAnimatedBg() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-gradient-to-b from-[#CBEBFF] via-[#E8F6FF] to-[#D6F1FF]"
    >
      {/* Subtle Live Sky-Aurora Wash */}
      <div
        className="absolute inset-0 opacity-80 animate-aurora-shift"
        style={{
          background:
            'radial-gradient(circle at 18% 18%, rgba(14, 165, 233, 0.24), transparent 45%), radial-gradient(circle at 82% 24%, rgba(16, 185, 129, 0.18), transparent 42%), radial-gradient(circle at 50% 82%, rgba(245, 158, 11, 0.16), transparent 48%), radial-gradient(circle at 85% 75%, rgba(139, 92, 246, 0.16), transparent 45%)',
        }}
      />

      {/* Animated Floating Luminous Orbs (GPU-composited transform/opacity) */}
      <div className="absolute -top-20 -left-16 w-80 h-80 rounded-full bg-[#38BDF8]/30 blur-3xl animate-orb-float-1" />
      <div className="absolute top-1/4 -right-20 w-96 h-96 rounded-full bg-[#34D399]/22 blur-3xl animate-orb-float-2" />
      <div className="absolute bottom-12 left-1/4 w-72 h-72 rounded-full bg-[#FBBF24]/20 blur-3xl animate-orb-float-3" />
      <div className="absolute -bottom-24 right-1/5 w-80 h-80 rounded-full bg-[#818CF8]/22 blur-3xl animate-orb-float-1" />

      {/* Subtle Floating Shimmer Rings */}
      <div className="absolute top-28 left-[12%] w-16 h-16 rounded-full border-2 border-white/50 bg-white/15 animate-bubble-rise-1" />
      <div className="absolute top-1/2 right-[10%] w-12 h-12 rounded-full border border-white/60 bg-white/20 animate-bubble-rise-2" />
      <div className="absolute bottom-36 left-[18%] w-10 h-10 rounded-full border border-[#38BDF8]/30 bg-white/25 animate-bubble-rise-3" />
      <div className="absolute top-[68%] right-[24%] w-14 h-14 rounded-full border border-[#FBBF24]/30 bg-white/20 animate-bubble-rise-1" />
    </div>
  );
}
