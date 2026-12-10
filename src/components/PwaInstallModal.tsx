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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/40 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white border border-[rgba(28,27,25,0.08)] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.12)] text-[#18181B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(28,27,25,0.08)]">
          <div className="flex items-center gap-2.5">
            <PrimeInvestLogo size="sm" customLogoUrl={logoUrl} />
            <div>
              <h3 className="text-xs font-bold text-[#18181B] uppercase tracking-wider">
                Install Mobile App
              </h3>
              <p className="text-[11px] text-[#52525B]">Direct Fast Web App</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#52525B] hover:text-[#18181B] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-4 p-1 rounded-[8px] bg-[#EFECE6]">
          <button
            type="button"
            onClick={() => setPlatformTab('android')}
            className={`py-2 px-3 rounded-[6px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
              platformTab === 'android'
                ? 'bg-[#0F4C81] text-white'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android</span>
          </button>

          <button
            type="button"
            onClick={() => setPlatformTab('ios')}
            className={`py-2 px-3 rounded-[6px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
              platformTab === 'ios'
                ? 'bg-[#0F4C81] text-white'
                : 'text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            <Apple className="w-3.5 h-3.5" />
            <span>iOS / iPhone</span>
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          {platformTab === 'android' ? (
            <>
              <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.06)]">
                <div className="w-6 h-6 rounded-[6px] bg-[#EFECE6] text-[#0F4C81] font-bold flex items-center justify-center text-[11px] shrink-0">
                  1
                </div>
                <div>
                  <p className="font-semibold text-[#18181B]">Open in Chrome Browser</p>
                  <p className="text-[11px] text-[#52525B]">
                    Ensure you are viewing this page on Google Chrome for Android.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.06)]">
                <div className="w-6 h-6 rounded-[6px] bg-[#EFECE6] text-[#0F4C81] font-bold flex items-center justify-center shrink-0">
                  <MoreVertical className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-[#18181B]">Tap Menu (Three Dots)</p>
                  <p className="text-[11px] text-[#52525B]">
                    Tap the ⋮ menu icon at the top right of the browser.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.06)]">
                <div className="w-6 h-6 rounded-[6px] bg-[#EFECE6] text-[#15803D] font-bold flex items-center justify-center shrink-0">
                  <Download className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-[#15803D]">
                    Tap &quot;Install App&quot; / &quot;Add to Home&quot;
                  </p>
                  <p className="text-[11px] text-[#52525B]">
                    Enjoy full-screen high performance access with zero storage space.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.06)]">
                <div className="w-6 h-6 rounded-[6px] bg-[#EFECE6] text-[#0F4C81] font-bold flex items-center justify-center text-[11px] shrink-0">
                  1
                </div>
                <div>
                  <p className="font-semibold text-[#18181B]">Open in Safari Browser</p>
                  <p className="text-[11px] text-[#52525B]">
                    Make sure you are browsing in Safari on your iPhone.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.06)]">
                <div className="w-6 h-6 rounded-[6px] bg-[#EFECE6] text-[#0F4C81] font-bold flex items-center justify-center shrink-0">
                  <Share className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-[#18181B]">Tap the Share Button</p>
                  <p className="text-[11px] text-[#52525B]">
                    Located in the middle bottom bar of Safari.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.06)]">
                <div className="w-6 h-6 rounded-[6px] bg-[#EFECE6] text-[#15803D] font-bold flex items-center justify-center shrink-0">
                  <PlusSquare className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-[#15803D]">
                    Select &quot;Add to Home Screen&quot;
                  </p>
                  <p className="text-[11px] text-[#52525B]">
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
          className="mt-4 w-full py-2.5 rounded-[8px] bg-[#0F4C81] hover:bg-[#0A355C] text-white font-semibold text-xs transition-all duration-200 cursor-pointer"
        >
          Got It, Thanks
        </button>
      </div>
    </div>
  );
}
