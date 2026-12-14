import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Copy,
  Eye,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { isSafeImageUrl } from '../utils/imageUpload';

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
  const [previewImg, setPreviewImg] = useState<string | null>(null);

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
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] dark:text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B91C1C] dark:text-red-400">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D97706] dark:text-amber-400">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#111827] dark:text-[#FAF7F2] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="History & Logs"
        showBack
      />

      <main className="w-full max-w-2xl px-3 sm:px-4 space-y-4 mt-4 sm:mt-6">
        {/* Tab Navigation */}
        <div className="grid grid-cols-3 gap-2">
          {(['DEPOSITS', 'WITHDRAWALS', 'TRANSACTIONS'] as const).map((tab) => {
            const tabColor =
              tab === 'DEPOSITS'
                ? 'from-[#16A34A] to-[#15803D]'
                : tab === 'WITHDRAWALS'
                  ? 'from-[#F97316] to-[#C2410C]'
                  : 'from-[#9A3412] via-[#C2410C] to-[#EA580C]';
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`min-h-[44px] py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  activeTab === tab
                    ? `bg-gradient-to-r ${tabColor} text-white shadow-[0_4px_14px_rgba(234,88,12,0.25)]`
                    : 'bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] text-[#374151] dark:text-[#D6CFC7] hover:text-[#111827] dark:hover:text-white'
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
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
          <input
            type="text"
            placeholder="Search by transaction ID or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] text-xs text-[#111827] dark:text-[#FAF7F2] placeholder:text-[#78716C] dark:placeholder:text-stone-500 focus:outline-none focus:border-[#EA580C] dark:focus:border-[#FB923C] shadow-xs dark:shadow-none"
          />
        </div>

        {/* Content list */}
        {activeTab === 'DEPOSITS' && (
          <div className="space-y-3">
            {userDeposits.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] text-center text-[#57534E] dark:text-[#D6CFC7] text-xs shadow-[0_8px_24px_rgba(234,88,12,0.06)] dark:shadow-none">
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
                    className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_8px_24px_rgba(234,88,12,0.06)] dark:shadow-none flex flex-col space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#15803D] text-white flex items-center justify-center shrink-0">
                          <ArrowDownLeft className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2] block">
                            Manual Deposit ({dep.gateway})
                          </span>
                          <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] tabular-nums">
                            {new Date(dep.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400 block">
                          +Rs {dep.amount.toLocaleString()}
                        </span>
                        {renderStatusLabel(dep.status)}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between text-xs text-[#374151] dark:text-[#D6CFC7] font-mono">
                      <span>TID: {dep.transactionId}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(dep.transactionId)}
                        className="text-[#C2410C] dark:text-[#FB923C] hover:underline flex items-center gap-1 font-sans text-xs font-bold cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </button>
                    </div>
                    {dep.rejectionReason && (
                      <div className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/45 p-2.5 rounded-xl border border-red-200 dark:border-red-800/50">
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
              <div className="p-8 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] text-center text-[#57534E] dark:text-[#D6CFC7] text-xs shadow-[0_8px_24px_rgba(234,88,12,0.06)] dark:shadow-none">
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
                    className="p-4 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_8px_24px_rgba(234,88,12,0.06)] dark:shadow-none flex flex-col space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2] block">
                            Withdraw ({wd.gateway})
                          </span>
                          <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] tabular-nums">
                            {new Date(wd.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#D97706] dark:text-amber-400 block">
                          -Rs {wd.amount.toLocaleString()}
                        </span>
                        {renderStatusLabel(wd.status)}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between text-xs text-[#111827] dark:text-[#FAF7F2] gap-2 flex-wrap">
                      <span>Recipient: {wd.accountName}</span>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[#374151] dark:text-[#D6CFC7]">{wd.accountNumber}</span>
                        {isSafeImageUrl(wd.screenshotUrl) && (
                          <button
                            type="button"
                            onClick={() => setPreviewImg(wd.screenshotUrl || null)}
                            className="px-2.5 py-1 rounded-lg bg-[#FFF3E6] dark:bg-[#241610] text-[#C2410C] dark:text-[#FB923C] hover:bg-[#FFE4C7] dark:hover:bg-[#2D1B13] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Screenshot
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}

        {activeTab === 'TRANSACTIONS' && (
          <div className="space-y-2.5">
            {userTransactions.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] text-center text-[#57534E] dark:text-[#D6CFC7] text-xs shadow-[0_8px_24px_rgba(234,88,12,0.06)] dark:shadow-none">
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
                      className="p-3.5 rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] flex items-center justify-between shadow-[0_8px_24px_rgba(234,88,12,0.05)] dark:shadow-none"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#111827] dark:text-[#FAF7F2]">{tx.description}</p>
                        <span className="text-xs text-[#57534E] dark:text-[#D6CFC7] block mt-0.5 tabular-nums">
                          {new Date(tx.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-xs font-bold font-mono tabular-nums block ${
                            isCredit ? 'text-[#15803D] dark:text-emerald-400' : 'text-[#111827] dark:text-[#FAF7F2]'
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

      {previewImg && isSafeImageUrl(previewImg) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/60 dark:bg-black/75 backdrop-blur-sm">
          <div className="relative max-w-md w-full bg-white dark:bg-[#140F0D] rounded-2xl p-5 border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_20px_50px_rgba(234,88,12,0.2)] dark:shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-[#374151] dark:text-[#D6CFC7] hover:bg-[#FFF3E6] dark:hover:bg-[#241610] cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-jakarta text-sm font-bold text-[#111827] dark:text-[#FAF7F2] mb-3">
              Withdrawal Screenshot
            </h3>
            <div className="rounded-xl overflow-hidden bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] max-h-[70vh] flex items-center justify-center">
              <img
                src={previewImg}
                alt="Withdrawal attachment"
                className="w-full object-contain max-h-[70vh]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
