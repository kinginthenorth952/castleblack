import React, { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Layers,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import {
  DepositRecord,
  TransactionRecord,
  User,
  UserActivePlan,
  WithdrawRecord,
} from '../../types';
import { AdminTab } from './AdminSidebar';

interface AdminAnalyticsOverviewProps {
  users: User[];
  deposits: DepositRecord[];
  withdrawals: WithdrawRecord[];
  userPlans: UserActivePlan[];
  transactions: TransactionRecord[];
  onNavigateTab: (tab: AdminTab, filter?: { deposit?: 'ALL' | 'PENDING' | 'TODAY'; withdraw?: 'ALL' | 'PENDING' | 'TODAY'; user?: 'ALL' | 'ACTIVE' | 'BLOCKED' | 'WD_LOCKED' }) => void;
}

export function formatRs(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `Rs${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCount(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return safe.toLocaleString('en-US');
}

export function isSameLocalDay(isoOrDate?: string, referenceDate = new Date()): boolean {
  if (!isoOrDate) return false;
  const trimmed = isoOrDate.trim();
  if (!trimmed) return false;

  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  const todayLocalStr = `${year}-${month}-${day}`;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed === todayLocalStr;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return false;

  return (
    parsed.getFullYear() === referenceDate.getFullYear() &&
    parsed.getMonth() === referenceDate.getMonth() &&
    parsed.getDate() === referenceDate.getDate()
  );
}

export const AdminAnalyticsOverview: React.FC<AdminAnalyticsOverviewProps> = ({
  users,
  deposits,
  withdrawals,
  userPlans,
  transactions,
  onNavigateTab,
}) => {
  const analytics = useMemo(() => {
    const now = new Date();
    const todayLabel = now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    // 1. Top & Core User / Plan Metrics
    const totalUsers = users.length;

    const referralEarnedTx = transactions.filter(
      (t) =>
        t.type === 'referral_bonus' &&
        (t.amount || 0) > 0 &&
        !(t.description || '').toLowerCase().includes('transferred')
    );
    const txCommissionTotal = referralEarnedTx.reduce((sum, t) => sum + (t.amount || 0), 0);
    const userCommissionBalanceSum = users.reduce(
      (sum, u) => sum + (u.teamCommission || 0),
      0
    );
    const totalReferralCommission = Math.max(txCommissionTotal, userCommissionBalanceSum);

    const referralReceiverIds = new Set<string>();
    referralEarnedTx.forEach((t) => {
      if (t.userId) referralReceiverIds.add(t.userId);
    });
    users.forEach((u) => {
      if ((u.teamCommission || 0) > 0 && u.id) {
        referralReceiverIds.add(u.id);
      }
    });
    const referralReceiversCount = referralReceiverIds.size;

    const todayJoinedUsers = users.filter((u) => isSameLocalDay(u.createdAt, now)).length;

    const activePlanUserIds = new Set<string>();
    userPlans.forEach((p) => {
      if (p.status === 'active' && p.userId) {
        activePlanUserIds.add(p.userId);
      }
    });
    const planActiveUsersCount = activePlanUserIds.size;

    const todayPlanBuyerIds = new Set<string>();
    userPlans.forEach((p) => {
      if (p.userId && isSameLocalDay(p.startDate, now)) {
        todayPlanBuyerIds.add(p.userId);
      }
    });
    transactions.forEach((t) => {
      if (t.type === 'plan_buy' && t.userId && isSameLocalDay(t.createdAt, now)) {
        todayPlanBuyerIds.add(t.userId);
      }
    });
    const todayPlanBuyersCount = todayPlanBuyerIds.size;

    // 2. Investment & Withdrawal User Counters
    const approvedDeposits = deposits.filter((d) => d.status === 'approved');
    const approvedWithdrawals = withdrawals.filter((w) => w.status === 'approved');
    const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');

    const totalInvestmentUserIds = new Set<string>();
    approvedDeposits.forEach((d) => {
      if (d.userId) totalInvestmentUserIds.add(d.userId);
    });
    users.forEach((u) => {
      if (((u.totalDeposit || 0) > 0 || (u.totalInvested || 0) > 0) && u.id) {
        totalInvestmentUserIds.add(u.id);
      }
    });

    const usersWithdrawnIds = new Set<string>();
    approvedWithdrawals.forEach((w) => {
      if (w.userId) usersWithdrawnIds.add(w.userId);
    });
    users.forEach((u) => {
      if ((u.totalWithdraw || 0) > 0 && u.id) {
        usersWithdrawnIds.add(u.id);
      }
    });

    const pendingWithdrawUserIds = new Set<string>();
    pendingWithdrawals.forEach((w) => {
      if (w.userId) pendingWithdrawUserIds.add(w.userId);
    });

    let remainingNotWithdrawnCount = 0;
    totalInvestmentUserIds.forEach((uid) => {
      if (!usersWithdrawnIds.has(uid)) {
        remainingNotWithdrawnCount += 1;
      }
    });

    const approvedWithdrawAmountTotal = approvedWithdrawals.reduce(
      (sum, w) => sum + (w.amount || 0),
      0
    );

    // 3. Today Summary & Today's Activity
    const todayDepositsTakenUserIds = new Set<string>();
    deposits.forEach((d) => {
      if (d.userId && isSameLocalDay(d.createdAt, now)) {
        todayDepositsTakenUserIds.add(d.userId);
      }
    });

    const todayApprovedDeposits = approvedDeposits.filter((d) =>
      isSameLocalDay(d.reviewedAt || d.createdAt, now)
    );
    const todayDepositApprovedUserIds = new Set<string>();
    todayApprovedDeposits.forEach((d) => {
      if (d.userId) todayDepositApprovedUserIds.add(d.userId);
    });

    const todayApprovedWithdrawals = approvedWithdrawals.filter((w) =>
      isSameLocalDay(w.reviewedAt || w.createdAt, now)
    );
    const todayWithdrawApprovedUserIds = new Set<string>();
    todayApprovedWithdrawals.forEach((w) => {
      if (w.userId) todayWithdrawApprovedUserIds.add(w.userId);
    });

    const todayInvestAmount = todayApprovedDeposits.reduce((sum, d) => sum + (d.amount || 0), 0);
    const todayWithdrawAmount = todayApprovedWithdrawals.reduce(
      (sum, w) => sum + (w.amount || 0),
      0
    );

    // 4. Total Amount Section (All-Time)
    const totalDepositAmount = approvedDeposits.reduce((sum, d) => sum + (d.amount || 0), 0);
    const totalWithdrawAmount = approvedWithdrawAmountTotal;

    // 5. Approved Withdrawal By Gateway Table
    const gatewayMap = new Map<
      string,
      { method: string; userIds: Set<string>; requestCount: number; amount: number }
    >();

    approvedWithdrawals.forEach((w) => {
      const methodLabel = (w.gateway || '').trim() || 'Direct / Other';
      const key = methodLabel.toLowerCase();
      let entry = gatewayMap.get(key);
      if (!entry) {
        entry = {
          method: methodLabel,
          userIds: new Set<string>(),
          requestCount: 0,
          amount: 0,
        };
        gatewayMap.set(key, entry);
      }
      if (w.userId) entry.userIds.add(w.userId);
      entry.requestCount += 1;
      entry.amount += w.amount || 0;
    });

    const gatewayBreakdown = Array.from(gatewayMap.values())
      .map((entry) => ({
        method: entry.method,
        uniqueUsers: entry.userIds.size,
        requestCount: entry.requestCount,
        amount: entry.amount,
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      todayLabel,
      totalUsers,
      totalReferralCommission,
      referralReceiversCount,
      todayJoinedUsers,
      planActiveUsersCount,
      todayPlanBuyersCount,
      totalInvestmentUsersCount: totalInvestmentUserIds.size,
      usersWithdrawnCount: usersWithdrawnIds.size,
      pendingWithdrawUsersCount: pendingWithdrawUserIds.size,
      remainingNotWithdrawnCount,
      approvedWithdrawAmountTotal,
      todayDepositTakenUsersCount: todayDepositsTakenUserIds.size,
      todayDepositApprovedUsersCount: todayDepositApprovedUserIds.size,
      todayWithdrawApprovedUsersCount: todayWithdrawApprovedUserIds.size,
      remainingWithdrawUsersCount: pendingWithdrawUserIds.size,
      todayInvestAmount,
      todayWithdrawAmount,
      totalDepositAmount,
      totalWithdrawAmount,
      gatewayBreakdown,
    };
  }, [users, deposits, withdrawals, userPlans, transactions]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
        <div>
          <h2 className="font-jakarta text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
            Analytics &amp; Financial Overview
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Live Firestore metrics · Local date: {analytics.todayLabel}
          </p>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-[#0369A1] font-semibold">
          {formatCount(analytics.totalUsers)} accounts · {formatCount(analytics.planActiveUsersCount)} active plans
        </span>
      </div>

      {/* 1. Top & Core User / Plan Metrics */}
      <section aria-label="Core User and Plan Metrics" className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'ALL' })}
          className="text-left p-4 rounded-2xl bg-white/95 border border-[#BAE6FD] shadow-[0_6px_18px_rgba(2,132,199,0.08)] hover:border-[#0284C7] transition cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-[#475569]">Total User</span>
            <span className="w-8 h-8 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F172A]">
            {formatCount(analytics.totalUsers)}
          </div>
          <p className="text-[11px] text-[#64748B] mt-1">Registered members</p>
        </button>

        <div className="p-4 rounded-2xl bg-white/95 border border-[#BAE6FD] shadow-[0_6px_18px_rgba(2,132,199,0.08)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-[#475569]">Total Referral Commission</span>
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-[#D97706] flex items-center justify-center shrink-0">
              <Coins className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-[#0F172A] break-words">
            {formatRs(analytics.totalReferralCommission)}
          </div>
          <p className="text-[11px] text-[#64748B] mt-1">All-time affiliate rewards</p>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 border border-[#BAE6FD] shadow-[0_6px_18px_rgba(2,132,199,0.08)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-[#475569]">Referral Receivers</span>
            <span className="w-8 h-8 rounded-xl bg-violet-100 text-[#6D28D9] flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F172A]">
            {formatCount(analytics.referralReceiversCount)}
          </div>
          <p className="text-[11px] text-[#64748B] mt-1">Earned team bonuses</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'ALL' })}
          className="text-left p-4 rounded-2xl bg-white/95 border border-[#BAE6FD] shadow-[0_6px_18px_rgba(2,132,199,0.08)] hover:border-[#0284C7] transition cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-[#475569]">Today Joined Users</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-[#15803D] flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#15803D]">
            {formatCount(analytics.todayJoinedUsers)}
          </div>
          <p className="text-[11px] text-[#64748B] mt-1">New signups today</p>
        </button>

        <div className="p-4 rounded-2xl bg-white/95 border border-[#BAE6FD] shadow-[0_6px_18px_rgba(2,132,199,0.08)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-[#475569]">Plan Active User</span>
            <span className="w-8 h-8 rounded-xl bg-sky-100 text-[#0369A1] flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0284C7]">
            {formatCount(analytics.planActiveUsersCount)}
          </div>
          <p className="text-[11px] text-[#64748B] mt-1">Active plan holders</p>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 border border-[#BAE6FD] shadow-[0_6px_18px_rgba(2,132,199,0.08)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-[#475569]">Today Plan Buyer</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-100 text-[#4338CA] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#4338CA]">
            {formatCount(analytics.todayPlanBuyersCount)}
          </div>
          <p className="text-[11px] text-[#64748B] mt-1">Purchased plan today</p>
        </div>
      </section>

      {/* 2. Investment & Withdrawal User Counters (2-column grid) */}
      <section className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-jakarta text-sm sm:text-base font-bold text-[#0F172A]">
            Investment &amp; Withdrawal User Counters
          </h3>
          <span className="text-[11px] text-[#475569]">Unique user breakdown</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('DEPOSITS', { deposit: 'ALL' })}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD] hover:border-[#0284C7] transition cursor-pointer"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Total Investment Users (Approved Deposits)
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F172A] mt-1.5 block">
              {formatCount(analytics.totalInvestmentUsersCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'ALL' })}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD] hover:border-[#0284C7] transition cursor-pointer"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Users Withdrawn (Approved)
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#15803D] mt-1.5 block">
              {formatCount(analytics.usersWithdrawnCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'PENDING' })}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD] hover:border-[#D97706] transition cursor-pointer"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Pending Withdraw Users
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#D97706] mt-1.5 block">
              {formatCount(analytics.pendingWithdrawUsersCount)}
            </span>
          </button>

          <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD]">
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Remaining Users (Not Withdrawn)
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0284C7] mt-1.5 block">
              {formatCount(analytics.remainingNotWithdrawnCount)}
            </span>
          </div>

          <div className="col-span-2 p-4 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-[#FDE047]" />
              </div>
              <div>
                <span className="text-xs font-semibold text-sky-100 block">
                  Approved Withdraw Amount (Total)
                </span>
                <span className="text-[11px] text-sky-200 block">
                  Cumulative disbursed withdrawals across all users
                </span>
              </div>
            </div>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-white">
              {formatRs(analytics.approvedWithdrawAmountTotal)}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Today Summary & Today's Activity */}
      <section className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0284C7]" />
            <h3 className="font-jakarta text-sm sm:text-base font-bold text-[#0F172A]">
              Today Summary
            </h3>
          </div>
          <span className="text-[11px] text-[#475569] font-mono">{analytics.todayLabel}</span>
        </div>

        {/* 2-Column Grid for Today User Counts */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('DEPOSITS', { deposit: 'TODAY' })}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD] hover:border-[#0284C7] transition cursor-pointer"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Today Deposit Taken (Users)
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F172A] mt-1 block">
              {formatCount(analytics.todayDepositTakenUsersCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('DEPOSITS', { deposit: 'TODAY' })}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD] hover:border-[#15803D] transition cursor-pointer"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Today Deposit Approved (Users)
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#15803D] mt-1 block">
              {formatCount(analytics.todayDepositApprovedUsersCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'TODAY' })}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD] hover:border-[#0284C7] transition cursor-pointer"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Today Withdraw Approved (Users)
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0284C7] mt-1 block">
              {formatCount(analytics.todayWithdrawApprovedUsersCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'PENDING' })}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-white border border-[#BAE6FD] hover:border-[#D97706] transition cursor-pointer"
          >
            <span className="text-[11px] sm:text-xs font-semibold text-[#475569] block">
              Remaining Withdraw (Users)
            </span>
            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#D97706] mt-1 block">
              {formatCount(analytics.remainingWithdrawUsersCount)}
            </span>
          </button>
        </div>

        {/* Daily Highlights / Banners */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#10B981] to-[#047857] text-white shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-100">Today Invest</span>
              <ArrowDownLeft className="w-4 h-4 text-emerald-100" />
            </div>
            <div className="font-mono tabular-nums text-xl font-bold mt-1.5">
              {formatRs(analytics.todayInvestAmount)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-[#F97316] to-[#C2410C] text-white shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-orange-100">Today Withdraw</span>
              <ArrowUpRight className="w-4 h-4 text-orange-100" />
            </div>
            <div className="font-mono tabular-nums text-xl font-bold mt-1.5">
              {formatRs(analytics.todayWithdrawAmount)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#4338CA] text-white shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-indigo-100">
                Today Withdraw Users (Approved)
              </span>
              <Clock className="w-4 h-4 text-indigo-100" />
            </div>
            <div className="font-mono tabular-nums text-xl font-bold mt-1.5">
              {formatCount(analytics.todayWithdrawApprovedUsersCount)}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Total Amount Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-jakarta text-sm sm:text-base font-bold text-[#0F172A]">
            Total Amount
          </h3>
          <span className="text-[11px] text-[#475569]">All-time verified volume</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('DEPOSITS', { deposit: 'ALL' })}
            className="text-left p-5 rounded-2xl bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#0369A1] text-white shadow-[0_10px_24px_rgba(2,132,199,0.24)] hover:brightness-105 transition cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-sky-100">Total Deposit</span>
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-2 break-words">
              {formatRs(analytics.totalDepositAmount)}
            </div>
            <p className="text-[11px] text-sky-100/90 mt-1">
              All-time approved deposits · {formatCount(analytics.totalInvestmentUsersCount)} unique investors
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'ALL' })}
            className="text-left p-5 rounded-2xl bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white shadow-[0_10px_24px_rgba(15,23,42,0.2)] hover:brightness-110 transition cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-slate-300">Total Withdraw</span>
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-5 h-5 text-[#FDE047]" />
              </div>
            </div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#FDE047] mt-2 break-words">
              {formatRs(analytics.totalWithdrawAmount)}
            </div>
            <p className="text-[11px] text-slate-300 mt-1">
              All-time approved withdrawals · {formatCount(analytics.usersWithdrawnCount)} paid users
            </p>
          </button>
        </div>
      </section>

      {/* 5. Approved Withdrawal By Gateway Table */}
      <section className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-jakarta text-sm sm:text-base font-bold text-[#0F172A]">
                Approved Withdrawal By Gateway
              </h3>
              <p className="text-[11px] text-[#475569]">
                Breakdown of approved payouts grouped by payment method
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'ALL' })}
            className="self-start sm:self-auto text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
          >
            View Withdrawals &rarr;
          </button>
        </div>

        {analytics.gatewayBreakdown.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-xl bg-white/80 border border-[#BAE6FD] space-y-2">
            <p className="text-xs text-[#475569] font-medium">
              No approved withdrawals recorded yet.
            </p>
            <p className="text-[11px] text-[#64748B] font-mono tabular-nums">
              Total Approved Amount: {formatRs(0)}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#BAE6FD] bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F0F9FF] border-b border-[#BAE6FD] text-[11px] font-bold text-[#0369A1]">
                  <th className="py-3 px-3 sm:px-4">Method</th>
                  <th className="py-3 px-3 sm:px-4 text-center">Users / Requests</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {analytics.gatewayBreakdown.map((row) => (
                  <tr
                    key={row.method}
                    className="hover:bg-[#F8FAFC] transition-colors"
                  >
                    <td className="py-3 px-3 sm:px-4 font-semibold text-[#0F172A]">
                      {row.method}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-center font-mono tabular-nums text-[#475569]">
                      {formatCount(row.uniqueUsers)} users · {formatCount(row.requestCount)} reqs
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums font-bold text-[#15803D]">
                      {formatRs(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#F0F9FF] border-t border-[#BAE6FD] text-xs font-bold text-[#0F172A]">
                  <td className="py-3 px-3 sm:px-4">Total</td>
                  <td className="py-3 px-3 sm:px-4 text-center font-mono tabular-nums text-[#0369A1]">
                    {formatCount(analytics.usersWithdrawnCount)} users
                  </td>
                  <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums text-[#0284C7]">
                    {formatRs(analytics.approvedWithdrawAmountTotal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
