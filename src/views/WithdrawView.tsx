import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDownCircle,
  Building,
  Lock,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { EasypaisaLogo, JazzcashLogo } from '../components/PrimeInvestLogo';

export function WithdrawView() {
  const { currentUser, settings, submitWithdraw, setCurrentView, showToast } = useApp();
  const [gateway, setGateway] = useState<'EASYPAISA' | 'JAZZCASH' | 'BANK'>('EASYPAISA');
  const [amount, setAmount] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableBalance = currentUser?.balance || 0;
  const isWithdrawLocked = Boolean(currentUser?.withdrawLocked);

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

    setIsSubmitting(true);
    const ok = await submitWithdraw(
      gateway,
      numAmount,
      accountNumber.trim(),
      accountName.trim()
    );
    setIsSubmitting(false);

    if (ok) {
      setCurrentView('withdraw-history');
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#111827] dark:text-[#FAF7F2] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="Withdraw Funds"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Available Balance Card */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase font-bold text-[#C2410C] dark:text-[#FB923C] tracking-wider block">
              Available Balance
            </span>
            <span className="text-2xl font-bold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2]">
              Rs{' '}
              {availableBalance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            <p className={`text-xs mt-0.5 font-bold ${isWithdrawLocked ? 'text-red-700 dark:text-red-400' : 'text-[#15803D] dark:text-emerald-400'}`}>
              {isWithdrawLocked ? 'Withdrawals locked by administration' : 'Ready for immediate withdrawal'}
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-[#FFF3E6] dark:bg-[#241610] border border-[#F7D9B9] dark:border-[#422B1E] text-[#EA580C] dark:text-[#FB923C] flex items-center justify-center overflow-hidden shrink-0">
            {settings?.withdrawMethodLogoUrl ? (
              <img
                src={settings.withdrawMethodLogoUrl}
                alt="Withdraw Method Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-1 bg-white"
              />
            ) : (
              <ArrowDownCircle className="w-6 h-6" />
            )}
          </div>
        </div>

        {/* Withdraw Lock Warning */}
        {isWithdrawLocked && (
          <div className="rounded-2xl bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-800/50 p-4 flex items-start gap-3 text-xs text-red-800 dark:text-red-300 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-red-900 dark:text-red-200">Withdrawals Locked</h3>
              <p className="mt-0.5 leading-relaxed text-red-700 dark:text-red-300">
                Withdrawals are temporarily locked for your account by administration. Please contact WhatsApp Admin or Helpline support for assistance.
              </p>
            </div>
          </div>
        )}

        {/* Withdrawal Form */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#374151] dark:text-[#D6CFC7] block mb-2">
                Select Withdrawal Gateway
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setGateway('EASYPAISA')}
                  className={`min-h-[76px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                    gateway === 'EASYPAISA'
                      ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 border-[#15803D] dark:border-emerald-500 text-[#111827] dark:text-[#FAF7F2] shadow-xs'
                      : 'bg-[#FFF9F2] dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] text-[#374151] dark:text-[#D6CFC7] hover:border-[#FDBA74] dark:hover:border-orange-500/40'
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
                      ? 'bg-[#FEF7E6] dark:bg-amber-950/50 border-[#D97706] dark:border-amber-500 text-[#111827] dark:text-[#FAF7F2] shadow-xs'
                      : 'bg-[#FFF9F2] dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] text-[#374151] dark:text-[#D6CFC7] hover:border-[#FDBA74] dark:hover:border-orange-500/40'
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
                      ? 'bg-[#FFF3E6] dark:bg-orange-950/55 border-[#EA580C] dark:border-[#FB923C] text-[#111827] dark:text-[#FAF7F2] shadow-[0_4px_14px_rgba(234,88,12,0.16)]'
                      : 'bg-[#FFF9F2] dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] text-[#374151] dark:text-[#D6CFC7] hover:border-[#FDBA74] dark:hover:border-orange-500/40'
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
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#F97316] to-[#C2410C] text-white flex items-center justify-center shadow-xs">
                      <Building className="w-4 h-4" />
                    </div>
                  )}
                  <span className="text-xs font-bold">Bank</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#374151] dark:text-[#D6CFC7]">
                  Withdraw Amount (PKR)
                </label>
                <button
                  type="button"
                  onClick={() => setAmount(availableBalance.toString())}
                  className="text-xs text-[#C2410C] dark:text-[#FB923C] font-bold hover:underline cursor-pointer"
                >
                  Max Amount
                </button>
              </div>
              <input
                type="number"
                placeholder={`Min Rs ${settings.minWithdraw}`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#3D2A1F] text-[#111827] dark:text-[#FAF7F2] placeholder:text-[#78716C] dark:placeholder:text-stone-500 font-mono text-sm focus:outline-none focus:border-[#EA580C] dark:focus:border-[#FB923C]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#374151] dark:text-[#D6CFC7] block">
                {gateway === 'BANK' ? 'Bank Account Number / IBAN' : 'Mobile Account Number'}
              </label>
              <input
                type="text"
                placeholder={gateway === 'BANK' ? 'e.g. PK00MEZN000123456789' : 'e.g. 03493169701'}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#3D2A1F] text-[#111827] dark:text-[#FAF7F2] placeholder:text-[#78716C] dark:placeholder:text-stone-500 font-mono text-sm focus:outline-none focus:border-[#EA580C] dark:focus:border-[#FB923C]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#374151] dark:text-[#D6CFC7] block">
                Account Holder Name
              </label>
              <input
                type="text"
                placeholder="e.g. Muhammad Ali"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#3D2A1F] text-[#111827] dark:text-[#FAF7F2] placeholder:text-[#78716C] dark:placeholder:text-stone-500 text-sm focus:outline-none focus:border-[#EA580C] dark:focus:border-[#FB923C]"
                required
              />
            </div>

            <div className="p-3 rounded-xl bg-[#FFFBEB] dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800/50 flex items-start gap-2.5 text-xs text-[#374151] dark:text-amber-200/90">
              <AlertCircle className="w-4 h-4 text-[#D97706] dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Withdrawals are audited and released 24/7. Settlement is completed within 30-60 minutes.
              </p>
            </div>

            <button
              type="submit"
              disabled={isWithdrawLocked || isSubmitting || availableBalance < settings.minWithdraw}
              className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#F97316] hover:brightness-105 text-white font-bold text-xs uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer shadow-[0_8px_22px_rgba(234,88,12,0.34)]"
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
