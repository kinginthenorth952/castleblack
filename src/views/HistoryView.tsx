import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Copy,
  Search,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';

export function HistoryView({
  defaultTab = 'DEPOSITS',
}: {
  defaultTab?: 'DEPOSITS' | 'WITHDRAWALS' | 'TRANSACTIONS';
}) {
  const { deposits, withdrawals, transactions, currentUser, showToast, settings } = useApp();
  const [activeTab, setActiveTab] = useState<'DEPOSITS' | 'WITHDRAWALS' | 'TRANSACTIONS'>(
    defaultTab
  );
  const [searchQuery, setSearchQuery] = useState('');

  const userDeposits = deposits.filter((d) => d.userId === currentUser?.id);
  const userWithdrawals = withdrawals.filter((w) => w.userId === currentUser?.id);
  const userTransactions = transactions.filter((t) => t.userId === currentUser?.id);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    showToast('ID copied to clipboard!', 'success');
  };

  const renderStatusLabel = (status: 'pending' | 'approved' | 'rejected' | 'completed') => {
    switch (status) {
      case 'approved':
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D]">
            <CheckCircle className="w-3 h-3" /> Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B91C1C]">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D97706]">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'Systems Hub Pay'}
        subtitle="History & Logs"
        showBack
      />

      <main className="w-full max-w-2xl px-3 sm:px-4 space-y-4 mt-4 sm:mt-6">
        {/* Tab Navigation */}
        <div className="grid grid-cols-3 gap-2">
          {(['DEPOSITS', 'WITHDRAWALS', 'TRANSACTIONS'] as const).map((tab) => {
            const tabColor =
              tab === 'DEPOSITS'
                ? 'from-[#22C55E] to-[#15803D]'
                : tab === 'WITHDRAWALS'
                  ? 'from-[#FB923C] to-[#D97706]'
                  : 'from-[#3B82F6] to-[#1D4ED8]';
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`min-h-[44px] py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  activeTab === tab
                    ? `bg-gradient-to-b ${tabColor} text-white shadow-xs`
                    : 'bg-white/90 border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab === 'DEPOSITS'
                  ? `Deposits (${userDeposits.length})`
                  : tab === 'WITHDRAWALS'
                    ? `Withdraws (${userWithdrawals.length})`
                    : `All Logs (${userTransactions.length})`}
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[#0284C7]" />
          <input
            type="text"
            placeholder="Search by transaction ID or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/95 border border-[#BAE6FD] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] shadow-xs"
          />
        </div>

        {/* Content list */}
        {activeTab === 'DEPOSITS' && (
          <div className="space-y-3">
            {userDeposits.length === 0 ? (
              <div className="p-8 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white text-center text-[#475569] text-xs shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                No deposit records found.
              </div>
            ) : (
              userDeposits
                .filter((d) =>
                  (d.transactionId || '').toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((dep) => (
                  <div
                    key={dep.id}
                    className="p-4 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white flex items-center justify-center shrink-0">
                          <ArrowDownLeft className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#0F172A] block">
                            Manual Deposit ({dep.gateway})
                          </span>
                          <span className="text-[11px] text-[#475569] tabular-nums">
                            {new Date(dep.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#15803D] block">
                          +Rs {dep.amount.toLocaleString()}
                        </span>
                        {renderStatusLabel(dep.status)}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#BAE6FD] flex items-center justify-between text-[11px] text-[#475569] font-mono">
                      <span>TID: {dep.transactionId}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(dep.transactionId)}
                        className="text-[#0284C7] hover:underline flex items-center gap-1 font-sans text-xs font-bold cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                    </div>
                    {dep.rejectionReason && (
                      <div className="text-[11px] text-red-700 bg-red-50 p-2.5 rounded-xl border border-red-200">
                        Reason: {dep.rejectionReason}
                      </div>
                    )}
                  </div>
                ))
            )}
          </div>
        )}

        {activeTab === 'WITHDRAWALS' && (
          <div className="space-y-3">
            {userWithdrawals.length === 0 ? (
              <div className="p-8 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white text-center text-[#475569] text-xs shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                No withdrawal records found.
              </div>
            ) : (
              userWithdrawals
                .filter(
                  (w) =>
                    (w.accountNumber || '').includes(searchQuery) ||
                    (w.accountName || '').toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((wd) => (
                  <div
                    key={wd.id}
                    className="p-4 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white flex items-center justify-center shrink-0">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#0F172A] block">
                            Withdraw ({wd.gateway})
                          </span>
                          <span className="text-[11px] text-[#475569] tabular-nums">
                            {new Date(wd.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#D97706] block">
                          -Rs {wd.amount.toLocaleString()}
                        </span>
                        {renderStatusLabel(wd.status)}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#BAE6FD] flex items-center justify-between text-[11px] text-[#0F172A]">
                      <span>Recipient: {wd.accountName}</span>
                      <span className="font-mono text-[#475569]">{wd.accountNumber}</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}

        {activeTab === 'TRANSACTIONS' && (
          <div className="space-y-2.5">
            {userTransactions.length === 0 ? (
              <div className="p-8 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white text-center text-[#475569] text-xs shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                No transaction logs yet.
              </div>
            ) : (
              userTransactions
                .filter((t) =>
                  (t.description || '').toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((tx) => {
                  const isCredit =
                    tx.type === 'deposit' ||
                    tx.type === 'task_earning' ||
                    tx.type === 'referral_bonus' ||
                    (tx.type === 'admin_adjustment' && (tx.description || '').includes('+'));

                  return (
                    <div
                      key={tx.id}
                      className="p-3.5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white flex items-center justify-between shadow-[0_8px_24px_rgba(2,132,199,0.1)]"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#0F172A]">{tx.description}</p>
                        <span className="text-[11px] text-[#475569] block mt-0.5 tabular-nums">
                          {new Date(tx.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-xs font-bold font-mono tabular-nums block ${
                            isCredit ? 'text-[#15803D]' : 'text-[#0F172A]'
                          }`}
                        >
                          {isCredit ? '+' : '-'}Rs {tx.amount.toLocaleString()}
                        </span>
                        {renderStatusLabel(tx.status)}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
