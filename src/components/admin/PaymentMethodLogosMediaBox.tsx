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
import { compressLogoFile, isSafeImageUrl } from '../../utils/imageUpload';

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
      iconBg: 'bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white',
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
    <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E6E0D4] shadow-[0_6px_20px_rgba(10,77,78,0.06)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFE8DC] pb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white flex items-center justify-center shadow-xs shrink-0">
            <ImageIcon className="w-5 h-5 text-[#FCD34D]" />
          </div>
          <div>
            <h3 className="font-jakarta text-base font-bold text-[#0F172A]">
              Payment Method Media Logos (Deposit &amp; Withdraw)
            </h3>
            <p className="text-[13px] text-[#475569] mt-0.5">
              Upload raster images or paste HTTPS image URLs to customize payment logos live across the platform.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {boxes.map((box) => {
          const currentVal = (settings?.[box.field] as string) || '';
          const safeCurrentVal = isSafeImageUrl(currentVal) ? currentVal : '';
          const isBusy = uploadingField === box.field;

          return (
            <div
              key={box.field}
              className="p-4 rounded-2xl bg-[#FBF9F4] border border-[#E6E0D4] flex flex-col justify-between space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-jakarta text-sm font-bold text-[#0F172A]">{box.title}</h4>
                  <p className="text-xs text-[#475569] mt-0.5 leading-snug">{box.subtitle}</p>
                </div>
                {safeCurrentVal && (
                  <button
                    type="button"
                    onClick={() => handleClear(box.field, box.title)}
                    className="p-1.5 rounded-lg bg-[#FEF2F2] border border-rose-200 text-[#B91C1C] hover:bg-rose-100 transition cursor-pointer shrink-0"
                    title="Reset to default icon"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Media Preview & Upload Box */}
              <label className="relative flex flex-col items-center justify-center rounded-xl border border-dashed border-[#A7D3D0] hover:border-[#0A4D4E] bg-white p-4 cursor-pointer transition group min-h-[120px]">
                {safeCurrentVal ? (
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src={safeCurrentVal}
                      alt={box.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-contain rounded-lg bg-[#FBF9F4] border border-[#E6E0D4] p-1"
                    />
                    <span className="text-xs font-bold text-[#0A4D4E] group-hover:underline">
                      {isBusy ? 'Processing...' : 'Click to Change Media'}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center gap-1.5">
                    <div className={`w-10 h-10 rounded-xl ${box.iconBg} flex items-center justify-center shadow-xs`}>
                      {box.icon}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A4D4E]">
                      <UploadCloud className="w-4 h-4" />
                      <span>{isBusy ? 'Processing...' : 'Upload Method Logo'}</span>
                    </div>
                    <span className="text-xs text-[#475569]">PNG, JPG, WEBP or GIF</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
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
                  placeholder="Or paste HTTPS logo image URL..."
                  defaultValue={safeCurrentVal.startsWith('http') ? safeCurrentVal : ''}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (!val || val === currentVal) return;
                    if (!isSafeImageUrl(val) || !val.startsWith('https://')) {
                      showToast('Enter a valid https:// image URL.', 'error');
                      e.target.value = safeCurrentVal.startsWith('http') ? safeCurrentVal : '';
                      return;
                    }
                    adminUpdateSettings({ [box.field]: val } as Partial<SystemSettings>);
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white border border-[#D5CDBE] text-xs text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
