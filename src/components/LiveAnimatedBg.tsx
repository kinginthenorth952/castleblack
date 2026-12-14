import React from 'react';

export function LiveAnimatedBg() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-gradient-to-b from-[#F9F6EE] via-[#F5F2E8] to-[#EFECE2]"
    >
      {/* Subtle Executive Emerald & Warm Gold Ambient Wash */}
      <div
        className="absolute inset-0 opacity-90 animate-aurora-shift"
        style={{
          background:
            'radial-gradient(circle at 14% 16%, rgba(10, 77, 78, 0.06), transparent 46%), radial-gradient(circle at 86% 20%, rgba(217, 119, 6, 0.05), transparent 44%), radial-gradient(circle at 50% 82%, rgba(21, 128, 61, 0.04), transparent 48%)',
        }}
      />

      {/* Soft Architectural Glow Orbs */}
      <div className="absolute -top-24 -left-20 w-80 h-80 rounded-full bg-[#0A4D4E]/[0.045] blur-3xl animate-orb-float-1" />
      <div className="absolute top-1/4 -right-24 w-96 h-96 rounded-full bg-[#D97706]/[0.045] blur-3xl animate-orb-float-2" />
      <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-[#15803D]/[0.04] blur-3xl animate-orb-float-3" />
    </div>
  );
}
