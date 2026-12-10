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
      icon: <ArrowDownLeft className="w-5 h-5 text-emerald-400" />,
    },
    {
      field: 'withdrawMethodLogoUrl',
      title: 'Withdraw Method Logo',
      subtitle: 'Displayed on Withdraw portal & payout method cards',
      icon: <ArrowUpRight className="w-5 h-5 text-amber-400" />,
    },
    {
      field: 'easypaisaLogoUrl',
      title: 'Easypaisa Gateway Logo',
      subtitle: 'Overrides Easypaisa badge across Deposit & Withdraw',
      icon: <Wallet className="w-5 h-5 text-emerald-400" />,
    },
    {
      field: 'jazzcashLogoUrl',
      title: 'JazzCash Gateway Logo',
      subtitle: 'Overrides JazzCash badge across Deposit & Withdraw',
      icon: <Wallet className="w-5 h-5 text-rose-400" />,
    },
    {
      field: 'bankLogoUrl',
      title: 'Bank Transfer Logo',
      subtitle: 'Overrides Commercial Bank icon on Withdraw screen',
      icon: <Building2 className="w-5 h-5 text-sky-400" />,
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
    <div className="p-5 sm:p-6 rounded-2xl bg-[#11151A] border border-[#252B33] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#212730] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#171C22] border border-[#343B45] text-[#D6B36A] flex items-center justify-center">
            <ImageIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#F4F1EA]">
              Payment Method Media Logos (Deposit &amp; Withdraw)
            </h3>
            <p className="text-[11px] text-[#7F8792]">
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
              className="p-4 rounded-xl bg-[#161B22] border border-[#252B33] flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-[#F4F1EA]">{box.title}</h4>
                  <p className="text-[10px] text-[#7F8792] mt-0.5 leading-snug">{box.subtitle}</p>
                </div>
                {currentVal && (
                  <button
                    type="button"
                    onClick={() => handleClear(box.field, box.title)}
                    className="p-1.5 rounded-lg bg-[#11151A] border border-[#2A313D] text-[#9EA7B4] hover:text-rose-400 transition cursor-pointer"
                    title="Reset to default icon"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Media Preview & Upload Box */}
              <label className="relative flex flex-col items-center justify-center rounded-xl border border-dashed border-[#343D4B] hover:border-[#D6B36A] bg-[#0E1217] p-4 cursor-pointer transition group min-h-[116px]">
                {currentVal ? (
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src={currentVal}
                      alt={box.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-contain rounded-lg bg-white p-1"
                    />
                    <span className="text-[10px] font-semibold text-[#D6B36A] group-hover:underline">
                      {isBusy ? 'Processing...' : 'Click to Change Media'}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center gap-1.5">
                    <div className="w-10 h-10 rounded-xl bg-[#171C22] border border-[#2A313D] flex items-center justify-center">
                      {box.icon}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-[#D6B36A]">
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{isBusy ? 'Processing...' : 'Upload Method Logo'}</span>
                    </div>
                    <span className="text-[10px] text-[#636C78]">PNG, JPG, WEBP or SVG</span>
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
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0E1217] border border-[#252B33] text-[11px] text-[#F4F1EA] placeholder:text-[#636C78] focus:outline-none focus:border-[#D6B36A]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
