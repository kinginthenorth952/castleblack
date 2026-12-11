import { useState } from 'react';
import {
  CheckCircle2,
  LineChart,
  ShoppingCart,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';

export function InvestLogsView() {
  const { userPlans, currentUser, settings, setCurrentView } = useApp();
  const [activeTab, setActiveTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  const myPlans = userPlans.filter((p) => p.userId === currentUser?.id);

  const filteredPlans = myPlans.filter((p) => {
    if (activeTab === 'ACTIVE') return p.status === 'active';
    if (activeTab === 'COMPLETED') return p.status === 'completed';
    return true;
  });

  const activePlansCount = myPlans.filter((p) => p.status === 'active').length;
  const totalInvested = myPlans.reduce((sum, p) => sum + p.price, 0);
  const totalEarned = myPlans.reduce((sum, p) => sum + p.earnedSoFar, 0);

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'Systems Hub Pay'}
        subtitle="My Investment Plans"
        showBack
        rightAction="add"
      />

      <main className="w-full max-w-2xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Top Overview Card */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center text-white shadow-xs shrink-0">
              <LineChart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">My Investment Plans</h2>
              <p className="text-xs text-[#475569]">
                Track earnings, durations, and automated daily payouts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-[#BAE6FD] text-center">
            <div className="p-3 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[10px] text-[#475569] uppercase font-bold block">
                Active Plans
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#2563EB]">
                {activePlansCount}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[10px] text-[#475569] uppercase font-bold block">
                Total Invested
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#0F172A]">
                Rs {totalInvested.toLocaleString()}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[10px] text-[#475569] uppercase font-bold block">
                Total Earned
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#15803D]">
                Rs {totalEarned.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs Filter */}
        <div className="grid grid-cols-3 gap-2">
          {(['ALL', 'ACTIVE', 'COMPLETED'] as const).map((tab) => {
            const count =
              tab === 'ALL'
                ? myPlans.length
                : tab === 'ACTIVE'
                  ? activePlansCount
                  : myPlans.filter((p) => p.status === 'completed').length;

            const isActive = activeTab === tab;
            const tabColor =
              tab === 'ALL'
                ? 'from-[#38BDF8] to-[#0284C7]'
                : tab === 'ACTIVE'
                  ? 'from-[#22C55E] to-[#15803D]'
                  : 'from-[#8B5CF6] to-[#6D28D9]';

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`min-h-[42px] py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? `bg-gradient-to-b ${tabColor} text-white shadow-xs`
                    : 'bg-white/90 border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-[#0F172A]">Investment Plans</h3>
          <span className="text-xs text-[#0284C7] font-bold tabular-nums">
            {filteredPlans.length} records
          </span>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-8 flex flex-col items-center justify-center text-center shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white flex items-center justify-center mb-1 shadow-xs">
              <Wallet className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-[#0F172A]">No Plan Found</h4>
            <p className="text-xs text-[#475569]">
              No investment portfolios matching this category.
            </p>

            <button
              type="button"
              onClick={() => setCurrentView('plans')}
              className="min-h-[44px] mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs flex items-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Explore Plans</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPlans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-4 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center font-bold text-sm">
                      {plan.planName.slice(-1)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#0F172A]">{plan.planName}</h4>
                      <span className="text-[11px] text-[#475569] tabular-nums">
                        Price: Rs {plan.price.toLocaleString()} · Day {plan.daysPassed}/{plan.durationDays}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                      plan.status === 'active'
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-slate-100 text-[#475569]'
                    }`}
                  >
                    {plan.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                    <span className="text-[10px] text-[#475569] block font-medium">
                      Daily Yield
                    </span>
                    <span className="font-bold font-mono tabular-nums text-[#15803D]">
                      Rs {plan.dailyEarning.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
                    <span className="text-[10px] text-[#475569] block font-medium">
                      Total Earned
                    </span>
                    <span className="font-bold font-mono tabular-nums text-[#0284C7]">
                      Rs {plan.earnedSoFar.toLocaleString()} / Rs{' '}
                      {plan.totalEarningTarget.toLocaleString()}
                    </span>
                  </div>
                </div>

                {plan.status === 'active' && (
                  <div className="pt-1">
                    <div className="w-full py-2.5 px-3 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                      <span>Auto-Credited Every 24h · Rs {plan.dailyEarning.toLocaleString()}/day</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
