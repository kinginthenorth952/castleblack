import { useState } from 'react';
import { Calculator, ChevronRight, Wallet, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ProfitCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAmount?: number;
}

const PRESET_AMOUNTS = [1000, 3000, 5000, 10000, 25000, 50000];

export function ProfitCalculatorModal({
  isOpen,
  onClose,
  initialAmount = 5000,
}: ProfitCalculatorModalProps) {
  const { plans, setCurrentView, setSelectedPlanForDeposit } = useApp();
  const [amount, setAmount] = useState<number>(initialAmount);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id || '');

  if (!isOpen) return null;

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  const dailyRatePercent = activePlan
    ? (activePlan.dailyEarning / activePlan.price) * 100
    : 5.5;

  const durationDays = activePlan ? activePlan.durationDays : 45;
  const dailyEarning = (amount * dailyRatePercent) / 100;
  const weeklyEarning = dailyEarning * 7;
  const totalEarning = dailyEarning * durationDays;
  const netProfit = totalEarning - amount;
  const roiPercentage = ((totalEarning - amount) / amount) * 100;

  const handleSelectPlanToInvest = () => {
    if (activePlan) {
      setSelectedPlanForDeposit(activePlan);
      setCurrentView('deposit-manual');
    } else {
      setCurrentView('plans');
    }
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/40 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white border border-[rgba(28,27,25,0.08)] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.12)] text-[#18181B] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(28,27,25,0.08)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px] bg-[#EFECE6] text-[#9A7B4F] flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#18181B]">
                ROI Profit Estimator · <span className="text-[#9A7B4F] font-medium">Live Rates</span>
              </h3>
              <p className="text-[11px] text-[#52525B]">
                Simulate daily, weekly &amp; total compound returns
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[8px] text-[#52525B] hover:text-[#18181B] hover:bg-[#EFECE6] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 mt-4">
          <div>
            <label className="text-[10px] font-semibold text-[#52525B] uppercase tracking-wider block mb-1.5">
              Investment Capital (PKR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-xs text-[#9A7B4F] font-mono">
                Rs
              </span>
              <input
                type="number"
                min="500"
                step="500"
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-[8px] bg-[#F9F8F6] border border-[rgba(28,27,25,0.12)] focus:border-[#0F4C81] px-10 py-2.5 text-sm font-bold font-mono tabular-nums text-[#18181B] focus:outline-none transition"
              />
            </div>

            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 no-scrollbar">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount(amt)}
                  className={`px-2.5 py-1 rounded-[8px] text-xs font-mono tabular-nums font-semibold transition-all duration-200 shrink-0 cursor-pointer ${
                    amount === amt
                      ? 'bg-[#0F4C81] text-white'
                      : 'bg-[#F9F8F6] border border-[rgba(28,27,25,0.08)] text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  Rs {amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-[#52525B] uppercase tracking-wider block mb-1.5">
              Choose Package Contract Tier
            </label>
            <div className="grid grid-cols-2 gap-2">
              {plans.slice(0, 6).map((plan) => {
                const isSelected = plan.id === selectedPlanId;
                const rate = ((plan.dailyEarning / plan.price) * 100).toFixed(1);
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlanId(plan.id);
                      setAmount(plan.price);
                    }}
                    className={`p-2.5 rounded-[8px] text-left border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#EFF4F8] border-[#0F4C81]'
                        : 'bg-white border-[rgba(28,27,25,0.08)] hover:border-[rgba(28,27,25,0.2)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-[#18181B] truncate">{plan.name}</span>
                      <span className="text-[10px] font-bold font-mono tabular-nums text-[#15803D]">
                        {rate}%/d
                      </span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[#52525B] flex items-center justify-between">
                      <span>Rs {plan.price.toLocaleString()}</span>
                      <span>{plan.durationDays} Days</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#EFECE6] border border-[rgba(28,27,25,0.08)] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#52525B]">Daily Estimated ROI</span>
              <span className="font-mono tabular-nums font-bold text-[#15803D] text-sm">
                +Rs {Math.round(dailyEarning).toLocaleString()} / day
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#52525B]">Weekly Yield (7 Days)</span>
              <span className="font-mono tabular-nums font-bold text-[#18181B]">
                Rs {Math.round(weeklyEarning).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#52525B]">Contract Duration</span>
              <span className="font-mono tabular-nums font-bold text-[#9A7B4F]">
                {durationDays} Days Active
              </span>
            </div>

            <div className="pt-2.5 border-t border-[rgba(28,27,25,0.1)] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#52525B] block">
                  Total Maturity Payout
                </span>
                <span className="text-lg font-mono tabular-nums font-bold text-[#0F4C81]">
                  Rs {Math.round(totalEarning).toLocaleString()}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase font-semibold text-[#15803D] block">
                  Net Pure Profit
                </span>
                <span className="text-sm font-mono tabular-nums font-bold text-[#15803D]">
                  +Rs {Math.round(netProfit).toLocaleString()} ({roiPercentage.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSelectPlanToInvest}
            className="w-full py-3 px-4 rounded-[8px] bg-[#0F4C81] hover:bg-[#0A355C] text-white font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Wallet className="w-4 h-4" />
            <span>Proceed to Invest Rs {amount.toLocaleString()}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
