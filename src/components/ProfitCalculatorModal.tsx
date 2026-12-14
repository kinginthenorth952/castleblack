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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 dark:bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-6 shadow-[0_20px_50px_rgba(10,77,78,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] text-[#0F172A] dark:text-slate-100 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE8DC] dark:border-[#1E3539]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF4F3] dark:bg-teal-950/60 border border-[#C8E1DF] dark:border-teal-800/50 text-[#0A4D4E] dark:text-teal-400 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-jakarta text-sm font-bold text-[#0F172A] dark:text-slate-100">
                ROI Profit Estimator · <span className="text-[#D97706] dark:text-amber-400 font-semibold">Live Rates</span>
              </h3>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                Simulate daily, weekly &amp; total compound returns
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F5F2EA] dark:hover:bg-[#14272B] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 mt-4">
          <div>
            <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block mb-1.5">
              Investment Capital (PKR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-xs text-[#0A4D4E] dark:text-teal-400 font-mono">
                Rs
              </span>
              <input
                type="number"
                min="500"
                step="500"
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl bg-[#FBF9F4] dark:bg-[#091315] border border-[#D5CDBE] dark:border-[#29464C] focus:border-[#0A4D4E] dark:focus:border-teal-400 px-10 py-2.5 text-sm font-bold font-mono tabular-nums text-[#0F172A] dark:text-slate-100 focus:outline-none transition"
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
                      ? 'bg-[#0A4D4E] text-white'
                      : 'bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  Rs {amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#334155] dark:text-slate-300 block mb-1.5">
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
                        ? 'bg-[#EAF4F3] dark:bg-teal-950/60 border-[#0A4D4E] dark:border-teal-500'
                        : 'bg-white dark:bg-[#13262A] border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#B8AE9C] dark:hover:border-teal-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100 truncate">{plan.name}</span>
                      <span className="text-[11px] font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
                        {rate}%/d
                      </span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[#475569] dark:text-slate-400 flex items-center justify-between">
                      <span>Rs {plan.price.toLocaleString()}</span>
                      <span>{plan.durationDays} Days</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#475569] dark:text-slate-400 font-medium">Daily Estimated ROI</span>
              <span className="font-mono tabular-nums font-bold text-[#15803D] dark:text-emerald-400 text-sm">
                +Rs {Math.round(dailyEarning).toLocaleString()} / day
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#475569] dark:text-slate-400 font-medium">Weekly Yield (7 Days)</span>
              <span className="font-mono tabular-nums font-bold text-[#0F172A] dark:text-slate-100">
                Rs {Math.round(weeklyEarning).toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#475569] dark:text-slate-400 font-medium">Contract Duration</span>
              <span className="font-mono tabular-nums font-bold text-[#D97706] dark:text-amber-400">
                {durationDays} Days Active
              </span>
            </div>

            <div className="pt-2.5 border-t border-[#E6E0D4] dark:border-[#1E3539] flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-[#475569] dark:text-slate-400 block">
                  Total Maturity Payout
                </span>
                <span className="text-lg font-mono tabular-nums font-bold text-[#0A4D4E] dark:text-teal-300">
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
            className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] hover:brightness-105 text-white font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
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
