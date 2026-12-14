import { useState } from 'react';
import {
  BarChart3,
  Check,
  Crown,
  Diamond,
  Leaf,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { EasypaisaLogo, JazzcashLogo } from '../components/PrimeInvestLogo';
import { InvestmentPlan } from '../types';

export function InvestmentPlansView() {
  const {
    plans,
    currentUser,
    settings,
    setSelectedPlanForDeposit,
    setCurrentView,
    buyPlanWithBalance,
    showToast,
  } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [selectedGateway, setSelectedGateway] = useState<'EASYPAISA' | 'JAZZCASH' | 'BALANCE'>('EASYPAISA');

  const renderIcon = (type: string) => {
    switch (type) {
      case 'leaf':
        return <Leaf className="w-5 h-5" />;
      case 'chart':
        return <BarChart3 className="w-5 h-5" />;
      case 'diamond':
        return <Diamond className="w-5 h-5" />;
      case 'crown':
        return <Crown className="w-5 h-5" />;
      case 'rocket':
        return <Rocket className="w-5 h-5" />;
      case 'star':
        return <Star className="w-5 h-5" />;
      case 'shield':
        return <ShieldCheck className="w-5 h-5" />;
      case 'zap':
        return <Zap className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  const iconGradients = [
    'from-[#16A34A] to-[#15803D]',
    'from-[#0D5A5B] to-[#063839]',
    'from-[#FB923C] to-[#D97706]',
    'from-[#0F766E] to-[#115E59]',
    'from-[#EA580C] to-[#C2410C]',
    'from-[#D97706] to-[#B45309]',
  ];

  const handleOpenGatewayModal = (plan: InvestmentPlan) => {
    setSelectedPlan(plan);
    setSelectedPlanForDeposit(plan);
  };

  const handleProceedDeposit = () => {
    if (!selectedPlan) return;

    if (selectedGateway === 'BALANCE') {
      if ((currentUser?.balance || 0) < selectedPlan.price) {
        showToast('Insufficient account balance. Please choose Easypaisa or Jazzcash.', 'error');
        return;
      }
      buyPlanWithBalance(selectedPlan.id);
      setSelectedPlan(null);
      setCurrentView('invest-logs');
      return;
    }

    setSelectedPlanForDeposit(selectedPlan);
    setSelectedPlan(null);
    setCurrentView('deposit-manual');
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] dark:text-slate-100 flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="Investment Plans"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-4xl px-3 sm:px-4 space-y-4 sm:space-y-6 mt-4 sm:mt-6">
        {/* Top Banner */}
        <div className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-5 sm:p-6 shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#0A4D4E] dark:text-teal-400 tracking-[0.12em] uppercase">
                Portfolio Tiers
              </span>
              <h1 className="font-jakarta text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-slate-100 tracking-tight mt-0.5">
                Investment Plans
              </h1>
              <p className="text-xs sm:text-sm text-[#334155] dark:text-slate-300 mt-1 max-w-xl leading-relaxed">
                Select a portfolio tier, review daily yields, and activate with your preferred payment method.
              </p>
            </div>
            <div className="self-start sm:self-center px-3.5 py-1.5 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#BDE7D1] dark:border-emerald-800/50 text-xs font-bold text-[#15803D] dark:text-emerald-400 tabular-nums">
              {plans.length} Plans Available
            </div>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none hover:border-[#0A4D4E]/40 dark:hover:border-teal-500/40 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-b ${
                      iconGradients[index % iconGradients.length]
                    } text-white flex items-center justify-center shadow-xs shrink-0`}
                  >
                    {renderIcon(plan.iconType)}
                  </div>
                  <div>
                    <h3 className="font-jakarta text-sm sm:text-base font-bold text-[#0F172A] dark:text-slate-100 tracking-tight">
                      {plan.name}
                    </h3>
                    <span className="text-xs text-[#0A4D4E] dark:text-teal-400 font-semibold">
                      Automated 24h ROI
                    </span>
                  </div>
                </div>

                <div className="mt-4 mb-4">
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-slate-100 tracking-tight">
                    Rs {plan.price.toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                    <span className="text-[11px] text-[#475569] dark:text-slate-400 block font-medium">
                      Daily Earning
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
                      Rs {plan.dailyEarning.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                    <span className="text-[11px] text-[#475569] dark:text-slate-400 block font-medium">
                      Total Earning
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#0A4D4E] dark:text-teal-300">
                      Rs {plan.totalEarning.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                    <span className="text-[11px] text-[#475569] dark:text-slate-400 block font-medium">
                      Duration
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#0F172A] dark:text-slate-100">
                      {plan.durationDays} Days
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                    <span className="text-[11px] text-[#475569] dark:text-slate-400 block font-medium">
                      Plan Price
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#D97706] dark:text-amber-400">
                      Rs {plan.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleOpenGatewayModal(plan)}
                className="w-full min-h-[46px] mt-5 py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-105 transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_14px_rgba(234,88,12,0.24)]"
              >
                <ShoppingBag className="w-4 h-4 text-white" />
                <span>Buy Now</span>
              </button>
            </div>
          ))}
        </div>
      </main>

      {/* Gateway Selection Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 dark:bg-black/65 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-5 sm:p-6 shadow-[0_20px_50px_rgba(10,77,78,0.2)] dark:shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE8DC] dark:border-[#1E3539]">
              <div>
                <span className="text-[11px] font-bold text-[#0A4D4E] dark:text-teal-400 uppercase tracking-widest">
                  Payment Methods
                </span>
                <h3 className="font-jakarta text-base font-bold text-[#0F172A] dark:text-slate-100">
                  Select Investment Gateway
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="w-9 h-9 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] text-[#475569] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] text-xs font-medium text-[#334155] dark:text-slate-300 flex items-center justify-between">
              <span className="font-bold text-[#0F172A] dark:text-slate-100">{selectedPlan.name}</span>
              <span className="text-[#15803D] dark:text-emerald-400 font-mono tabular-nums font-bold">
                Rs {selectedPlan.price.toLocaleString()}
              </span>
            </div>

            <div className="space-y-2.5">
              <div
                onClick={() => setSelectedGateway('EASYPAISA')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between ${
                  selectedGateway === 'EASYPAISA'
                    ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 border-[#15803D] dark:border-emerald-500'
                    : 'bg-white dark:bg-[#13262A] border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#B8AE9C] dark:hover:border-teal-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  {settings?.easypaisaLogoUrl || settings?.depositMethodLogoUrl ? (
                    <img
                      src={settings.easypaisaLogoUrl || settings.depositMethodLogoUrl}
                      alt="Easypaisa"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-contain bg-white border border-[#E6E0D4] dark:border-[#1E3539] p-0.5 shrink-0"
                    />
                  ) : (
                    <EasypaisaLogo className="w-9 h-9" />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A] dark:text-slate-100 tracking-wide">EASYPAISA</h4>
                    <p className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">Rs 380 - Rs 196,780</p>
                  </div>
                </div>
                {selectedGateway === 'EASYPAISA' && (
                  <div className="w-5 h-5 rounded-full bg-[#15803D] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </div>

              <div
                onClick={() => setSelectedGateway('JAZZCASH')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between ${
                  selectedGateway === 'JAZZCASH'
                    ? 'bg-[#FEF7E6] dark:bg-amber-950/50 border-[#D97706] dark:border-amber-500'
                    : 'bg-white dark:bg-[#13262A] border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#B8AE9C] dark:hover:border-teal-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  {settings?.jazzcashLogoUrl || settings?.depositMethodLogoUrl ? (
                    <img
                      src={settings.jazzcashLogoUrl || settings.depositMethodLogoUrl}
                      alt="JazzCash"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-contain bg-white border border-[#E6E0D4] dark:border-[#1E3539] p-0.5 shrink-0"
                    />
                  ) : (
                    <JazzcashLogo className="w-9 h-9" />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A] dark:text-slate-100 tracking-wide">JAZZCASH</h4>
                    <p className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">Rs 380 - Rs 196,780</p>
                  </div>
                </div>
                {selectedGateway === 'JAZZCASH' && (
                  <div className="w-5 h-5 rounded-full bg-[#D97706] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </div>

              <div
                onClick={() => setSelectedGateway('BALANCE')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between ${
                  selectedGateway === 'BALANCE'
                    ? 'bg-[#EAF4F3] dark:bg-teal-950/60 border-[#0A4D4E] dark:border-teal-400'
                    : 'bg-white dark:bg-[#13262A] border-[#E6E0D4] dark:border-[#1E3539] hover:border-[#B8AE9C] dark:hover:border-teal-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Account Balance</h4>
                    <p className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">
                      Available: Rs {currentUser?.balance?.toLocaleString() || '0.00'}
                    </p>
                  </div>
                </div>
                {selectedGateway === 'BALANCE' && (
                  <div className="w-5 h-5 rounded-full bg-[#0A4D4E] dark:bg-teal-600 text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleProceedDeposit}
                className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] hover:brightness-105 text-white font-bold text-xs transition-transform active:scale-95 cursor-pointer shadow-sm"
              >
                {selectedGateway === 'BALANCE' ? 'Activate with Balance' : 'Proceed to Deposit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
