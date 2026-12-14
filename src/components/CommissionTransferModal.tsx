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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/50 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-6 shadow-[0_20px_54px_rgba(234,88,12,0.22)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.68)] text-[#111827] dark:text-stone-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#F6ECDF] dark:border-[#2D2019]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FFF3E6] dark:bg-orange-950/60 border border-[#FDBA74]/50 dark:border-orange-800/50 text-[#C2410C] dark:text-[#FB923C] flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-stone-100 uppercase tracking-wider">
              Commission Transfer
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#57534E] dark:text-stone-400 hover:text-[#111827] dark:hover:text-white hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5 mt-4">
          <div className="p-3.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-[#57534E] dark:text-stone-400 block">Available Commission</span>
              <span className="font-mono tabular-nums font-bold text-sm text-[#15803D] dark:text-emerald-400">
                Rs {commissionBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAmount(commissionBalance)}
              className="px-2.5 py-1.5 rounded-lg bg-[#FFF3E6] dark:bg-orange-950/60 hover:bg-[#FFE4C7] dark:hover:bg-orange-900/60 text-[11px] font-bold text-[#C2410C] dark:text-[#FB923C] transition cursor-pointer"
            >
              Transfer Max
            </button>
          </div>

          <div>
            <label className="text-xs font-bold text-[#374151] dark:text-stone-300 block mb-1.5">
              Transfer Amount (PKR)
            </label>
            <input
              type="number"
              min="1"
              max={commissionBalance}
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="Enter PKR amount"
              className="w-full rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#422B1E] focus:border-[#EA580C] dark:focus:border-[#FB923C] px-3.5 py-2.5 text-xs font-mono font-bold text-[#111827] dark:text-stone-100 focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#BDE7D1] dark:border-emerald-800/50 text-xs text-[#374151] dark:text-stone-300 space-y-1">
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
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-110 disabled:opacity-50 text-white font-bold text-xs transition-all duration-200 cursor-pointer shadow-[0_6px_20px_rgba(234,88,12,0.3)]"
          >
            Confirm Transfer to Balance
          </button>
        </div>
      </div>
    </div>
  );
}
