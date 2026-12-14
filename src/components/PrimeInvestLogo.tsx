import React from 'react';

export function PrimeInvestLogo({ 
  size = 'md', 
  className = '',
  customLogoUrl
}: { 
  size?: 'sm' | 'md' | 'lg' | 'xl'; 
  className?: string; 
  customLogoUrl?: string; 
}) {
  const sizeMap = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20',
  };

  if (customLogoUrl) {
    return (
      <div className={`relative flex items-center justify-center shrink-0 ${sizeMap[size]} ${className}`}>
        <img 
          src={customLogoUrl} 
          alt="System Invest Logo" 
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain rounded-full"
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = 'none';
          }}
        />
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${sizeMap[size]} ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <linearGradient id="spfNavyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="55%" stopColor="#C2410C" />
            <stop offset="100%" stopColor="#7C2D12" />
          </linearGradient>
          <linearGradient id="spfBronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="50%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>

        {/* Outer Circular Medallion */}
        <circle cx="50" cy="50" r="47" fill="#FFFFFF" stroke="url(#spfBronzeGrad)" strokeWidth="2.5" />
        <circle cx="50" cy="50" r="42" fill="#FFF9F2" stroke="#EFE2D1" strokeWidth="1" />

        {/* Molten Orange Heraldic Shield */}
        <path 
          d="M50,18 L68,25.5 L68,45 C68,56.5 58.5,66 50,70 C41.5,66 32,56.5 32,45 L32,25.5 Z" 
          fill="url(#spfNavyGrad)" 
          stroke="url(#spfBronzeGrad)" 
          strokeWidth="1.8" 
        />

        {/* Inner Shield Hairline */}
        <path 
          d="M50,22 L64,28 L64,44 C64,53.5 56.5,61.5 50,65 C43.5,61.5 36,53.5 36,44 L36,28 Z" 
          fill="none" 
          stroke="rgba(255,255,255,0.28)" 
          strokeWidth="0.8" 
        />

        {/* Luminous Tangerine Growth Bars */}
        <rect x="39" y="45" width="3.5" height="9" rx="0.8" fill="url(#spfBronzeGrad)" />
        <rect x="45" y="39" width="3.5" height="15" rx="0.8" fill="url(#spfBronzeGrad)" />
        <rect x="51" y="33" width="3.5" height="21" rx="0.8" fill="url(#spfBronzeGrad)" />
        <rect x="57" y="28" width="3.5" height="26" rx="0.8" fill="url(#spfBronzeGrad)" />

        {/* Subtle Growth Line */}
        <path 
          d="M38,46 L47,36 L53,40 L62,27" 
          fill="none" 
          stroke="#FFFFFF" 
          strokeWidth="1.8" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />

        {/* Brand Wordmark */}
        <text 
          x="50" 
          y="80.5" 
          textAnchor="middle" 
          fontSize="6" 
          fontWeight="800" 
          fontFamily="'Outfit', sans-serif" 
          letterSpacing="0.8" 
          fill="#111827"
        >
          SYSTEM
        </text>

        <line x1="23" y1="86" x2="32" y2="86" stroke="#EA580C" strokeWidth="1" strokeLinecap="round" />
        <text 
          x="50" 
          y="88.5" 
          textAnchor="middle" 
          fontSize="4.6" 
          fontWeight="700" 
          fontFamily="'Outfit', sans-serif" 
          letterSpacing="0.9" 
          fill="#C2410C"
        >
          INVEST
        </text>
        <line x1="68" y1="86" x2="77" y2="86" stroke="#EA580C" strokeWidth="1" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export const SystemInvestLogo = PrimeInvestLogo;
export const SystemsHubPayLogo = PrimeInvestLogo;
export const NationalSavingsLogo = PrimeInvestLogo;

export function EasypaisaLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-lg bg-[#00A859] text-white font-extrabold tracking-tight text-[11px] ${className}`}>
      EP
    </div>
  );
}

export function JazzcashLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-lg bg-[#E4002B] text-white font-extrabold tracking-tight text-[11px] ${className}`}>
      JC
    </div>
  );
}
