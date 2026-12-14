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
    'from-[#FB923C] to-[#EA580C]',
    'from-[#EA580C] to-[#C2410C]',
    'from-[#F59E0B] to-[#D97706]',
    'from-[#C2410C] to-[#9A3412]',
    'from-[#F97316] to-[#EA580C]',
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
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#111827] dark:text-[#FAF7F2] flex flex-col items-center transition-colors duration-300">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="Investment Plans"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-4xl px-3 sm:px-4 space-y-4 sm:space-y-6 mt-4 sm:mt-6">
        {/* Top Banner */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 sm:p-6 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-none transition-colors duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#C2410C] dark:text-[#FB923C] tracking-[0.12em] uppercase">
                Portfolio Tiers
              </span>
              <h1 className="font-jakarta text-xl sm:text-2xl font-bold text-[#111827] dark:text-[#FAF7F2] tracking-tight mt-0.5">
                Investment Plans
              </h1>
              <p className="text-xs sm:text-sm text-[#374151] dark:text-[#D6CFC7] mt-1 max-w-xl leading-relaxed">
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
              className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.07)] dark:shadow-none hover:border-[#EA580C]/50 dark:hover:border-[#FB923C]/50 hover:shadow-[0_12px_32px_rgba(234,88,12,0.16)] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-b ${
                      iconGradients[index % iconGradients.length]
                    } text-white flex items-center justify-center shadow-[0_4px_12px_rgba(234,88,12,0.28)] shrink-0`}
                  >
                    {renderIcon(plan.iconType)}
                  </div>
                  <div>
                    <h3 className="font-jakarta text-sm sm:text-base font-bold text-[#111827] dark:text-[#FAF7F2] tracking-tight">
                      {plan.name}
                    </h3>
                    <span className="text-xs text-[#C2410C] dark:text-[#FB923C] font-semibold">
                      Automated 24h ROI
                    </span>
                  </div>
                </div>

                <div className="mt-4 mb-4">
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] tracking-tight">
                    Rs {plan.price.toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                    <span className="text-[11px] text-[#57534E] dark:text-stone-400 block font-medium">
                      Daily Earning
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
                      Rs {plan.dailyEarning.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                    <span className="text-[11px] text-[#57534E] dark:text-stone-400 block font-medium">
                      Total Earning
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#C2410C] dark:text-[#FB923C]">
                      Rs {plan.totalEarning.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                    <span className="text-[11px] text-[#57534E] dark:text-stone-400 block font-medium">
                      Duration
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#111827] dark:text-stone-100">
                      {plan.durationDays} Days
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
                    <span className="text-[11px] text-[#57534E] dark:text-stone-400 block font-medium">
                      Plan Price
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#EA580C] dark:text-[#FB923C]">
                      Rs {plan.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleOpenGatewayModal(plan)}
                className="w-full min-h-[46px] mt-5 py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-110 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-[0_6px_20px_rgba(234,88,12,0.3)]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/50 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 sm:p-6 shadow-[0_20px_54px_rgba(234,88,12,0.22)] dark:shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F6ECDF] dark:border-[#2D2019]">
              <div>
                <span className="text-[11px] font-bold text-[#C2410C] dark:text-[#FB923C] uppercase tracking-widest">
                  Payment Methods
                </span>
                <h3 className="font-jakarta text-base font-bold text-[#111827] dark:text-[#FAF7F2]">
                  Select Investment Gateway
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="w-9 h-9 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-[#57534E] dark:text-stone-300 hover:text-[#111827] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs font-medium text-[#374151] dark:text-[#D6CFC7] flex items-center justify-between">
              <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">{selectedPlan.name}</span>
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
                    : 'bg-white dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#D4B48C] dark:hover:border-orange-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  {settings?.easypaisaLogoUrl || settings?.depositMethodLogoUrl ? (
                    <img
                      src={settings.easypaisaLogoUrl || settings.depositMethodLogoUrl}
                      alt="Easypaisa"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-contain bg-white border border-[#EFE2D1] dark:border-[#2D2019] p-0.5 shrink-0"
                    />
                  ) : (
                    <EasypaisaLogo className="w-9 h-9" />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2] tracking-wide">EASYPAISA</h4>
                    <p className="text-xs text-[#57534E] dark:text-stone-400 tabular-nums">Rs 380 - Rs 196,780</p>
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
                    ? 'bg-[#FFF7ED] dark:bg-orange-950/50 border-[#EA580C] dark:border-[#FB923C]'
                    : 'bg-white dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#D4B48C] dark:hover:border-orange-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  {settings?.jazzcashLogoUrl || settings?.depositMethodLogoUrl ? (
                    <img
                      src={settings.jazzcashLogoUrl || settings.depositMethodLogoUrl}
                      alt="JazzCash"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-contain bg-white border border-[#EFE2D1] dark:border-[#2D2019] p-0.5 shrink-0"
                    />
                  ) : (
                    <JazzcashLogo className="w-9 h-9" />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2] tracking-wide">JAZZCASH</h4>
                    <p className="text-xs text-[#57534E] dark:text-stone-400 tabular-nums">Rs 380 - Rs 196,780</p>
                  </div>
                </div>
                {selectedGateway === 'JAZZCASH' && (
                  <div className="w-5 h-5 rounded-full bg-[#EA580C] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </div>

              <div
                onClick={() => setSelectedGateway('BALANCE')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between ${
                  selectedGateway === 'BALANCE'
                    ? 'bg-[#FFF3E6] dark:bg-orange-950/60 border-[#C2410C] dark:border-[#FB923C]'
                    : 'bg-white dark:bg-[#19120F] border-[#EFE2D1] dark:border-[#2D2019] hover:border-[#D4B48C] dark:hover:border-orange-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#EA580C] to-[#9A3412] text-white flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2]">Account Balance</h4>
                    <p className="text-xs text-[#57534E] dark:text-stone-400 tabular-nums">
                      Available: Rs {currentUser?.balance?.toLocaleString() || '0.00'}
                    </p>
                  </div>
                </div>
                {selectedGateway === 'BALANCE' && (
                  <div className="w-5 h-5 rounded-full bg-[#C2410C] dark:bg-[#EA580C] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleProceedDeposit}
                className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-110 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-[0_6px_20px_rgba(234,88,12,0.3)]"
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
