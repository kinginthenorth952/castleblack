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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/40 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white border border-[rgba(28,27,25,0.08)] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.12)] text-[#18181B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(28,27,25,0.08)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#EFECE6] text-[#0F4C81] flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-[#18181B] uppercase tracking-wider">
              Commission Transfer
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#52525B] hover:text-[#18181B] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5 mt-4">
          <div className="p-3 rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.08)] flex items-center justify-between">
            <div>
              <span className="text-[10px] text-[#52525B] block">Available Commission</span>
              <span className="font-mono tabular-nums font-bold text-sm text-[#15803D]">
                Rs {commissionBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAmount(commissionBalance)}
              className="px-2.5 py-1.5 rounded-[8px] bg-[#EFECE6] hover:bg-[#E5E0D7] text-[10px] font-semibold text-[#18181B] transition cursor-pointer"
            >
              Transfer Max
            </button>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-[#52525B] uppercase tracking-wider block mb-1.5">
              Transfer Amount (PKR)
            </label>
            <input
              type="number"
              min="1"
              max={commissionBalance}
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="Enter PKR amount"
              className="w-full rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.12)] focus:border-[#0F4C81] px-3.5 py-2.5 text-xs font-mono font-bold text-[#18181B] focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-[8px] bg-[#EFECE6] text-[11px] text-[#52525B] space-y-1">
            <p className="flex items-center gap-1.5 text-[#15803D] font-semibold">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Instant 0% Fee Wallet Conversion</span>
            </p>
            <p>Funds become instantly withdrawable or eligible to buy plans.</p>
          </div>

          <button
            type="button"
            onClick={handleTransfer}
            disabled={commissionBalance <= 0 || amount <= 0}
            className="w-full py-2.5 rounded-[8px] bg-[#0F4C81] hover:bg-[#0A355C] disabled:opacity-50 text-white font-semibold text-xs transition-all duration-200 cursor-pointer"
          >
            Confirm Transfer to Balance
          </button>
        </div>
      </div>
    </div>
  );
}
