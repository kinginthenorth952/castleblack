import React from 'react';

export function LiveAnimatedBg() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-gradient-to-br from-[#FFFDF9] via-[#FDF6EC] to-[#F7E8D4] dark:from-[#090706] dark:via-[#110B08] dark:to-[#1A0E09] transition-colors duration-500 ease-out"
    >
      {/* Fading Sunset & Glowing Orange Ambient Wash */}
      <div
        className="absolute inset-0 opacity-95 dark:opacity-85 animate-aurora-shift"
        style={{
          background:
            'radial-gradient(circle at 12% 14%, rgba(249, 115, 22, 0.13), transparent 46%), radial-gradient(circle at 88% 18%, rgba(234, 88, 12, 0.09), transparent 44%), radial-gradient(circle at 50% 85%, rgba(251, 146, 60, 0.11), transparent 52%)',
        }}
      />

      {/* Luminous Ember & Warm Horizon Orbs */}
      <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#F97316]/[0.09] dark:bg-[#F97316]/[0.14] blur-3xl animate-orb-float-1" />
      <div className="absolute top-1/4 -right-28 w-[26rem] h-[26rem] rounded-full bg-[#EA580C]/[0.08] dark:bg-[#FB923C]/[0.11] blur-3xl animate-orb-float-2" />
      <div className="absolute -bottom-28 left-1/3 w-96 h-96 rounded-full bg-[#FB923C]/[0.09] dark:bg-[#C2410C]/[0.14] blur-3xl animate-orb-float-3" />
    </div>
  );
}
