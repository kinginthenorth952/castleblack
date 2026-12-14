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
  const roiPercentage = amount > 0 ? ((totalEarning - amount) / amount) * 100 : 0;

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/50 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-6 shadow-[0_20px_54px_rgba(234,88,12,0.22)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.68)] text-[#111827] dark:text-stone-100 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#F6ECDF] dark:border-[#2D2019]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF3E6] dark:bg-orange-950/60 border border-[#FDBA74]/50 dark:border-orange-800/50 text-[#C2410C] dark:text-[#FB923C] flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-jakarta text-sm font-bold text-[#111827] dark:text-stone-100">
                ROI Profit Estimator · <span className="text-[#EA580C] dark:text-[#FB923C] font-semibold">Live Rates</span>
              </h3>
              <p className="text-xs text-[#57534E] dark:text-stone-400">
                Simulate daily, weekly &amp; total compound returns
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#57534E] dark:text-stone-400 hover:text-[#111827] dark:hover:text-white hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 mt-4">
          <div>
            <label className="text-xs font-bold text-[#374151] dark:text-stone-300 block mb-1.5">
              Investment Capital (PKR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-xs text-[#C2410C] dark:text-[#FB923C] font-mono">
                Rs
              </span>
              <input
                type="number"
                min="500"
                step="500"
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#422B1E] focus:border-[#EA580C] dark:focus:border-[#FB923C] px-10 py-2.5 text-sm font-bold font-mono tabular-nums text-[#111827] dark:text-stone-100 focus:outline-none transition"
              />
            </div>

            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 no-scrollbar">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount(amt)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums font-semibold transition-all duration-200 shrink-0 cursor-pointer ${
                    amount === amt
                      ? 'bg-[#C2410C] text-white shadow-[0_4px_12px_rgba(234,88,12,0.25)]'
                      : 'bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-[#374151] dark:text-stone-300 hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  Rs {amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#374151] dark:text-stone-300 block mb-1.5">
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
                    className={`p-3 rounded-xl text-left border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF3E6] dark:bg-orange-950/60 border-[#EA580C] dark:border-[#FB923C]'
                        : 'bg-white dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#D4B48C] dark:hover:border-orange-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-[#111827] dark:text-stone-100 truncate">{plan.name}</span>
                      <span className="text-[11px] font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
                        {rate}%/d
                      </span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[#57534E] dark:text-stone-400 flex items-center justify-between">
                      <span>Rs {plan.price.toLocaleString()}</span>
                      <span>{plan.durationDays} Days</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#57534E] dark:text-stone-400 font-medium">Daily Estimated ROI</span>
              <span className="font-mono tabular-nums font-bold text-[#15803D] dark:text-emerald-400 text-sm">
                +Rs {Math.round(dailyEarning).toLocaleString()} / day
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#57534E] dark:text-stone-400 font-medium">Weekly Yield (7 Days)</span>
              <span className="font-mono tabular-nums font-bold text-[#111827] dark:text-stone-100">
                Rs {Math.round(weeklyEarning).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#57534E] dark:text-stone-400 font-medium">Contract Duration</span>
              <span className="font-mono tabular-nums font-bold text-[#EA580C] dark:text-[#FB923C]">
                {durationDays} Days Active
              </span>
            </div>

            <div className="pt-2.5 border-t border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-[#57534E] dark:text-stone-400 block">
                  Total Maturity Payout
                </span>
                <span className="text-lg font-mono tabular-nums font-bold text-[#C2410C] dark:text-[#FB923C]">
                  Rs {Math.round(totalEarning).toLocaleString()}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[11px] font-semibold text-[#15803D] dark:text-emerald-400 block">
                  Net Pure Profit
                </span>
                <span className="text-sm font-mono tabular-nums font-bold text-[#15803D] dark:text-emerald-400">
                  +Rs {Math.round(netProfit).toLocaleString()} ({roiPercentage.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSelectPlanToInvest}
            className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-110 text-white font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_24px_rgba(234,88,12,0.32)]"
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
