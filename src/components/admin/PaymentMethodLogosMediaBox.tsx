import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Image as ImageIcon,
  RotateCcw,
  UploadCloud,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SystemSettings } from '../../types';
import { compressLogoFile } from '../../utils/imageUpload';

type LogoFieldKey =
  | 'depositMethodLogoUrl'
  | 'withdrawMethodLogoUrl'
  | 'easypaisaLogoUrl'
  | 'jazzcashLogoUrl'
  | 'bankLogoUrl';

interface LogoBoxConfig {
  field: LogoFieldKey;
  title: string;
  subtitle: string;
  iconBg: string;
  icon: React.ReactNode;
}

export const PaymentMethodLogosMediaBox: React.FC = () => {
  const { settings, adminUpdateSettings, showToast } = useApp();
  const [uploadingField, setUploadingField] = useState<LogoFieldKey | null>(null);

  const boxes: LogoBoxConfig[] = [
    {
      field: 'depositMethodLogoUrl',
      title: 'Deposit Method Logo',
      subtitle: 'Displayed on Deposit & Gateway checkout screens',
      iconBg: 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white',
      icon: <ArrowDownLeft className="w-5 h-5" />,
    },
    {
      field: 'withdrawMethodLogoUrl',
      title: 'Withdraw Method Logo',
      subtitle: 'Displayed on Withdraw portal & payout method cards',
      iconBg: 'bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white',
      icon: <ArrowUpRight className="w-5 h-5" />,
    },
    {
      field: 'easypaisaLogoUrl',
      title: 'Easypaisa Gateway Logo',
      subtitle: 'Overrides Easypaisa badge across Deposit & Withdraw',
      iconBg: 'bg-gradient-to-b from-[#10B981] to-[#047857] text-white',
      icon: <Wallet className="w-5 h-5" />,
    },
    {
      field: 'jazzcashLogoUrl',
      title: 'JazzCash Gateway Logo',
      subtitle: 'Overrides JazzCash badge across Deposit & Withdraw',
      iconBg: 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white',
      icon: <Wallet className="w-5 h-5" />,
    },
    {
      field: 'bankLogoUrl',
      title: 'Bank Transfer Logo',
      subtitle: 'Overrides Commercial Bank icon on Withdraw screen',
      iconBg: 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white',
      icon: <Building2 className="w-5 h-5" />,
    },
  ];

  const handleFileUpload = async (field: LogoFieldKey, file?: File) => {
    if (!file) return;
    setUploadingField(field);
    try {
      const dataUrl = await compressLogoFile(file, 256);
      adminUpdateSettings({ [field]: dataUrl } as Partial<SystemSettings>);
    } catch (err: any) {
      showToast(err?.message || 'Failed to upload logo image.', 'error');
    } finally {
      setUploadingField(null);
    }
  };

  const handleClear = (field: LogoFieldKey, label: string) => {
    adminUpdateSettings({ [field]: '' } as Partial<SystemSettings>);
    showToast(`${label} reset to default.`, 'info');
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BAE6FD] pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white flex items-center justify-center shadow-xs shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
              Payment Method Media Logos (Deposit &amp; Withdraw)
            </h3>
            <p className="text-[11px] text-[#475569]">
              Upload or paste image URLs to customize Deposit &amp; Withdraw method logos live across the platform.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {boxes.map((box) => {
          const currentVal = (settings?.[box.field] as string) || '';
          const isBusy = uploadingField === box.field;

          return (
            <div
              key={box.field}
              className="p-4 rounded-2xl bg-white/90 border border-[#BAE6FD] flex flex-col justify-between space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-[#0F172A]">{box.title}</h4>
                  <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">{box.subtitle}</p>
                </div>
                {currentVal && (
                  <button
                    type="button"
                    onClick={() => handleClear(box.field, box.title)}
                    className="p-1.5 rounded-lg bg-[#FEF2F2] border border-rose-200 text-[#B91C1C] hover:bg-rose-100 transition cursor-pointer shrink-0"
                    title="Reset to default icon"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Media Preview & Upload Box */}
              <label className="relative flex flex-col items-center justify-center rounded-xl border border-dashed border-[#7DD3FC] hover:border-[#0284C7] bg-[#F0F9FF] p-4 cursor-pointer transition group min-h-[116px]">
                {currentVal ? (
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src={currentVal}
                      alt={box.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-contain rounded-lg bg-white border border-[#BAE6FD] p-1"
                    />
                    <span className="text-[11px] font-bold text-[#0284C7] group-hover:underline">
                      {isBusy ? 'Processing...' : 'Click to Change Media'}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center gap-1.5">
                    <div className={`w-10 h-10 rounded-xl ${box.iconBg} flex items-center justify-center shadow-xs`}>
                      {box.icon}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#0284C7]">
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{isBusy ? 'Processing...' : 'Upload Method Logo'}</span>
                    </div>
                    <span className="text-[10px] text-[#64748B]">PNG, JPG, WEBP or SVG</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={isBusy}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    handleFileUpload(box.field, file);
                    e.currentTarget.value = '';
                  }}
                  className="hidden"
                />
              </label>

              {/* Direct Image URL input */}
              <div className="flex items-center gap-1.5">
                <input
                  type="url"
                  placeholder="Or paste logo image URL..."
                  defaultValue={currentVal.startsWith('http') ? currentVal : ''}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val && val !== currentVal) {
                      adminUpdateSettings({ [box.field]: val } as Partial<SystemSettings>);
                    }
                  }}
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#BAE6FD] text-[11px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
