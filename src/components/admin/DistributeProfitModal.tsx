import React, { useState } from 'react';
import {
  DollarSign,
  X,
  CheckCircle2,
  Users,
  TrendingUp,
  AlertCircle,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface DistributeProfitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DistributeProfitModal: React.FC<DistributeProfitModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { userPlans, adminDistributeProfit, showToast } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);
  const [distributionResult, setDistributionResult] = useState<{
    totalDistributed: number;
    usersCredited: number;
    plansCredited: number;
  } | null>(null);

  if (!isOpen) return null;

  const activePlans = userPlans.filter((p) => p.status === 'active');
  const estimatedPayout = activePlans.reduce((sum, p) => sum + p.dailyEarning, 0);
  const totalEligibleUsers = new Set(activePlans.map((p) => p.userId)).size;

  const handleExecute = () => {
    setIsProcessing(true);
    setTimeout(() => {
      try {
        const res = adminDistributeProfit();
        setDistributionResult(res);
      } catch (err) {
        showToast('Distribution failed. Check database connection.', 'error');
      } finally {
        setIsProcessing(false);
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-gradient-to-b from-white to-[#EAF6FF] border border-white p-6 shadow-[0_20px_50px_rgba(2,132,199,0.25)] text-[#0F172A] relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-[#BAE6FD]">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white flex items-center justify-center shadow-sm shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">
              Distribute Daily Profit
            </h2>
            <p className="text-xs text-[#475569]">
              Trigger daily investment return credits for all active plans · Automated ROI
            </p>
          </div>
        </div>

        {distributionResult ? (
          <div className="py-6 space-y-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="font-jakarta text-xl font-bold text-[#0F172A]">
                Yield Disbursed Successfully
              </h3>
              <p className="text-xs text-[#475569] mt-1">
                Investor wallets have been credited and verified in the central ledger.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 bg-white/90 p-3.5 rounded-xl border border-[#BAE6FD]">
              <div>
                <span className="text-[10px] text-[#64748B] font-bold block">Total Amount</span>
                <span className="text-sm font-bold text-[#15803D] font-mono tabular-nums">
                  Rs {distributionResult.totalDistributed.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#64748B] font-bold block">Investors Credited</span>
                <span className="text-sm font-bold text-[#0F172A] font-mono tabular-nums">
                  {distributionResult.usersCredited}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#64748B] font-bold block">Plans Processed</span>
                <span className="text-sm font-bold text-[#D97706] font-mono tabular-nums">
                  {distributionResult.plansCredited}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setDistributionResult(null);
                onClose();
              }}
              className="w-full min-h-[44px] py-3 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-bold text-xs transition cursor-pointer shadow-sm"
            >
              Done &amp; Return to Dashboard
            </button>
          </div>
        ) : (
          <div className="py-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                <div className="flex items-center gap-1.5 text-xs text-[#475569] mb-1">
                  <TrendingUp className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Calculated Daily Pool</span>
                </div>
                <div className="text-lg font-bold text-[#15803D] font-mono tabular-nums">
                  Rs {estimatedPayout.toLocaleString()}
                </div>
                <span className="text-[10px] text-[#64748B]">Across active tiers</span>
              </div>

              <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                <div className="flex items-center gap-1.5 text-xs text-[#475569] mb-1">
                  <Users className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Beneficiary Investors</span>
                </div>
                <div className="text-lg font-bold text-[#0F172A] font-mono tabular-nums">
                  {totalEligibleUsers}
                </div>
                <span className="text-[10px] text-[#64748B]">Accounts queued</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0284C7]" />
                <span className="text-[#475569] font-medium">Distribution Cycle</span>
              </div>
              <span className="font-mono font-bold text-[#0F172A]">
                {new Date().toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}{' '}
                (24H Routine)
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FEF7E6] border border-[#FDE68A] flex items-start gap-2.5 text-xs text-[#92400E]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
              <p className="leading-relaxed text-[11px]">
                Confirming below immediately credits every active user plan&apos;s daily return to their main wallet balance and creates an audit ledger entry.
              </p>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] py-3 rounded-xl bg-white border border-[#BAE6FD] hover:bg-[#F0F9FF] text-xs font-bold text-[#475569] hover:text-[#0F172A] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecute}
                disabled={isProcessing || activePlans.length === 0}
                className="flex-[2] min-h-[44px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Disbursing Yields...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Distribute Daily Profit Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
