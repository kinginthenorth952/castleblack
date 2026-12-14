import { useState } from 'react';
import { ArrowRightLeft, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CommissionTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommissionTransferModal({ isOpen, onClose }: CommissionTransferModalProps) {
  const { currentUser, transferCommissionToBalance, showToast } = useApp();
  const [amount, setAmount] = useState<number>(currentUser?.teamCommission || 0);

  if (!isOpen) return null;

  const commissionBalance = currentUser?.teamCommission || 0;

  const handleTransfer = () => {
    if (amount <= 0) {
      showToast('Please enter a valid amount.', 'error');
      return;
    }
    if (amount > commissionBalance) {
      showToast('Amount exceeds available commission balance.', 'error');
      return;
    }

    const success = transferCommissionToBalance(amount);
    if (success) {
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 dark:bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-6 shadow-[0_20px_50px_rgba(10,77,78,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] text-[#0F172A] dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE8DC] dark:border-[#1E3539]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF4F3] dark:bg-teal-950/60 border border-[#C8E1DF] dark:border-teal-800/50 text-[#0A4D4E] dark:text-teal-400 flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <h3 className="font-jakarta text-xs font-bold text-[#0F172A] dark:text-slate-100 uppercase tracking-wider">
              Commission Transfer
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F5F2EA] dark:hover:bg-[#14272B] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5 mt-4">
          <div className="p-3.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-[#475569] dark:text-slate-400 block">Available Commission</span>
              <span className="font-mono tabular-nums font-bold text-sm text-[#15803D] dark:text-emerald-400">
                Rs {commissionBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAmount(commissionBalance)}
              className="px-2.5 py-1.5 rounded-lg bg-[#EAF4F3] dark:bg-teal-950/60 hover:bg-[#D7ECE9] dark:hover:bg-teal-900/60 text-[11px] font-bold text-[#0A4D4E] dark:text-teal-300 transition cursor-pointer"
            >
              Transfer Max
            </button>
          </div>

          <div>
            <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block mb-1.5">
              Transfer Amount (PKR)
            </label>
            <input
              type="number"
              min="1"
              max={commissionBalance}
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="Enter PKR amount"
              className="w-full rounded-xl bg-[#FBF9F4] dark:bg-[#091315] border border-[#D5CDBE] dark:border-[#29464C] focus:border-[#0A4D4E] dark:focus:border-teal-400 px-3.5 py-2.5 text-xs font-mono font-bold text-[#0F172A] dark:text-slate-100 focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#BDE7D1] dark:border-emerald-800/50 text-xs text-[#334155] dark:text-slate-300 space-y-1">
            <p className="flex items-center gap-1.5 text-[#15803D] dark:text-emerald-400 font-bold">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Instant 0% Fee Wallet Conversion</span>
            </p>
            <p>Funds become instantly withdrawable or eligible to buy plans.</p>
          </div>

          <button
            type="button"
            onClick={handleTransfer}
            disabled={commissionBalance <= 0 || amount <= 0}
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] hover:brightness-105 disabled:opacity-50 text-white font-bold text-xs transition-all duration-200 cursor-pointer"
          >
            Confirm Transfer to Balance
          </button>
        </div>
      </div>
    </div>
  );
}
