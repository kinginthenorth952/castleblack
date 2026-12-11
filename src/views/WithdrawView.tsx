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
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'Systems Hub Pay'}
        subtitle="Withdraw Funds"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Available Balance Card */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#0284C7] tracking-wider block">
              Available Balance
            </span>
            <span className="text-2xl font-bold font-mono tabular-nums text-[#0F172A]">
              Rs{' '}
              {availableBalance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            <p className={`text-[11px] mt-0.5 font-bold ${isWithdrawLocked ? 'text-red-700' : 'text-[#15803D]'}`}>
              {isWithdrawLocked ? 'Withdrawals locked by administration' : 'Ready for immediate withdrawal'}
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-white border border-[#BAE6FD] text-[#D97706] flex items-center justify-center overflow-hidden shrink-0">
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
          <div className="rounded-2xl bg-red-50/95 border border-red-200 p-4 flex items-start gap-3 text-xs text-red-800 shadow-xs">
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
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block mb-2">
                Select Withdrawal Gateway
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setGateway('EASYPAISA')}
                  className={`min-h-[76px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                    gateway === 'EASYPAISA'
                      ? 'bg-[#DCFCE7] border-[#22C55E] text-[#0F172A] shadow-xs'
                      : 'bg-white border-[#BAE6FD] text-[#475569] hover:border-[#38BDF8]'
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
                      ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#0F172A] shadow-xs'
                      : 'bg-white border-[#BAE6FD] text-[#475569] hover:border-[#38BDF8]'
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
                      ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0F172A] shadow-xs'
                      : 'bg-white border-[#BAE6FD] text-[#475569] hover:border-[#38BDF8]'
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
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center">
                      <Building className="w-4 h-4" />
                    </div>
                  )}
                  <span className="text-xs font-bold">Bank</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">
                  Withdraw Amount (PKR)
                </label>
                <button
                  type="button"
                  onClick={() => setAmount(availableBalance.toString())}
                  className="text-[11px] text-[#0284C7] font-bold hover:underline cursor-pointer"
                >
                  Max Amount
                </button>
              </div>
              <input
                type="number"
                placeholder={`Min Rs ${settings.minWithdraw}`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-[#0F172A] font-mono text-sm focus:outline-none focus:border-[#0284C7]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                {gateway === 'BANK' ? 'Bank Account Number / IBAN' : 'Mobile Account Number'}
              </label>
              <input
                type="text"
                placeholder={gateway === 'BANK' ? 'e.g. PK00MEZN000123456789' : 'e.g. 03493169701'}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-[#0F172A] font-mono text-sm focus:outline-none focus:border-[#0284C7]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                Account Holder Name
              </label>
              <input
                type="text"
                placeholder="e.g. Muhammad Ali"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-[#0F172A] text-sm focus:outline-none focus:border-[#0284C7]"
                required
              />
            </div>

            <div className="p-3 rounded-xl bg-white/90 border border-[#BAE6FD] flex items-start gap-2.5 text-xs text-[#475569]">
              <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Withdrawals are audited and released 24/7. Settlement is completed within 30-60 minutes.
              </p>
            </div>

            <button
              type="submit"
              disabled={isWithdrawLocked || isSubmitting || availableBalance < settings.minWithdraw}
              className="w-full min-h-[48px] py-3 rounded-xl bg-gradient-to-b from-[#FB923C] via-[#F59E0B] to-[#D97706] hover:from-[#F97316] hover:to-[#B45309] text-white font-bold text-xs uppercase tracking-wider transition-transform active:scale-95 flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer shadow-[0_6px_16px_rgba(217,119,6,0.28)]"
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
