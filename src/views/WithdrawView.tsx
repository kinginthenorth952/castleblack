import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDownCircle,
  Building,
  Lock,
  Send,
  UploadCloud,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { EasypaisaLogo, JazzcashLogo } from '../components/PrimeInvestLogo';
import { compressScreenshotFile } from '../utils/imageUpload';

export function WithdrawView() {
  const { currentUser, settings, submitWithdraw, setCurrentView, showToast } = useApp();
  const [gateway, setGateway] = useState<'EASYPAISA' | 'JAZZCASH' | 'BANK'>('EASYPAISA');
  const [amount, setAmount] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableBalance = currentUser?.balance || 0;
  const isWithdrawLocked = Boolean(currentUser?.withdrawLocked);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Screenshot file size exceeds 5MB.', 'error');
      return;
    }
    setIsProcessingImg(true);
    try {
      const compressed = await compressScreenshotFile(file, 960);
      setScreenshotPreview(compressed);
      showToast('Screenshot attached successfully.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Unable to process selected screenshot.', 'error');
    } finally {
      setIsProcessingImg(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isWithdrawLocked) {
      showToast('Withdrawals are currently locked for your account. Please contact support.', 'error');
      return;
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      showToast('Please enter a valid withdrawal amount.', 'error');
      return;
    }

    if (numAmount < settings.minWithdraw) {
      showToast(`Minimum withdrawal is Rs ${settings.minWithdraw}.`, 'error');
      return;
    }

    if (numAmount > availableBalance) {
      showToast('Requested amount exceeds available balance.', 'error');
      return;
    }

    if (!accountNumber.trim() || !accountName.trim()) {
      showToast('Please fill in both account number and account title.', 'error');
      return;
    }

    if (!screenshotPreview) {
      showToast('Please attach a screenshot before submitting your withdrawal request.', 'error');
      return;
    }

    setIsSubmitting(true);
    const ok = await submitWithdraw(
      gateway,
      numAmount,
      accountNumber.trim(),
      accountName.trim(),
      screenshotPreview
    );
    setIsSubmitting(false);

    if (ok) {
      setCurrentView('withdraw-history');
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="Withdraw Funds"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Available Balance Card */}
        <div className="rounded-2xl bg-white border border-[#E6E0D4] p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase font-bold text-[#0A4D4E] tracking-wider block">
              Available Balance
            </span>
            <span className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
              Rs{' '}
              {availableBalance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            <p className={`text-xs mt-0.5 font-bold ${isWithdrawLocked ? 'text-red-700' : 'text-[#15803D]'}`}>
              {isWithdrawLocked ? 'Withdrawals locked by administration' : 'Ready for immediate withdrawal'}
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-[#FEF7E6] border border-[#FDE68A] text-[#D97706] flex items-center justify-center overflow-hidden shrink-0">
            {settings?.withdrawMethodLogoUrl ? (
              <img
                src={settings.withdrawMethodLogoUrl}
                alt="Withdraw Method Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <ArrowDownCircle className="w-6 h-6" />
            )}
          </div>
        </div>

        {/* Withdraw Lock Warning */}
        {isWithdrawLocked && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-xs text-red-800 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-red-900">Withdrawals Locked</h3>
              <p className="mt-0.5 leading-relaxed text-red-700">
                Withdrawals are temporarily locked for your account by administration. Please contact WhatsApp Admin or Helpline support for assistance.
              </p>
            </div>
          </div>
        )}

        {/* Withdrawal Form */}
        <div className="rounded-2xl bg-white border border-[#E6E0D4] p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#334155] block mb-2">
                Select Withdrawal Gateway
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setGateway('EASYPAISA')}
                  className={`min-h-[76px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                    gateway === 'EASYPAISA'
                      ? 'bg-[#ECFDF5] border-[#15803D] text-[#0F172A] shadow-xs'
                      : 'bg-[#FBF9F4] border-[#E6E0D4] text-[#334155] hover:border-[#B8AE9C]'
                  }`}
                >
                  {settings?.easypaisaLogoUrl || settings?.withdrawMethodLogoUrl ? (
                    <img
                      src={settings.easypaisaLogoUrl || settings.withdrawMethodLogoUrl}
                      alt="Easypaisa"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-contain bg-white"
                    />
                  ) : (
                    <EasypaisaLogo className="w-8 h-8" />
                  )}
                  <span className="text-xs font-bold">Easypaisa</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGateway('JAZZCASH')}
                  className={`min-h-[76px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                    gateway === 'JAZZCASH'
                      ? 'bg-[#FEF7E6] border-[#D97706] text-[#0F172A] shadow-xs'
                      : 'bg-[#FBF9F4] border-[#E6E0D4] text-[#334155] hover:border-[#B8AE9C]'
                  }`}
                >
                  {settings?.jazzcashLogoUrl || settings?.withdrawMethodLogoUrl ? (
                    <img
                      src={settings.jazzcashLogoUrl || settings.withdrawMethodLogoUrl}
                      alt="JazzCash"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-contain bg-white"
                    />
                  ) : (
                    <JazzcashLogo className="w-8 h-8" />
                  )}
                  <span className="text-xs font-bold">JazzCash</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGateway('BANK')}
                  className={`min-h-[76px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                    gateway === 'BANK'
                      ? 'bg-[#EAF4F3] border-[#0A4D4E] text-[#0F172A] shadow-xs'
                      : 'bg-[#FBF9F4] border-[#E6E0D4] text-[#334155] hover:border-[#B8AE9C]'
                  }`}
                >
                  {settings?.bankLogoUrl || settings?.withdrawMethodLogoUrl ? (
                    <img
                      src={settings.bankLogoUrl || settings.withdrawMethodLogoUrl}
                      alt="Bank Transfer"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-contain bg-white"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white flex items-center justify-center">
                      <Building className="w-4 h-4" />
                    </div>
                  )}
                  <span className="text-xs font-bold">Bank</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#334155]">
                  Withdraw Amount (PKR)
                </label>
                <button
                  type="button"
                  onClick={() => setAmount(availableBalance.toString())}
                  className="text-xs text-[#0A4D4E] font-bold hover:underline cursor-pointer"
                >
                  Max Amount
                </button>
              </div>
              <input
                type="number"
                placeholder={`Min Rs ${settings.minWithdraw}`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[#0F172A] font-mono text-sm focus:outline-none focus:border-[#0A4D4E]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#334155] block">
                {gateway === 'BANK' ? 'Bank Account Number / IBAN' : 'Mobile Account Number'}
              </label>
              <input
                type="text"
                placeholder={gateway === 'BANK' ? 'e.g. PK00MEZN000123456789' : 'e.g. 03493169701'}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[#0F172A] font-mono text-sm focus:outline-none focus:border-[#0A4D4E]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#334155] block">
                Account Holder Name
              </label>
              <input
                type="text"
                placeholder="e.g. Muhammad Ali"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[#0F172A] text-sm focus:outline-none focus:border-[#0A4D4E]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#334155] block">
                Attach Screenshot <span className="text-[#EA580C]">*</span>
              </label>

              {screenshotPreview ? (
                <div className="relative rounded-xl overflow-hidden border border-[#E6E0D4] bg-[#FBF9F4] p-2">
                  <img
                    src={screenshotPreview}
                    alt="Withdrawal verification screenshot"
                    className="w-full max-h-48 object-contain rounded-lg mx-auto"
                  />
                  <button
                    type="button"
                    onClick={() => setScreenshotPreview(null)}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
                    aria-label="Remove screenshot"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className="border-2 border-dashed border-[#C8E1DF] hover:border-[#0A4D4E] rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer bg-[#FBF9F4] transition-colors duration-200 text-center">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white flex items-center justify-center shadow-xs">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#0F172A] mt-2">
                    {isProcessingImg ? 'Processing screenshot...' : 'Upload Verification Screenshot'}
                  </p>
                  <p className="text-xs text-[#475569] mt-0.5">
                    JPG, PNG or WEBP (Max 5MB)
                  </p>
                  <span className="mt-3 px-3.5 py-1.5 rounded-lg bg-[#EAF4F3] text-[#0A4D4E] text-xs font-bold">
                    Choose File
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleFileChange}
                    disabled={isProcessingImg}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-2.5 text-xs text-[#334155]">
              <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Withdrawals are audited and released 24/7. Settlement is completed within 30-60 minutes.
              </p>
            </div>

            <button
              type="submit"
              disabled={isWithdrawLocked || isSubmitting || isProcessingImg || availableBalance < settings.minWithdraw}
              className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-105 text-white font-bold text-xs uppercase tracking-wider transition-transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer shadow-[0_6px_16px_rgba(234,88,12,0.28)]"
            >
              {isWithdrawLocked ? <Lock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              <span>
                {isWithdrawLocked
                  ? 'Withdrawals Locked'
                  : isSubmitting
                    ? 'Processing...'
                    : 'Confirm Withdrawal'}
              </span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
