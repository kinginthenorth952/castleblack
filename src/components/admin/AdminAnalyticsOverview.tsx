import React, { useMemo, useState } from 'react';
import {
  Banknote,
  Calendar,
  Download,
  HandCoins,
  User as UserIcon,
  UserCheck,
} from 'lucide-react';
import {
  DepositRecord,
  TransactionRecord,
  User,
  UserActivePlan,
  WithdrawRecord,
} from '../../types';
import { AdminTab } from './AdminSidebar';
import {
  AnalyticsPeriod,
  DepositFilterMode,
  TxTypeFilter,
  UserSegmentFilter,
  WithdrawFilterMode,
  computeUserSegmentSets,
  exportRowsToCsv,
  formatCount,
  formatRs,
  getPeriodLabel,
  matchesAnalyticsPeriod,
  toLocalDateKey,
} from '../../utils/adminAnalytics';

export interface AnalyticsDrilldownFilter {
  deposit?: DepositFilterMode;
  depositGateway?: string;
  depositDate?: string;
  withdraw?: WithdrawFilterMode;
  withdrawGateway?: string;
  withdrawDate?: string;
  user?: UserSegmentFilter;
  userDate?: string;
  txType?: TxTypeFilter;
}

interface AdminAnalyticsOverviewProps {
  users: User[];
  deposits: DepositRecord[];
  withdrawals: WithdrawRecord[];
  userPlans: UserActivePlan[];
  transactions: TransactionRecord[];
  onNavigateTab: (tab: AdminTab, filter?: AnalyticsDrilldownFilter) => void;
}

export const AdminAnalyticsOverview: React.FC<AdminAnalyticsOverviewProps> = ({
  users,
  deposits,
  withdrawals,
  userPlans,
  transactions,
  onNavigateTab,
}) => {
  const [period, setPeriod] = useState<AnalyticsPeriod>('TODAY');
  const [customDate, setCustomDate] = useState<string>(() => toLocalDateKey());

  const analytics = useMemo(() => {
    const now = new Date();
    const periodLabel = getPeriodLabel(period, customDate);
    const segments = computeUserSegmentSets(
      users,
      deposits,
      withdrawals,
      userPlans,
      transactions,
      period,
      customDate
    );

    const txCommissionTotal = segments.referralEarnedTx.reduce(
      (sum, t) => sum + (t.amount || 0),
      0
    );
    const userCommissionBalanceSum = users.reduce(
      (sum, u) => sum + (u.teamCommission || 0),
      0
    );
    const totalReferralCommission = Math.max(txCommissionTotal, userCommissionBalanceSum);

    const approvedWithdrawAmountTotal = segments.approvedWithdrawals.reduce(
      (sum, w) => sum + (w.amount || 0),
      0
    );
    const totalDepositAmount = segments.approvedDeposits.reduce(
      (sum, d) => sum + (d.amount || 0),
      0
    );

    const periodDepositsTakenUserIds = new Set<string>();
    deposits.forEach((d) => {
      if (d.userId && matchesAnalyticsPeriod(d.createdAt, period, customDate, now)) {
        periodDepositsTakenUserIds.add(d.userId);
      }
    });

    const periodApprovedDeposits = segments.approvedDeposits.filter((d) =>
      matchesAnalyticsPeriod(d.reviewedAt || d.createdAt, period, customDate, now)
    );
    const periodDepositApprovedUserIds = new Set<string>();
    periodApprovedDeposits.forEach((d) => {
      if (d.userId) periodDepositApprovedUserIds.add(d.userId);
    });

    const periodApprovedWithdrawals = segments.approvedWithdrawals.filter((w) =>
      matchesAnalyticsPeriod(w.reviewedAt || w.createdAt, period, customDate, now)
    );
    const periodWithdrawApprovedUserIds = new Set<string>();
    periodApprovedWithdrawals.forEach((w) => {
      if (w.userId) periodWithdrawApprovedUserIds.add(w.userId);
    });

    const periodInvestAmount = periodApprovedDeposits.reduce(
      (sum, d) => sum + (d.amount || 0),
      0
    );
    const periodWithdrawAmount = periodApprovedWithdrawals.reduce(
      (sum, w) => sum + (w.amount || 0),
      0
    );

    const gatewayMap = new Map<
      string,
      { method: string; userIds: Set<string>; requestCount: number; amount: number }
    >();

    segments.approvedWithdrawals.forEach((w) => {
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
      periodLabel,
      totalUsers: users.length,
      paidUsersCount: segments.paidUserIds.size,
      totalReferralCommission,
      referralReceiversCount: segments.referralReceiverIds.size,
      periodJoinedUsers: segments.periodJoinedUserIds.size,
      planActiveUsersCount: segments.activePlanUserIds.size,
      periodPlanBuyersCount: segments.periodPlanBuyerIds.size,
      totalInvestmentUsersCount: segments.investedUserIds.size,
      usersWithdrawnCount: segments.withdrawnUserIds.size,
      pendingWithdrawUsersCount: segments.pendingWithdrawUserIds.size,
      remainingNotWithdrawnCount: segments.notWithdrawnUserIds.size,
      approvedWithdrawAmountTotal,
      periodDepositTakenUsersCount: periodDepositsTakenUserIds.size,
      periodDepositApprovedUsersCount: periodDepositApprovedUserIds.size,
      periodWithdrawApprovedUsersCount: periodWithdrawApprovedUserIds.size,
      remainingWithdrawUsersCount: segments.pendingWithdrawUserIds.size,
      periodInvestAmount,
      periodWithdrawAmount,
      totalDepositAmount,
      totalWithdrawAmount: approvedWithdrawAmountTotal,
      gatewayBreakdown,
    };
  }, [users, deposits, withdrawals, userPlans, transactions, period, customDate]);

  const handleExportSummary = () => {
    const rows: (string | number)[][] = [
      ['Report Period', analytics.periodLabel],
      ['All Users (Total User)', analytics.totalUsers],
      ['Paid Users', analytics.paidUsersCount],
      ['Total Referral Commission', analytics.totalReferralCommission.toFixed(2)],
      ['Referral Receivers', analytics.referralReceiversCount],
      [`${analytics.periodLabel} Joined Users`, analytics.periodJoinedUsers],
      ['Plan Active User', analytics.planActiveUsersCount],
      [`${analytics.periodLabel} Plan Buyer`, analytics.periodPlanBuyersCount],
      ['Total Investment Users (Approved Deposits)', analytics.totalInvestmentUsersCount],
      ['Users Withdrawn (Approved)', analytics.usersWithdrawnCount],
      ['Pending Withdraw Users', analytics.pendingWithdrawUsersCount],
      ['Remaining Users (Not Withdrawn)', analytics.remainingNotWithdrawnCount],
      ['Approved Withdraw Amount (Total)', analytics.approvedWithdrawAmountTotal.toFixed(2)],
      [`${analytics.periodLabel} Invest`, analytics.periodInvestAmount.toFixed(2)],
      [`${analytics.periodLabel} Deposit Taken (Users)`, analytics.periodDepositTakenUsersCount],
      [`${analytics.periodLabel} Deposit Approved (Users)`, analytics.periodDepositApprovedUsersCount],
      [`${analytics.periodLabel} Withdraw Approved (Users)`, analytics.periodWithdrawApprovedUsersCount],
      ['Remaining Withdraw (Users)', analytics.remainingWithdrawUsersCount],
      [`${analytics.periodLabel} Withdraw`, analytics.periodWithdrawAmount.toFixed(2)],
      ['Total Deposit', analytics.totalDepositAmount.toFixed(2)],
      ['Total Withdraw', analytics.totalWithdrawAmount.toFixed(2)],
      ...analytics.gatewayBreakdown.map((g) => [
        `Gateway: ${g.method}`,
        `${g.uniqueUsers} users / ${g.requestCount} requests / Rs${g.amount.toFixed(2)}`,
      ]),
    ];

    exportRowsToCsv(
      `system-invest-analytics-${toLocalDateKey()}.csv`,
      ['Metric', 'Value'],
      rows
    );
  };

  const activeDateForDrilldown =
    period === 'TODAY'
      ? ''
      : period === 'YESTERDAY'
      ? (() => {
          const y = new Date();
          y.setDate(y.getDate() - 1);
          return toLocalDateKey(y);
        })()
      : period === 'CUSTOM'
      ? customDate
      : '';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Analytics Top Toolbar: Period / Custom Date Filter + Export */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-jakarta text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            Analytics Overview
          </h2>
          <p className="text-[13px] text-[#374151] mt-0.5">
            Live database analytics · Showing {analytics.periodLabel.toLowerCase()} activity &amp; all-time totals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1]">
            {(
              [
                { id: 'TODAY', label: 'Today' },
                { id: 'YESTERDAY', label: 'Yesterday' },
                { id: 'LAST_7_DAYS', label: '7 Days' },
                { id: 'THIS_MONTH', label: 'Month' },
                { id: 'CUSTOM', label: 'Date' },
              ] as { id: AnalyticsPeriod; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-[13px] font-bold transition cursor-pointer whitespace-nowrap ${
                  period === opt.id
                    ? 'bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white shadow-[0_4px_12px_rgba(234,88,12,0.28)]'
                    : 'text-[#374151] hover:bg-white hover:text-[#C2410C]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {period === 'CUSTOM' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] min-h-[38px]">
              <Calendar className="w-4 h-4 text-[#EA580C]" />
              <input
                type="date"
                value={customDate}
                max={toLocalDateKey()}
                onChange={(e) => setCustomDate(e.target.value || toLocalDateKey())}
                className="text-[13px] font-mono text-[#111827] bg-transparent focus:outline-none"
                aria-label="Filter analytics by date"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleExportSummary}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF3E6] hover:bg-[#FFE8CE] border border-[#F7D9B9] text-[#C2410C] text-[13px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 1. Top Banners: All Users (Total User) & Paid Users */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'ALL', userDate: '' })}
          className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FB923C] text-white shadow-[0_10px_24px_rgba(234,88,12,0.20)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/15 flex items-center justify-center shrink-0">
            <UserIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="text-[13px] sm:text-sm font-semibold text-white/95 block">
              Total User (All Users)
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block">
              {formatCount(analytics.totalUsers)}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'PAID_USERS', userDate: '' })}
          className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#059669] via-[#10B981] to-[#15803D] text-white shadow-[0_10px_24px_rgba(5,150,105,0.20)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/15 flex items-center justify-center shrink-0">
            <UserCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="text-[13px] sm:text-sm font-semibold text-white/95 block">
              Paid Users
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block">
              {formatCount(analytics.paidUsersCount)}
            </span>
          </div>
        </button>
      </div>

      {/* 2. 2-Column White Cards: Total Referral Commission & Referral Receivers */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('TRANSACTIONS', { txType: 'referral_bonus' })}
          className="text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer flex flex-col items-center justify-center min-h-[116px]"
        >
          <span className="text-[13px] sm:text-sm font-semibold text-[#374151] leading-snug">
            Total Referral Commission
          </span>
          <span className="font-mono tabular-nums text-lg sm:text-2xl font-bold text-[#111827] mt-2 break-all">
            {formatRs(analytics.totalReferralCommission)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'REF_RECEIVERS', userDate: '' })}
          className="text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer flex flex-col items-center justify-center min-h-[116px]"
        >
          <span className="text-[13px] sm:text-sm font-semibold text-[#374151] leading-snug">
            Referral Receivers
          </span>
          <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#111827] mt-2">
            {formatCount(analytics.referralReceiversCount)}
          </span>
        </button>
      </div>

      {/* 3. Full-Width White Card: Today Joined Users */}
      <button
        type="button"
        onClick={() =>
          onNavigateTab('USERS', {
            user: period === 'TODAY' ? 'TODAY_JOINED' : 'ALL',
            userDate: activeDateForDrilldown,
          })
        }
        className="w-full text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer"
      >
        <span className="text-[13px] sm:text-sm font-semibold text-[#374151] block">
          {analytics.periodLabel} Joined Users
        </span>
        <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-1.5 block">
          {formatCount(analytics.periodJoinedUsers)}
        </span>
      </button>

      {/* 4 & 5. Glowing Ember Banners: Plan Active User & Today Plan Buyer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'PLAN_ACTIVE', userDate: '' })}
          className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#F97316] text-white shadow-[0_10px_26px_rgba(234,88,12,0.25)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/15 flex items-center justify-center shrink-0">
            <UserCheck className="w-7 h-7 text-[#FEF08A]" />
          </div>
          <div>
            <span className="text-[13px] sm:text-sm font-semibold text-white/95 block">
              Plan Active User
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block">
              {formatCount(analytics.planActiveUsersCount)}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'TODAY_PLAN_BUYER', userDate: '' })}
          className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#431407] via-[#7C2D12] to-[#9A3412] text-white shadow-[0_10px_26px_rgba(124,45,18,0.26)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/20 flex items-center justify-center shrink-0">
            <UserIcon className="w-7 h-7 text-[#FED7AA]" />
          </div>
          <div>
            <span className="text-[13px] sm:text-sm font-semibold text-white/95 block">
              {analytics.periodLabel} Plan Buyer
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block">
              {formatCount(analytics.periodPlanBuyersCount)}
            </span>
          </div>
        </button>
      </div>

      {/* 6. 2-Column Grid: Investment & Withdrawal User Counters */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'INVESTED', userDate: '' })}
          className="text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer flex flex-col items-center justify-center min-h-[116px]"
        >
          <span className="text-[13px] sm:text-sm font-semibold text-[#374151] leading-snug">
            Total Investment Users (Approved Deposits)
          </span>
          <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2">
            {formatCount(analytics.totalInvestmentUsersCount)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'WITHDRAWN', userDate: '' })}
          className="text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer flex flex-col items-center justify-center min-h-[116px]"
        >
          <span className="text-[13px] sm:text-sm font-semibold text-[#374151] leading-snug">
            Users Withdrawn (Approved)
          </span>
          <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2">
            {formatCount(analytics.usersWithdrawnCount)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'PENDING', withdrawGateway: 'ALL' })}
          className="text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer flex flex-col items-center justify-center min-h-[116px]"
        >
          <span className="text-[13px] sm:text-sm font-semibold text-[#374151] leading-snug">
            Pending Withdraw Users
          </span>
          <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2">
            {formatCount(analytics.pendingWithdrawUsersCount)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('USERS', { user: 'NOT_WITHDRAWN', userDate: '' })}
          className="text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer flex flex-col items-center justify-center min-h-[116px]"
        >
          <span className="text-[13px] sm:text-sm font-semibold text-[#374151] leading-snug">
            Remaining Users (Not Withdrawn)
          </span>
          <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2">
            {formatCount(analytics.remainingNotWithdrawnCount)}
          </span>
        </button>
      </div>

      {/* 7. Full-Width White Card: Approved Withdraw Amount (Total) */}
      <button
        type="button"
        onClick={() => onNavigateTab('WITHDRAWALS', { withdraw: 'APPROVED', withdrawGateway: 'ALL' })}
        className="w-full text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer"
      >
        <span className="text-[13px] sm:text-sm font-semibold text-[#374151] block">
          Approved Withdraw Amount (Total)
        </span>
        <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-1.5 block">
          {formatRs(analytics.approvedWithdrawAmountTotal)}
        </span>
      </button>

      {/* 8. Approved Withdrawal By Gateway Table */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827] text-center sm:text-left">
            Approved Withdrawal By Gateway
          </h3>
          <span className="text-[13px] font-medium text-[#57534E] text-center sm:text-right">
            Tap any gateway row to inspect payouts
          </span>
        </div>

        {analytics.gatewayBreakdown.length === 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FFF3E6] border-b border-[#F7D9B9] text-xs uppercase tracking-wider font-jakarta font-bold text-[#C2410C]">
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4 text-center">Users</th>
                  <th className="py-3 px-4 text-center">Requests</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={4} className="py-6 text-center text-[13px] text-[#57534E]">
                    No approved withdrawals yet · {formatRs(0)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FFF3E6] border-b border-[#F7D9B9] text-xs uppercase tracking-wider font-jakarta font-bold text-[#C2410C]">
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4 text-center">Users</th>
                  <th className="py-3 px-4 text-center">Requests</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE2D1] text-[13.5px] sm:text-sm">
                {analytics.gatewayBreakdown.map((row) => (
                  <tr
                    key={row.method}
                    onClick={() =>
                      onNavigateTab('WITHDRAWALS', {
                        withdraw: 'APPROVED',
                        withdrawGateway: row.method,
                      })
                    }
                    className="hover:bg-[#FFF9F2] transition cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-semibold text-[#111827]">
                      {row.method}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono tabular-nums text-[#374151]">
                      {formatCount(row.uniqueUsers)}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono tabular-nums text-[#374151]">
                      {formatCount(row.requestCount)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-[#15803D]">
                      {formatRs(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 9. Radiant Orange Banner: Today Invest */}
      <button
        type="button"
        onClick={() =>
          onNavigateTab('DEPOSITS', {
            deposit: period === 'TODAY' ? 'TODAY_APPROVED' : 'APPROVED',
            depositDate: activeDateForDrilldown,
            depositGateway: 'ALL',
          })
        }
        className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FB923C] text-white shadow-[0_10px_26px_rgba(234,88,12,0.24)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/15 flex items-center justify-center shrink-0">
          <Banknote className="w-7 h-7 text-white" />
        </div>
        <div>
          <span className="text-[13px] sm:text-sm font-semibold text-white/95 block">
            {analytics.periodLabel} Invest
          </span>
          <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block">
            {formatRs(analytics.periodInvestAmount)}
          </span>
        </div>
      </button>

      {/* 10. Today Summary Container Card (2x2 Grid) */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] space-y-4">
        <h3 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827] text-center">
          {analytics.periodLabel} Summary
        </h3>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() =>
              onNavigateTab('DEPOSITS', {
                deposit: period === 'TODAY' ? 'TODAY' : 'ALL',
                depositDate: activeDateForDrilldown,
                depositGateway: 'ALL',
              })
            }
            className="text-center p-4 sm:p-5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] hover:border-[#EA580C] transition cursor-pointer"
          >
            <span className="text-[13px] font-semibold text-[#374151] block leading-snug">
              {analytics.periodLabel} Deposit Taken (Users)
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2 block">
              {formatCount(analytics.periodDepositTakenUsersCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigateTab('DEPOSITS', {
                deposit: period === 'TODAY' ? 'TODAY_APPROVED' : 'APPROVED',
                depositDate: activeDateForDrilldown,
                depositGateway: 'ALL',
              })
            }
            className="text-center p-4 sm:p-5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] hover:border-[#15803D] transition cursor-pointer"
          >
            <span className="text-[13px] font-semibold text-[#374151] block leading-snug">
              {analytics.periodLabel} Deposit Approved (Users)
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2 block">
              {formatCount(analytics.periodDepositApprovedUsersCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigateTab('WITHDRAWALS', {
                withdraw: period === 'TODAY' ? 'TODAY_APPROVED' : 'APPROVED',
                withdrawDate: activeDateForDrilldown,
                withdrawGateway: 'ALL',
              })
            }
            className="text-center p-4 sm:p-5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] hover:border-[#EA580C] transition cursor-pointer"
          >
            <span className="text-[13px] font-semibold text-[#374151] block leading-snug">
              {analytics.periodLabel} Withdraw Approved (Users)
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2 block">
              {formatCount(analytics.periodWithdrawApprovedUsersCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigateTab('WITHDRAWALS', {
                withdraw: 'PENDING',
                withdrawGateway: 'ALL',
              })
            }
            className="text-center p-4 sm:p-5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] hover:border-[#EA580C] transition cursor-pointer"
          >
            <span className="text-[13px] font-semibold text-[#374151] block leading-snug">
              Remaining Withdraw (Users)
            </span>
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#111827] mt-2 block">
              {formatCount(analytics.remainingWithdrawUsersCount)}
            </span>
          </button>
        </div>
      </section>

      {/* 11. Warm Stone Obsidian Banner: Today Withdraw */}
      <button
        type="button"
        onClick={() =>
          onNavigateTab('WITHDRAWALS', {
            withdraw: period === 'TODAY' ? 'TODAY_APPROVED' : 'APPROVED',
            withdrawDate: activeDateForDrilldown,
            withdrawGateway: 'ALL',
          })
        }
        className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#292524] via-[#44403C] to-[#57534E] text-white shadow-[0_10px_24px_rgba(41,37,36,0.22)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/15 flex items-center justify-center shrink-0">
          <HandCoins className="w-7 h-7 text-white" />
        </div>
        <div>
          <span className="text-[13px] sm:text-sm font-semibold text-white/95 block">
            {analytics.periodLabel} Withdraw
          </span>
          <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block">
            {formatRs(analytics.periodWithdrawAmount)}
          </span>
        </div>
      </button>

      {/* 12. White Banner: Today Withdraw Users (Approved): X */}
      <button
        type="button"
        onClick={() =>
          onNavigateTab('WITHDRAWALS', {
            withdraw: period === 'TODAY' ? 'TODAY_APPROVED' : 'APPROVED',
            withdrawDate: activeDateForDrilldown,
            withdrawGateway: 'ALL',
          })
        }
        className="w-full text-center p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] hover:border-[#EA580C] transition cursor-pointer"
      >
        <span className="font-jakarta text-sm sm:text-base font-bold text-[#111827] font-mono tabular-nums">
          {analytics.periodLabel} Withdraw Users (Approved):{' '}
          {formatCount(analytics.periodWithdrawApprovedUsersCount)}
        </span>
      </button>

      {/* 13. Total Amount Section */}
      <section className="space-y-3.5 pt-1">
        <h3 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827] text-center">
          Total Amount
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() =>
              onNavigateTab('DEPOSITS', {
                deposit: 'APPROVED',
                depositDate: '',
                depositGateway: 'ALL',
              })
            }
            className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] text-white shadow-[0_10px_26px_rgba(234,88,12,0.25)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#16A34A] flex items-center justify-center shrink-0 shadow-sm">
              <Banknote className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-semibold text-white/95 block">
                Total Deposit
              </span>
              <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block break-all">
                {formatRs(analytics.totalDepositAmount)}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigateTab('WITHDRAWALS', {
                withdraw: 'APPROVED',
                withdrawDate: '',
                withdrawGateway: 'ALL',
              })
            }
            className="w-full text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FB923C] text-white shadow-[0_10px_26px_rgba(234,88,12,0.24)] hover:brightness-105 active:scale-[0.99] transition flex items-center gap-4 sm:gap-5 cursor-pointer"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/15 flex items-center justify-center shrink-0">
              <Banknote className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-semibold text-white/95 block">
                Total Withdraw
              </span>
              <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white mt-0.5 block break-all">
                {formatRs(analytics.totalWithdrawAmount)}
              </span>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
