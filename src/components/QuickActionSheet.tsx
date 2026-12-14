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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/45 dark:bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0E1D20] border-t sm:border border-[#E6E0D4] dark:border-[#1E3539] p-5 shadow-[0_20px_50px_rgba(10,77,78,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] text-[#0F172A] dark:text-slate-100 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-[#D5CDBE] dark:bg-[#29464C] rounded-full mx-auto -mt-1 mb-4 sm:hidden" />

        <div className="flex items-center justify-between pb-3 border-b border-[#EFE8DC] dark:border-[#1E3539]">
          <div>
            <h3 className="font-jakarta text-sm font-bold text-[#0F172A] dark:text-slate-100 tracking-tight">
              Quick Portals &amp; Utilities
            </h3>
            <p className="text-xs text-[#475569] dark:text-slate-400">Instant 1-tap shortcuts</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F5F2EA] dark:hover:bg-[#14272B] flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => handleNavigate('plans')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#15803D]/50 dark:hover:border-emerald-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#15803D] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Deposit</span>
            <span className="text-[11px] text-[#475569] dark:text-slate-400">Add Funds</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('withdraw')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#EA580C]/50 dark:hover:border-orange-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EA580C] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Coins className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Withdraw</span>
            <span className="text-[11px] text-[#475569] dark:text-slate-400">Fast Payout</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('invest-logs')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#0A4D4E]/50 dark:hover:border-teal-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0A4D4E] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">My Plans</span>
            <span className="text-[11px] text-[#475569] dark:text-slate-400">Active Tiers</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCalculator();
            }}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#0D9488]/50 dark:hover:border-teal-400/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0D9488] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Calculator className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Calculator</span>
            <span className="text-[11px] text-[#475569] dark:text-slate-400">Simulate ROI</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTransfer();
            }}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#D97706]/50 dark:hover:border-amber-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#D97706] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Transfer</span>
            <span className="text-[11px] text-[#475569] dark:text-slate-400">Claim Bounty</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('referrals')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#7C3AED]/50 dark:hover:border-violet-500/50 transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Affiliates</span>
            <span className="text-[11px] text-[#475569] dark:text-slate-400">15% Bonus</span>
          </button>
        </div>

        <div className="mt-4 p-3.5 rounded-2xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] flex items-center justify-between text-xs">
          <div>
            <span className="text-[11px] font-medium text-[#475569] dark:text-slate-400 block">Current Wallet Capital</span>
            <span className="font-mono tabular-nums font-bold text-sm text-[#0F172A] dark:text-slate-100">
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
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-xs font-bold text-white transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>My Logs</span>
          </button>
        </div>
      </div>
    </div>
  );
}
