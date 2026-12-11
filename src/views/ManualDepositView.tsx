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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        showToast('Image file size exceeds 4MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setScreenshotPreview(event.target?.result as string);
        showToast('Screenshot uploaded successfully.', 'success');
      };
      reader.readAsDataURL(file);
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
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'Systems Hub Pay'}
        subtitle="Manual Payment"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-2xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Top Gateway Summary Card */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white border border-[#BAE6FD] flex items-center justify-center text-[#15803D] overflow-hidden shrink-0">
                {settings?.depositMethodLogoUrl || settings?.easypaisaLogoUrl ? (
                  <img
                    src={settings.depositMethodLogoUrl || settings.easypaisaLogoUrl}
                    alt="Deposit Method Logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <Wallet className="w-5 h-5" />
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#0284C7] tracking-wider">
                  Selected Gateway
                </span>
                <h3 className="text-base font-bold text-[#0F172A]">EASYPAISA</h3>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-[#475569] tracking-wider block">
                Total Payable
              </span>
              <span className="text-lg font-bold font-mono tabular-nums text-[#15803D]">
                Rs {payableAmount.toLocaleString()} PKR
              </span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#BAE6FD] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[10px] text-[#475569] uppercase font-bold tracking-wider block">
                Deposit Purpose
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDepositPurpose('plan')}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    depositPurpose === 'plan'
                      ? 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-xs'
                      : 'bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Subscribe Plan
                </button>
                <button
                  type="button"
                  onClick={() => setDepositPurpose('wallet')}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    depositPurpose === 'wallet'
                      ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-xs'
                      : 'bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Wallet Balance
                </button>
              </div>
            </div>

            {depositPurpose === 'plan' ? (
              <div>
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block mb-1.5">
                  Select Plan to Subscribe Upon Approval
                </label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => {
                    setSelectedPlanId(e.target.value);
                    const found = plans.find((p) => p.id === e.target.value);
                    if (found) setSelectedPlanForDeposit(found);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — Price: Rs {p.price.toLocaleString()} (Daily Yield: Rs{' '}
                      {p.dailyEarning.toLocaleString()})
                    </option>
                  ))}
                </select>
                {activePlan && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-white/90 border border-[#BAE6FD] flex items-center justify-between text-xs">
                    <span className="text-[#475569]">
                      Selected Tier: <strong className="text-[#0F172A]">{activePlan.name}</strong>
                    </span>
                    <span className="text-[#15803D] font-bold font-mono tabular-nums">
                      Daily Yield: Rs {activePlan.dailyEarning.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block mb-1.5">
                  Enter Wallet Deposit Amount (PKR)
                </label>
                <input
                  type="number"
                  min={settings?.minDeposit || 200}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(Number(e.target.value))}
                  placeholder="Enter amount in PKR"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono font-bold text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>
            )}
          </div>
        </div>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Left Column: Payment Details */}
          <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#0F172A]">Payment Details</h3>
                <span className="text-[11px] text-[#D97706] font-bold">Send payment here</span>
              </div>

              <div className="space-y-1.5 mb-3">
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                  Account Number
                </label>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#BAE6FD]">
                  <span className="font-mono font-bold text-sm text-[#0F172A] tabular-nums">
                    {settings.easypaisaAccount}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className="min-w-[38px] min-h-[38px] p-1.5 rounded-lg bg-[#E0F2FE] text-[#0284C7] hover:bg-[#BAE6FD] flex items-center justify-center transition cursor-pointer"
                    title="Copy Account Number"
                  >
                    {copiedNumber ? (
                      <Check className="w-4 h-4 text-[#15803D]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 mb-4">
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                  Account Name
                </label>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#BAE6FD]">
                  <span className="font-bold text-sm text-[#0F172A]">
                    {settings.easypaisaTitle}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyName}
                    className="min-w-[38px] min-h-[38px] p-1.5 rounded-lg bg-[#E0F2FE] text-[#0284C7] hover:bg-[#BAE6FD] flex items-center justify-center transition cursor-pointer"
                    title="Copy Account Name"
                  >
                    {copiedName ? (
                      <Check className="w-4 h-4 text-[#15803D]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block mb-2 text-center">
                  Payment QR Code
                </span>
                <QRCodeDisplay value={settings.easypaisaAccount} />
              </div>
            </div>
          </div>

          {/* Right Column: Submit Proof */}
          <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col justify-between">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A]">Submit Proof</h3>
                <span className="text-[11px] text-[#475569]">Complete required fields</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                  Payment Screenshot
                </label>

                {screenshotPreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-[#BAE6FD] bg-white p-2">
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
                  <label className="border-2 border-dashed border-[#7DD3FC] hover:border-[#0284C7] rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer bg-white/90 transition-colors duration-200 text-center group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white flex items-center justify-center shadow-xs">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-[#0F172A] mt-2">
                      Upload Payment Screenshot
                    </p>
                    <p className="text-[10px] text-[#475569] mt-0.5">
                      JPG, PNG or WEBP (Max 4MB)
                    </p>
                    <span className="mt-3 px-3.5 py-1.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] text-xs font-bold">
                      Choose File
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                  Sender TRX ID / TID
                </label>
                <input
                  type="text"
                  placeholder="e.g. 84920491823"
                  value={userTrxId}
                  onChange={(e) => setUserTrxId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-[#0F172A] text-xs font-mono placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-white/90 border border-[#BAE6FD] flex items-start gap-2.5 text-[11px] text-[#0F172A]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                <p className="leading-relaxed text-[#475569]">
                  Verify the recipient account and transaction ID carefully before submitting. Verification takes approximately 15 minutes.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs uppercase tracking-wider transition-transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-[0_6px_16px_rgba(21,128,61,0.28)]"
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
