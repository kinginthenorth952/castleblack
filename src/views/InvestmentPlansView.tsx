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
    'from-[#22C55E] to-[#15803D]',
    'from-[#38BDF8] to-[#0284C7]',
    'from-[#FB923C] to-[#D97706]',
    'from-[#A855F7] to-[#7E22CE]',
    'from-[#F43F5E] to-[#BE123C]',
    'from-[#14B8A6] to-[#0F766E]',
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
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'Systems Hub Pay'}
        subtitle="Investment Plans"
        showBack
        rightAction="history"
      />

      <main className="w-full max-w-4xl px-3 sm:px-4 space-y-4 sm:space-y-6 mt-4 sm:mt-6">
        {/* Top Banner */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold text-[#0284C7] tracking-[0.12em] uppercase">
                Portfolio Tiers
              </span>
              <h1 className="font-jakarta text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-0.5">
                Investment Plans
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1 max-w-xl leading-relaxed">
                Select a portfolio tier, review daily yields, and activate with your preferred payment method.
              </p>
            </div>
            <div className="self-start sm:self-center px-3 py-1.5 rounded-xl bg-[#DCFCE7] text-xs font-bold text-[#15803D] tabular-nums">
              {plans.length} Plans Available
            </div>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] hover:border-[#38BDF8] transition-all duration-200 flex flex-col justify-between"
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
                    <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
                      {plan.name}
                    </h3>
                    <span className="text-[11px] text-[#0284C7] font-semibold">
                      Automated 24h ROI
                    </span>
                  </div>
                </div>

                <div className="mt-4 mb-4">
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] tracking-tight">
                    Rs {plan.price.toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                    <span className="text-[10px] text-[#475569] block font-medium">
                      Daily Earning
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#15803D]">
                      Rs {plan.dailyEarning.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                    <span className="text-[10px] text-[#475569] block font-medium">
                      Total Earning
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#0284C7]">
                      Rs {plan.totalEarning.toLocaleString()}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                    <span className="text-[10px] text-[#475569] block font-medium">
                      Duration
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#0F172A]">
                      {plan.durationDays} Days
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                    <span className="text-[10px] text-[#475569] block font-medium">
                      Plan Price
                    </span>
                    <span className="text-xs font-bold font-mono tabular-nums text-[#D97706]">
                      Rs {plan.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleOpenGatewayModal(plan)}
                className="w-full min-h-[46px] mt-5 py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] border border-white/40 transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_12px_rgba(21,128,61,0.25)]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-white to-[#EAF6FF] border border-white p-5 sm:p-6 shadow-[0_20px_50px_rgba(2,132,199,0.22)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#BAE6FD]">
              <div>
                <span className="text-[10px] font-bold text-[#0284C7] uppercase tracking-widest">
                  Payment Methods
                </span>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Select Investment Gateway
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="w-9 h-9 rounded-xl bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-medium text-[#475569] flex items-center justify-between">
              <span className="font-bold text-[#0F172A]">{selectedPlan.name}</span>
              <span className="text-[#15803D] font-mono tabular-nums font-bold">
                Rs {selectedPlan.price.toLocaleString()}
              </span>
            </div>

            <div className="space-y-2.5">
              <div
                onClick={() => setSelectedGateway('EASYPAISA')}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between ${
                  selectedGateway === 'EASYPAISA'
                    ? 'bg-[#DCFCE7]/60 border-[#22C55E]'
                    : 'bg-white border-[#BAE6FD] hover:border-[#38BDF8]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {settings?.easypaisaLogoUrl || settings?.depositMethodLogoUrl ? (
                    <img
                      src={settings.easypaisaLogoUrl || settings.depositMethodLogoUrl}
                      alt="Easypaisa"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-contain bg-white border border-[#BAE6FD] p-0.5 shrink-0"
                    />
                  ) : (
                    <EasypaisaLogo className="w-9 h-9" />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A] tracking-wide">EASYPAISA</h4>
                    <p className="text-[11px] text-[#475569] tabular-nums">Rs 380 - Rs 196,780</p>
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
                    ? 'bg-[#FEF3C7]/70 border-[#F59E0B]'
                    : 'bg-white border-[#BAE6FD] hover:border-[#38BDF8]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {settings?.jazzcashLogoUrl || settings?.depositMethodLogoUrl ? (
                    <img
                      src={settings.jazzcashLogoUrl || settings.depositMethodLogoUrl}
                      alt="JazzCash"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-contain bg-white border border-[#BAE6FD] p-0.5 shrink-0"
                    />
                  ) : (
                    <JazzcashLogo className="w-9 h-9" />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A] tracking-wide">JAZZCASH</h4>
                    <p className="text-[11px] text-[#475569] tabular-nums">Rs 380 - Rs 196,780</p>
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
                    ? 'bg-[#E0F2FE] border-[#0284C7]'
                    : 'bg-white border-[#BAE6FD] hover:border-[#38BDF8]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A]">Account Balance</h4>
                    <p className="text-[11px] text-[#475569] tabular-nums">
                      Available: Rs {currentUser?.balance?.toLocaleString() || '0.00'}
                    </p>
                  </div>
                </div>
                {selectedGateway === 'BALANCE' && (
                  <div className="w-5 h-5 rounded-full bg-[#0284C7] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleProceedDeposit}
                className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-bold text-xs transition-transform active:scale-95 cursor-pointer shadow-[0_6px_16px_rgba(29,78,216,0.28)]"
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
