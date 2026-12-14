import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Send,
  UploadCloud,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { compressScreenshotFile } from '../utils/imageUpload';

export function ManualDepositView() {
  const {
    plans,
    selectedPlanForDeposit,
    setSelectedPlanForDeposit,
    settings,
    submitDeposit,
    setCurrentView,
    showToast,
  } = useApp();

  const [depositPurpose, setDepositPurpose] = useState<'plan' | 'wallet'>('plan');
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    selectedPlanForDeposit ? selectedPlanForDeposit.id : plans[0]?.id || ''
  );
  const [customAmount, setCustomAmount] = useState<number>(380);

  const activePlan =
    plans.find((p) => p.id === selectedPlanId) || selectedPlanForDeposit || plans[0];
  const payableAmount =
    depositPurpose === 'plan' ? (activePlan ? activePlan.price : 380) : customAmount;

  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedName, setCopiedName] = useState(false);
  const [userTrxId, setUserTrxId] = useState('');
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCopyNumber = () => {
    navigator.clipboard?.writeText(settings.easypaisaAccount);
    setCopiedNumber(true);
    showToast('Account number copied!', 'success');
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleCopyName = () => {
    navigator.clipboard?.writeText(settings.easypaisaTitle);
    setCopiedName(true);
    showToast('Account name copied!', 'success');
    setTimeout(() => setCopiedName(false), 2000);
  };

  const [isProcessingSlip, setIsProcessingSlip] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image file size exceeds 5MB.', 'error');
      return;
    }
    setIsProcessingSlip(true);
    try {
      const compressed = await compressScreenshotFile(file, 960);
      setScreenshotPreview(compressed);
      showToast('Deposit slip uploaded successfully.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Please upload a valid JPG, PNG, or WEBP deposit slip.', 'error');
    } finally {
      setIsProcessingSlip(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userTrxId.trim()) {
      showToast('Please enter the Sender Transaction ID (TRX ID).', 'error');
      return;
    }
    if (!screenshotPreview) {
      showToast('Please upload a screenshot of your payment receipt.', 'error');
      return;
    }

    if (depositPurpose === 'wallet' && payableAmount < (settings?.minDeposit || 200)) {
      showToast(`Minimum wallet deposit is Rs ${settings?.minDeposit || 200}.`, 'error');
      return;
    }

    setIsSubmitting(true);
    const targetPlanId =
      depositPurpose === 'plan' && activePlan ? activePlan.id : undefined;
    const ok = await submitDeposit(
      'EASYPAISA',
      payableAmount,
      userTrxId.trim().toUpperCase(),
      screenshotPreview,
      targetPlanId
    );
    setIsSubmitting(false);

    if (ok) {
      setCurrentView('deposit-history');
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] dark:text-slate-100 flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="Manual Payment"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-2xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Top Gateway Summary Card */}
        <div className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#BDE7D1] dark:border-emerald-800/50 flex items-center justify-center text-[#15803D] dark:text-emerald-400 overflow-hidden shrink-0">
                {settings?.depositMethodLogoUrl || settings?.easypaisaLogoUrl ? (
                  <img
                    src={settings.depositMethodLogoUrl || settings.easypaisaLogoUrl}
                    alt="Deposit Method Logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain p-1 bg-white"
                  />
                ) : (
                  <Wallet className="w-5 h-5" />
                )}
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold text-[#0A4D4E] dark:text-teal-400 tracking-wider">
                  Selected Gateway
                </span>
                <h3 className="font-jakarta text-base font-bold text-[#0F172A] dark:text-slate-100">EASYPAISA</h3>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] uppercase font-bold text-[#475569] dark:text-slate-400 tracking-wider block">
                Total Payable
              </span>
              <span className="text-lg font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
                Rs {payableAmount.toLocaleString()} PKR
              </span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#EFE8DC] dark:border-[#1E3539] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs text-[#334155] dark:text-slate-300 font-bold block">
                Deposit Purpose
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDepositPurpose('plan')}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    depositPurpose === 'plan'
                      ? 'bg-[#0A4D4E] text-white shadow-xs'
                      : 'bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  Subscribe Plan
                </button>
                <button
                  type="button"
                  onClick={() => setDepositPurpose('wallet')}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    depositPurpose === 'wallet'
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  Wallet Balance
                </button>
              </div>
            </div>

            {depositPurpose === 'plan' ? (
              <div>
                <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block mb-1.5">
                  Select Plan to Subscribe Upon Approval
                </label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => {
                    setSelectedPlanId(e.target.value);
                    const found = plans.find((p) => p.id === e.target.value);
                    if (found) setSelectedPlanForDeposit(found);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#091315] border border-[#D5CDBE] dark:border-[#29464C] text-xs font-semibold text-[#0F172A] dark:text-slate-100 focus:outline-none focus:border-[#0A4D4E] dark:focus:border-teal-400"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — Price: Rs {p.price.toLocaleString()} (Daily Yield: Rs{' '}
                      {p.dailyEarning.toLocaleString()})
                    </option>
                  ))}
                </select>
                {activePlan && (
                  <div className="mt-2.5 p-3 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] flex items-center justify-between text-xs">
                    <span className="text-[#334155] dark:text-slate-300">
                      Selected Tier: <strong className="text-[#0F172A] dark:text-slate-100">{activePlan.name}</strong>
                    </span>
                    <span className="text-[#15803D] dark:text-emerald-400 font-bold font-mono tabular-nums">
                      Daily Yield: Rs {activePlan.dailyEarning.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block mb-1.5">
                  Enter Wallet Deposit Amount (PKR)
                </label>
                <input
                  type="number"
                  min={settings?.minDeposit || 200}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(Number(e.target.value))}
                  placeholder="Enter amount in PKR"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#091315] border border-[#D5CDBE] dark:border-[#29464C] text-xs font-mono font-bold text-[#0F172A] dark:text-slate-100 placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0A4D4E] dark:focus:border-teal-400"
                />
              </div>
            )}
          </div>
        </div>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Left Column: Payment Details */}
          <div className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-jakarta text-sm font-bold text-[#0F172A] dark:text-slate-100">Payment Details</h3>
                <span className="text-xs text-[#D97706] dark:text-amber-400 font-bold">Send payment here</span>
              </div>

              <div className="space-y-1.5 mb-3">
                <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block">
                  Account Number
                </label>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                  <span className="font-mono font-bold text-sm text-[#0F172A] dark:text-slate-100 tabular-nums">
                    {settings.easypaisaAccount}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className="min-w-[38px] min-h-[38px] p-1.5 rounded-lg bg-[#EAF4F3] dark:bg-teal-950/70 text-[#0A4D4E] dark:text-teal-300 hover:bg-[#D5E9E7] dark:hover:bg-teal-900/70 flex items-center justify-center transition cursor-pointer"
                    title="Copy Account Number"
                  >
                    {copiedNumber ? (
                      <Check className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 mb-4">
                <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block">
                  Account Name
                </label>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                  <span className="font-bold text-sm text-[#0F172A] dark:text-slate-100">
                    {settings.easypaisaTitle}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyName}
                    className="min-w-[38px] min-h-[38px] p-1.5 rounded-lg bg-[#EAF4F3] dark:bg-teal-950/70 text-[#0A4D4E] dark:text-teal-300 hover:bg-[#D5E9E7] dark:hover:bg-teal-900/70 flex items-center justify-center transition cursor-pointer"
                    title="Copy Account Name"
                  >
                    {copiedName ? (
                      <Check className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-xs font-bold text-[#334155] dark:text-slate-300 block mb-2 text-center">
                  Payment QR Code
                </span>
                <QRCodeDisplay value={settings.easypaisaAccount} />
              </div>
            </div>
          </div>

          {/* Right Column: Submit Proof */}
          <div className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none flex flex-col justify-between">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-jakarta text-sm font-bold text-[#0F172A] dark:text-slate-100">Submit Proof</h3>
                <span className="text-xs text-[#475569] dark:text-slate-400">Complete required fields</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block">
                  Payment Screenshot
                </label>

                {screenshotPreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-[#E6E0D4] dark:border-[#1E3539] bg-[#FBF9F4] dark:bg-[#13262A] p-2">
                    <img
                      src={screenshotPreview}
                      alt="Payment receipt preview"
                      className="w-full max-h-48 object-contain rounded-lg mx-auto"
                    />
                    <button
                      type="button"
                      onClick={() => setScreenshotPreview(null)}
                      className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-[#C8E1DF] dark:border-[#29464C] hover:border-[#0A4D4E] dark:hover:border-teal-400 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer bg-[#FBF9F4] dark:bg-[#13262A] transition-colors duration-200 text-center group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white flex items-center justify-center shadow-xs">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100 mt-2">
                      {isProcessingSlip ? 'Processing deposit slip...' : 'Upload Payment Screenshot'}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                      JPG, PNG or WEBP (Max 5MB)
                    </p>
                    <span className="mt-3 px-3.5 py-1.5 rounded-lg bg-[#EAF4F3] dark:bg-teal-950/70 text-[#0A4D4E] dark:text-teal-300 text-xs font-bold">
                      Choose File
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={handleFileChange}
                      disabled={isProcessingSlip}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block">
                  Sender TRX ID / TID
                </label>
                <input
                  type="text"
                  placeholder="e.g. 84920491823"
                  value={userTrxId}
                  onChange={(e) => setUserTrxId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#091315] border border-[#D5CDBE] dark:border-[#29464C] text-[#0F172A] dark:text-slate-100 text-xs font-mono placeholder:text-[#64748B] dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0A4D4E] dark:focus:border-teal-400"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800/50 flex items-start gap-2.5 text-xs text-[#0F172A] dark:text-slate-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706] dark:text-amber-400" />
                <p className="leading-relaxed text-[#334155] dark:text-amber-200/90">
                  Verify the recipient account and transaction ID carefully before submitting. Verification takes approximately 15 minutes.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isProcessingSlip}
                className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-b from-[#16A34A] to-[#15803D] hover:brightness-105 text-white font-bold text-xs uppercase tracking-wider transition-transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-[0_6px_16px_rgba(21,128,61,0.25)]"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Submitting...' : 'Submit Deposit'}</span>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
