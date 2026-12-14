import { useState } from 'react';
import { Download, Smartphone, Apple, Share, PlusSquare, MoreVertical, X } from 'lucide-react';
import { PrimeInvestLogo } from './PrimeInvestLogo';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteName?: string;
  logoUrl?: string;
}

export function PwaInstallModal({
  isOpen,
  onClose,
  logoUrl,
}: PwaInstallModalProps) {
  const [platformTab, setPlatformTab] = useState<'android' | 'ios'>('android');

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white border border-[#E6E0D4] p-6 shadow-[0_20px_50px_rgba(10,77,78,0.18)] text-[#0F172A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE8DC]">
          <div className="flex items-center gap-2.5">
            <PrimeInvestLogo size="sm" customLogoUrl={logoUrl} />
            <div>
              <h3 className="font-jakarta text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                Install Mobile App
              </h3>
              <p className="text-xs text-[#475569]">Direct Fast Web App</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F5F2EA] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-4 p-1 rounded-xl bg-[#F2EFE7]">
          <button
            type="button"
            onClick={() => setPlatformTab('android')}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
              platformTab === 'android'
                ? 'bg-[#0A4D4E] text-white shadow-xs'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android</span>
          </button>

          <button
            type="button"
            onClick={() => setPlatformTab('ios')}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
              platformTab === 'ios'
                ? 'bg-[#0A4D4E] text-white shadow-xs'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            <Apple className="w-3.5 h-3.5" />
            <span>iOS / iPhone</span>
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          {platformTab === 'android' ? (
            <>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4]">
                <div className="w-6 h-6 rounded-lg bg-[#EAF4F3] text-[#0A4D4E] font-bold flex items-center justify-center text-xs shrink-0">
                  1
                </div>
                <div>
                  <p className="font-bold text-[#0F172A]">Open in Chrome Browser</p>
                  <p className="text-xs text-[#475569]">
                    Ensure you are viewing this page on Google Chrome for Android.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4]">
                <div className="w-6 h-6 rounded-lg bg-[#EAF4F3] text-[#0A4D4E] font-bold flex items-center justify-center shrink-0">
                  <MoreVertical className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#0F172A]">Tap Menu (Three Dots)</p>
                  <p className="text-xs text-[#475569]">
                    Tap the ⋮ menu icon at the top right of the browser.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#ECFDF5] border border-[#BDE7D1]">
                <div className="w-6 h-6 rounded-lg bg-[#15803D] text-white font-bold flex items-center justify-center shrink-0">
                  <Download className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#15803D]">
                    Tap &quot;Install App&quot; / &quot;Add to Home&quot;
                  </p>
                  <p className="text-xs text-[#334155]">
                    Enjoy full-screen high performance access with zero storage space.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4]">
                <div className="w-6 h-6 rounded-lg bg-[#EAF4F3] text-[#0A4D4E] font-bold flex items-center justify-center text-xs shrink-0">
                  1
                </div>
                <div>
                  <p className="font-bold text-[#0F172A]">Open in Safari Browser</p>
                  <p className="text-xs text-[#475569]">
                    Make sure you are browsing in Safari on your iPhone.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4]">
                <div className="w-6 h-6 rounded-lg bg-[#EAF4F3] text-[#0A4D4E] font-bold flex items-center justify-center shrink-0">
                  <Share className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#0F172A]">Tap the Share Button</p>
                  <p className="text-xs text-[#475569]">
                    Located in the middle bottom bar of Safari.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#ECFDF5] border border-[#BDE7D1]">
                <div className="w-6 h-6 rounded-lg bg-[#15803D] text-white font-bold flex items-center justify-center shrink-0">
                  <PlusSquare className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#15803D]">
                    Select &quot;Add to Home Screen&quot;
                  </p>
                  <p className="text-xs text-[#334155]">
                    Tap &quot;Add&quot; in the top right to create the app icon.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] hover:brightness-105 text-white font-bold text-xs transition-all duration-200 cursor-pointer"
        >
          Got It, Thanks
        </button>
      </div>
    </div>
  );
}
