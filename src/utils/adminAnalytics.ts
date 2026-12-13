import {
  DepositRecord,
  TransactionRecord,
  User,
  UserActivePlan,
  WithdrawRecord,
} from '../types';

export type AnalyticsPeriod = 'TODAY' | 'YESTERDAY' | 'LAST_7_DAYS' | 'THIS_MONTH' | 'CUSTOM';

export type UserSegmentFilter =
  | 'ALL'
  | 'PAID_USERS'
  | 'ACTIVE'
  | 'BLOCKED'
  | 'WD_LOCKED'
  | 'TODAY_JOINED'
  | 'PLAN_ACTIVE'
  | 'TODAY_PLAN_BUYER'
  | 'INVESTED'
  | 'WITHDRAWN'
  | 'NOT_WITHDRAWN'
  | 'REF_RECEIVERS';

export type DepositFilterMode = 'ALL' | 'TODAY' | 'TODAY_APPROVED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type WithdrawFilterMode = 'ALL' | 'TODAY' | 'TODAY_APPROVED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type TxTypeFilter =
  | 'ALL'
  | 'deposit'
  | 'withdraw'
  | 'plan_buy'
  | 'referral_bonus'
  | 'task_earning'
  | 'admin_adjustment';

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

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(isoOrDate?: string): string | null {
  if (!isoOrDate) return null;
  const trimmed = isoOrDate.trim();
  if (!trimmed) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return toLocalDateKey(parsed);
}

export function isSameLocalDateKey(isoOrDate: string | undefined, targetDateKey: string): boolean {
  const key = parseLocalDateKey(isoOrDate);
  return key === targetDateKey;
}

export function matchesAnalyticsPeriod(
  isoOrDate: string | undefined,
  period: AnalyticsPeriod,
  customDateKey: string,
  now: Date = new Date()
): boolean {
  const itemKey = parseLocalDateKey(isoOrDate);
  if (!itemKey) return false;

  const todayKey = toLocalDateKey(now);

  if (period === 'TODAY') {
    return itemKey === todayKey;
  }

  if (period === 'YESTERDAY') {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    return itemKey === toLocalDateKey(y);
  }

  if (period === 'CUSTOM') {
    return customDateKey ? itemKey === customDateKey : itemKey === todayKey;
  }

  if (period === 'LAST_7_DAYS') {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    const startKey = toLocalDateKey(start);
    return itemKey >= startKey && itemKey <= todayKey;
  }

  if (period === 'THIS_MONTH') {
    const monthPrefix = todayKey.slice(0, 7);
    return itemKey.startsWith(monthPrefix);
  }

  return itemKey === todayKey;
}

export function getPeriodLabel(period: AnalyticsPeriod, customDateKey: string): string {
  if (period === 'TODAY') return 'Today';
  if (period === 'YESTERDAY') return 'Yesterday';
  if (period === 'LAST_7_DAYS') return '7-Day';
  if (period === 'THIS_MONTH') return 'Monthly';
  return customDateKey || 'Selected Date';
}

export function computeUserSegmentSets(
  users: User[],
  deposits: DepositRecord[],
  withdrawals: WithdrawRecord[],
  userPlans: UserActivePlan[],
  transactions: TransactionRecord[],
  period: AnalyticsPeriod = 'TODAY',
  customDateKey: string = toLocalDateKey()
) {
  const now = new Date();

  const referralEarnedTx = transactions.filter(
    (t) =>
      t.type === 'referral_bonus' &&
      (t.amount || 0) > 0 &&
      !(t.description || '').toLowerCase().includes('transferred')
  );

  const referralReceiverIds = new Set<string>();
  referralEarnedTx.forEach((t) => {
    if (t.userId) referralReceiverIds.add(t.userId);
  });
  users.forEach((u) => {
    if ((u.teamCommission || 0) > 0 && u.id) {
      referralReceiverIds.add(u.id);
    }
  });

  const periodJoinedUserIds = new Set<string>();
  users.forEach((u) => {
    if (u.id && matchesAnalyticsPeriod(u.createdAt, period, customDateKey, now)) {
      periodJoinedUserIds.add(u.id);
    }
  });

  const activePlanUserIds = new Set<string>();
  userPlans.forEach((p) => {
    if (p.status === 'active' && p.userId) {
      activePlanUserIds.add(p.userId);
    }
  });

  const periodPlanBuyerIds = new Set<string>();
  userPlans.forEach((p) => {
    if (p.userId && matchesAnalyticsPeriod(p.startDate, period, customDateKey, now)) {
      periodPlanBuyerIds.add(p.userId);
    }
  });
  transactions.forEach((t) => {
    if (
      t.type === 'plan_buy' &&
      t.userId &&
      matchesAnalyticsPeriod(t.createdAt, period, customDateKey, now)
    ) {
      periodPlanBuyerIds.add(t.userId);
    }
  });

  const approvedDeposits = deposits.filter((d) => d.status === 'approved');
  const approvedWithdrawals = withdrawals.filter((w) => w.status === 'approved');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');

  const investedUserIds = new Set<string>();
  approvedDeposits.forEach((d) => {
    if (d.userId) investedUserIds.add(d.userId);
  });
  users.forEach((u) => {
    if (((u.totalDeposit || 0) > 0 || (u.totalInvested || 0) > 0) && u.id) {
      investedUserIds.add(u.id);
    }
  });

  const withdrawnUserIds = new Set<string>();
  approvedWithdrawals.forEach((w) => {
    if (w.userId) withdrawnUserIds.add(w.userId);
  });
  users.forEach((u) => {
    if ((u.totalWithdraw || 0) > 0 && u.id) {
      withdrawnUserIds.add(u.id);
    }
  });

  const notWithdrawnUserIds = new Set<string>();
  investedUserIds.forEach((uid) => {
    if (!withdrawnUserIds.has(uid)) {
      notWithdrawnUserIds.add(uid);
    }
  });

  const paidUserIds = new Set<string>(investedUserIds);
  userPlans.forEach((p) => {
    if (p.userId) paidUserIds.add(p.userId);
  });

  const pendingWithdrawUserIds = new Set<string>();
  pendingWithdrawals.forEach((w) => {
    if (w.userId) pendingWithdrawUserIds.add(w.userId);
  });

  return {
    referralEarnedTx,
    referralReceiverIds,
    periodJoinedUserIds,
    activePlanUserIds,
    periodPlanBuyerIds,
    approvedDeposits,
    approvedWithdrawals,
    pendingWithdrawals,
    investedUserIds,
    paidUserIds,
    withdrawnUserIds,
    notWithdrawnUserIds,
    pendingWithdrawUserIds,
  };
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
