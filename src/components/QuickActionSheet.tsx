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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/45 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-gradient-to-b from-white to-[#EAF6FF] border-t sm:border border-white p-5 shadow-[0_20px_50px_rgba(2,132,199,0.22)] text-[#0F172A] max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-[#BAE6FD] rounded-full mx-auto -mt-1 mb-4 sm:hidden" />

        <div className="flex items-center justify-between pb-3 border-b border-[#BAE6FD]">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
              Quick Portals &amp; Utilities
            </h3>
            <p className="text-[11px] text-[#475569]">Instant 1-tap shortcuts</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-[#475569] hover:text-[#0F172A] hover:bg-white/80 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => handleNavigate('plans')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/90 border border-white hover:border-[#22C55E]/50 shadow-xs transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A]">Deposit</span>
            <span className="text-[10px] text-[#475569]">Add Funds</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('withdraw')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/90 border border-white hover:border-[#F59E0B]/50 shadow-xs transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Coins className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A]">Withdraw</span>
            <span className="text-[10px] text-[#475569]">Fast Payout</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('invest-logs')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/90 border border-white hover:border-[#3B82F6]/50 shadow-xs transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A]">My Plans</span>
            <span className="text-[10px] text-[#475569]">Active Tiers</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCalculator();
            }}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/90 border border-white hover:border-[#06B6D4]/50 shadow-xs transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#06B6D4] to-[#0E7490] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Calculator className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A]">Calculator</span>
            <span className="text-[10px] text-[#475569]">Simulate ROI</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTransfer();
            }}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/90 border border-white hover:border-[#F43F5E]/50 shadow-xs transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#F43F5E] to-[#BE123C] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A]">Transfer</span>
            <span className="text-[10px] text-[#475569]">Claim Bounty</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('referrals')}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/90 border border-white hover:border-[#8B5CF6]/50 shadow-xs transition-transform active:scale-95 text-center cursor-pointer min-h-[88px]"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white flex items-center justify-center mb-1.5 shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#0F172A]">Affiliates</span>
            <span className="text-[10px] text-[#475569]">15% Bonus</span>
          </button>
        </div>

        <div className="mt-4 p-3.5 rounded-2xl bg-white/90 border border-white flex items-center justify-between text-xs shadow-xs">
          <div>
            <span className="text-[10px] text-[#475569] block">Current Wallet Capital</span>
            <span className="font-mono tabular-nums font-bold text-sm text-[#0F172A]">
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
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-xs font-semibold text-white transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>My Logs</span>
          </button>
        </div>
      </div>
    </div>
  );
}
