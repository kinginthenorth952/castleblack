import {
  Calculator,
  Coins,
  History,
  Layers,
  Sparkles,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface QuickActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCalculator: () => void;
  onOpenTransfer: () => void;
}

export function QuickActionSheet({
  isOpen,
  onClose,
  onOpenCalculator,
  onOpenTransfer,
}: QuickActionSheetProps) {
  const { setCurrentView, currentUser } = useApp();

  if (!isOpen) return null;

  const handleNavigate = (view: any) => {
    setCurrentView(view);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#111827]/50 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#140F0D] border-t sm:border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_20px_54px_rgba(234,88,12,0.22)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.68)] text-[#111827] dark:text-stone-100 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-[#E3CCA9] dark:bg-[#422B1E] rounded-full mx-auto -mt-1 mb-4 sm:hidden" />

        <div className="flex items-center justify-between pb-3 border-b border-[#F6ECDF] dark:border-[#2D2019]">
          <div>
            <h3 className="font-jakarta text-sm font-bold text-[#111827] dark:text-stone-100 tracking-tight">
              Quick Portals &amp; Utilities
            </h3>
            <p className="text-xs text-[#57534E] dark:text-stone-400">Instant 1-tap shortcuts</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-[#57534E] dark:text-stone-400 hover:text-[#111827] dark:hover:text-white hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => handleNavigate('plans')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#15803D]/50 dark:hover:border-emerald-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#15803D] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#111827] dark:text-stone-100">Deposit</span>
            <span className="text-[11px] text-[#57534E] dark:text-stone-400">Add Funds</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('withdraw')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#EA580C]/50 dark:hover:border-orange-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white flex items-center justify-center mb-1.5 shadow-[0_4px_12px_rgba(234,88,12,0.28)]">
              <Coins className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#111827] dark:text-stone-100">Withdraw</span>
            <span className="text-[11px] text-[#57534E] dark:text-stone-400">Fast Payout</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('invest-logs')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#C2410C]/50 dark:hover:border-orange-400/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#C2410C] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#111827] dark:text-stone-100">My Plans</span>
            <span className="text-[11px] text-[#57534E] dark:text-stone-400">Active Tiers</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCalculator();
            }}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#F97316]/50 dark:hover:border-orange-400/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F97316] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Calculator className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#111827] dark:text-stone-100">Calculator</span>
            <span className="text-[11px] text-[#57534E] dark:text-stone-400">Simulate ROI</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTransfer();
            }}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#D97706]/50 dark:hover:border-amber-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#D97706] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#111827] dark:text-stone-100">Transfer</span>
            <span className="text-[11px] text-[#57534E] dark:text-stone-400">Claim Bounty</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('referrals')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#7C3AED]/50 dark:hover:border-violet-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#111827] dark:text-stone-100">Affiliates</span>
            <span className="text-[11px] text-[#57534E] dark:text-stone-400">15% Bonus</span>
          </button>
        </div>

        <div className="mt-4 p-3.5 rounded-2xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between text-xs">
          <div>
            <span className="text-[11px] font-medium text-[#57534E] dark:text-stone-400 block">Current Wallet Capital</span>
            <span className="font-mono tabular-nums font-bold text-sm text-[#111827] dark:text-stone-100">
              Rs{' '}
              {currentUser?.balance?.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }) || '0.00'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleNavigate('invest-logs')}
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-xs font-bold text-white transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer shadow-[0_6px_18px_rgba(234,88,12,0.3)]"
          >
            <History className="w-3.5 h-3.5" />
            <span>My Logs</span>
          </button>
        </div>
      </div>
    </div>
  );
}
