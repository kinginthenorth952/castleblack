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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[#EFE2D1] p-6 shadow-[0_20px_50px_rgba(234,88,12,0.20)] text-[#111827] relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#C2410C] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-[#EFE2D1]">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white flex items-center justify-center shadow-sm shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827]">
              Distribute Daily Profit
            </h2>
            <p className="text-[13px] text-[#374151]">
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
              <h3 className="font-jakarta text-xl font-bold text-[#111827]">
                Yield Disbursed Successfully
              </h3>
              <p className="text-[13px] text-[#374151] mt-1">
                Investor wallets have been credited and verified in the central ledger.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 bg-[#FFF9F2] p-3.5 rounded-xl border border-[#EFE2D1]">
              <div>
                <span className="text-xs text-[#57534E] font-bold block">Total Amount</span>
                <span className="text-sm font-bold text-[#15803D] font-mono tabular-nums">
                  Rs {distributionResult.totalDistributed.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#57534E] font-bold block">Investors Credited</span>
                <span className="text-sm font-bold text-[#111827] font-mono tabular-nums">
                  {distributionResult.usersCredited}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#57534E] font-bold block">Plans Processed</span>
                <span className="text-sm font-bold text-[#C2410C] font-mono tabular-nums">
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
              className="w-full min-h-[44px] py-3 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-bold text-[13px] transition cursor-pointer shadow-[0_8px_22px_rgba(234,88,12,0.28)]"
            >
              Done &amp; Return to Dashboard
            </button>
          </div>
        ) : (
          <div className="py-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1]">
                <div className="flex items-center gap-1.5 text-[13px] text-[#374151] font-semibold mb-1">
                  <TrendingUp className="w-4 h-4 text-[#15803D]" />
                  <span>Calculated Daily Pool</span>
                </div>
                <div className="text-lg font-bold text-[#15803D] font-mono tabular-nums">
                  Rs {estimatedPayout.toLocaleString()}
                </div>
                <span className="text-xs text-[#57534E]">Across active tiers</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1]">
                <div className="flex items-center gap-1.5 text-[13px] text-[#374151] font-semibold mb-1">
                  <Users className="w-4 h-4 text-[#EA580C]" />
                  <span>Beneficiary Investors</span>
                </div>
                <div className="text-lg font-bold text-[#111827] font-mono tabular-nums">
                  {totalEligibleUsers}
                </div>
                <span className="text-xs text-[#57534E]">Accounts queued</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] flex items-center justify-between text-[13px]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#EA580C]" />
                <span className="text-[#374151] font-semibold">Distribution Cycle</span>
              </div>
              <span className="font-mono font-bold text-[#111827]">
                {new Date().toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}{' '}
                (24H Routine)
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFF3E6] border border-[#F7D9B9] flex items-start gap-2.5 text-xs text-[#9A3412]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EA580C]" />
              <p className="leading-relaxed text-xs">
                Confirming below immediately credits every active user plan&apos;s daily return to their main wallet balance and creates an audit ledger entry.
              </p>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] py-3 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] hover:bg-[#FFF3E6] text-[13px] font-bold text-[#374151] hover:text-[#111827] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecute}
                disabled={isProcessing || activePlans.length === 0}
                className="flex-[2] min-h-[44px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] disabled:opacity-50 text-white font-bold text-[13px] flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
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
