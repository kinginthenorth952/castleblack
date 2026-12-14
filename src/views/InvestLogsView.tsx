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
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] dark:text-slate-100 flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="My Investment Plans"
        showBack
        rightAction="add"
      />

      <main className="w-full max-w-2xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* Top Overview Card */}
        <div className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none">
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] flex items-center justify-center text-white shadow-xs shrink-0">
              <LineChart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-jakarta text-base font-bold text-[#0F172A] dark:text-slate-100">My Investment Plans</h2>
              <p className="text-xs text-[#334155] dark:text-slate-300">
                Track earnings, durations, and automated daily payouts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-[#EFE8DC] dark:border-[#1E3539] text-center">
            <div className="p-3 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
              <span className="text-[11px] text-[#475569] dark:text-slate-400 uppercase font-bold block">
                Active Plans
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#0A4D4E] dark:text-teal-300">
                {activePlansCount}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
              <span className="text-[11px] text-[#475569] dark:text-slate-400 uppercase font-bold block">
                Total Invested
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#0F172A] dark:text-slate-100">
                Rs {totalInvested.toLocaleString()}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
              <span className="text-[11px] text-[#475569] dark:text-slate-400 uppercase font-bold block">
                Total Earned
              </span>
              <span className="text-base font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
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
                ? 'from-[#0D5A5B] to-[#063839]'
                : tab === 'ACTIVE'
                  ? 'from-[#16A34A] to-[#15803D]'
                  : 'from-[#FB923C] to-[#D97706]';

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`min-h-[42px] py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? `bg-gradient-to-b ${tabColor} text-white shadow-xs`
                    : 'bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] text-[#334155] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between px-1">
          <h3 className="font-jakarta text-sm font-bold text-[#0F172A] dark:text-slate-100">Investment Plans</h3>
          <span className="text-xs text-[#0A4D4E] dark:text-teal-400 font-bold tabular-nums">
            {filteredPlans.length} records
          </span>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-8 flex flex-col items-center justify-center text-center shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none space-y-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white flex items-center justify-center mb-1 shadow-xs">
              <Wallet className="w-6 h-6" />
            </div>
            <h4 className="font-jakarta text-sm font-bold text-[#0F172A] dark:text-slate-100">No Plan Found</h4>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              No investment portfolios matching this category.
            </p>

            <button
              type="button"
              onClick={() => setCurrentView('plans')}
              className="min-h-[44px] mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white font-bold text-xs flex items-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-xs"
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
                className="rounded-2xl bg-white dark:bg-[#0E1D20] border border-[#E6E0D4] dark:border-[#1E3539] p-4 shadow-[0_6px_20px_rgba(10,77,78,0.06)] dark:shadow-none flex flex-col space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white flex items-center justify-center font-bold text-sm">
                      {plan.planName.slice(-1)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#0F172A] dark:text-slate-100">{plan.planName}</h4>
                      <span className="text-xs text-[#475569] dark:text-slate-400 tabular-nums">
                        Price: Rs {plan.price.toLocaleString()} · Day {plan.daysPassed}/{plan.durationDays}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase ${
                      plan.status === 'active'
                        ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 border border-[#BDE7D1] dark:border-emerald-800/50 text-[#15803D] dark:text-emerald-400'
                        : 'bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539] text-[#475569] dark:text-slate-400'
                    }`}
                  >
                    {plan.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                    <span className="text-[11px] text-[#475569] dark:text-slate-400 block font-medium">
                      Daily Yield
                    </span>
                    <span className="font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
                      Rs {plan.dailyEarning.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FBF9F4] dark:bg-[#13262A] border border-[#E6E0D4] dark:border-[#1E3539]">
                    <span className="text-[11px] text-[#475569] dark:text-slate-400 block font-medium">
                      Total Earned
                    </span>
                    <span className="font-bold font-mono tabular-nums text-[#0A4D4E] dark:text-teal-300">
                      Rs {plan.earnedSoFar.toLocaleString()} / Rs{' '}
                      {plan.totalEarningTarget.toLocaleString()}
                    </span>
                  </div>
                </div>

                {plan.status === 'active' && (
                  <div className="pt-1">
                    <div className="w-full py-2.5 px-3 rounded-xl bg-[#ECFDF5] dark:bg-emerald-950/45 border border-[#BDE7D1] dark:border-emerald-800/50 text-[#15803D] dark:text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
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
