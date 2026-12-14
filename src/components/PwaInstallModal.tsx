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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/50 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-6 shadow-[0_20px_54px_rgba(234,88,12,0.22)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.68)] text-[#111827] dark:text-stone-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#F6ECDF] dark:border-[#2D2019]">
          <div className="flex items-center gap-2.5">
            <PrimeInvestLogo size="sm" customLogoUrl={logoUrl} />
            <div>
              <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-stone-100 uppercase tracking-wider">
                Install Mobile App
              </h3>
              <p className="text-xs text-[#57534E] dark:text-stone-400">Direct Fast Web App</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#57534E] dark:text-stone-400 hover:text-[#111827] dark:hover:text-white hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-4 p-1 rounded-xl bg-[#FBF1E4] dark:bg-[#0B0807] border border-transparent dark:border-[#2D2019]">
          <button
            type="button"
            onClick={() => setPlatformTab('android')}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
              platformTab === 'android'
                ? 'bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                : 'text-[#374151] dark:text-stone-400 hover:text-[#111827] dark:hover:text-white'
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
                ? 'bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                : 'text-[#374151] dark:text-stone-400 hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            <Apple className="w-3.5 h-3.5" />
            <span>iOS / iPhone</span>
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          {platformTab === 'android' ? (
            <>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                <div className="w-6 h-6 rounded-lg bg-[#FFF3E6] dark:bg-orange-950/60 text-[#C2410C] dark:text-[#FB923C] font-bold flex items-center justify-center text-xs shrink-0">
                  1
                </div>
                <div>
                  <p className="font-bold text-[#111827] dark:text-stone-100">Open in Chrome Browser</p>
                  <p className="text-xs text-[#57534E] dark:text-stone-400">
                    Ensure you are viewing this page on Google Chrome for Android.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                <div className="w-6 h-6 rounded-lg bg-[#FFF3E6] dark:bg-orange-950/60 text-[#C2410C] dark:text-[#FB923C] font-bold flex items-center justify-center shrink-0">
                  <MoreVertical className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#111827] dark:text-stone-100">Tap Menu (Three Dots)</p>
                  <p className="text-xs text-[#57534E] dark:text-stone-400">
                    Tap the ⋮ menu icon at the top right of the browser.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#BDE7D1] dark:border-emerald-800/50">
                <div className="w-6 h-6 rounded-lg bg-[#15803D] text-white font-bold flex items-center justify-center shrink-0">
                  <Download className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#15803D] dark:text-emerald-400">
                    Tap &quot;Install App&quot; / &quot;Add to Home&quot;
                  </p>
                  <p className="text-xs text-[#374151] dark:text-stone-300">
                    Enjoy full-screen high performance access with zero storage space.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                <div className="w-6 h-6 rounded-lg bg-[#FFF3E6] dark:bg-orange-950/60 text-[#C2410C] dark:text-[#FB923C] font-bold flex items-center justify-center text-xs shrink-0">
                  1
                </div>
                <div>
                  <p className="font-bold text-[#111827] dark:text-stone-100">Open in Safari Browser</p>
                  <p className="text-xs text-[#57534E] dark:text-stone-400">
                    Make sure you are browsing in Safari on your iPhone.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                <div className="w-6 h-6 rounded-lg bg-[#FFF3E6] dark:bg-orange-950/60 text-[#C2410C] dark:text-[#FB923C] font-bold flex items-center justify-center shrink-0">
                  <Share className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#111827] dark:text-stone-100">Tap the Share Button</p>
                  <p className="text-xs text-[#57534E] dark:text-stone-400">
                    Located in the middle bottom bar of Safari.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#BDE7D1] dark:border-emerald-800/50">
                <div className="w-6 h-6 rounded-lg bg-[#15803D] text-white font-bold flex items-center justify-center shrink-0">
                  <PlusSquare className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-[#15803D] dark:text-emerald-400">
                    Select &quot;Add to Home Screen&quot;
                  </p>
                  <p className="text-xs text-[#374151] dark:text-stone-300">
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
          className="mt-4 w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-110 text-white font-bold text-xs transition-all duration-200 cursor-pointer shadow-[0_6px_20px_rgba(234,88,12,0.3)]"
        >
          Got It, Thanks
        </button>
      </div>
    </div>
  );
}
