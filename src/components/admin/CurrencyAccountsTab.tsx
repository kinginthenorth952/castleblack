import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  Building2,
  Trash2,
  Edit3,
  ToggleLeft,
  ToggleRight,
  X,
  Copy,
  QrCode,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CurrencyAccount } from '../../types';
import { PaymentMethodLogosMediaBox } from './PaymentMethodLogosMediaBox';

export const CurrencyAccountsTab: React.FC = () => {
  const {
    currencyAccounts = [],
    adminAddCurrencyAccount,
    adminUpdateCurrencyAccount,
    adminToggleCurrencyAccount,
    adminDeleteCurrencyAccount,
    showToast,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterGateway, setFilterGateway] = useState<string>('ALL');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<CurrencyAccount | null>(null);
  const [viewingQrAccount, setViewingQrAccount] = useState<CurrencyAccount | null>(null);

  const [bankName, setBankName] = useState('');
  const [gatewayType, setGatewayType] = useState('Easypaisa');
  const [accountTitle, setAccountTitle] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [iban, setIban] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dailyLimit, setDailyLimit] = useState(2500000);
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  const [editBankName, setEditBankName] = useState('');
  const [editGatewayType, setEditGatewayType] = useState('Easypaisa');
  const [editAccountTitle, setEditAccountTitle] = useState('');
  const [editAccountNumber, setEditAccountNumber] = useState('');
  const [editIban, setEditIban] = useState('');
  const [editInstructions, setEditInstructions] = useState('');
  const [editDailyLimit, setEditDailyLimit] = useState(2500000);
  const [editQrCodeUrl, setEditQrCodeUrl] = useState('');

  const openEditModal = (acc: CurrencyAccount) => {
    setEditingAccount(acc);
    setEditBankName(acc.bankName || '');
    setEditGatewayType(acc.gatewayType || 'Easypaisa');
    setEditAccountTitle(acc.accountTitle || '');
    setEditAccountNumber(acc.accountNumber || '');
    setEditIban(acc.iban || '');
    setEditInstructions(acc.instructions || '');
    setEditDailyLimit(acc.dailyLimit || 2500000);
    setEditQrCodeUrl(acc.qrCodeUrl || '');
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim() || !accountTitle.trim() || !accountNumber.trim()) {
      showToast('Please fill all required account fields.', 'error');
      return;
    }

    adminAddCurrencyAccount({
      bankName: bankName.trim(),
      gatewayType: gatewayType.trim(),
      accountTitle: accountTitle.trim(),
      accountNumber: accountNumber.trim(),
      iban: iban.trim() || undefined,
      instructions:
        instructions.trim() ||
        'Send funds to the account above and upload transaction receipt screenshot.',
      status: 'active',
      dailyLimit: Number(dailyLimit) || 2500000,
      totalCollected: 0,
      qrCodeUrl: qrCodeUrl.trim() || undefined,
    });

    setBankName('');
    setAccountTitle('');
    setAccountNumber('');
    setIban('');
    setInstructions('');
    setQrCodeUrl('');
    setShowAddModal(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    if (!editBankName.trim() || !editAccountTitle.trim() || !editAccountNumber.trim()) {
      showToast('Please fill all required account fields.', 'error');
      return;
    }

    adminUpdateCurrencyAccount({
      ...editingAccount,
      bankName: editBankName.trim(),
      gatewayType: editGatewayType.trim(),
      accountTitle: editAccountTitle.trim(),
      accountNumber: editAccountNumber.trim(),
      iban: editIban.trim() || undefined,
      instructions: editInstructions.trim() || undefined,
      dailyLimit: Number(editDailyLimit) || 2500000,
      qrCodeUrl: editQrCodeUrl.trim() || undefined,
    });

    setEditingAccount(null);
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard!`, 'success');
  };

  const safeAccountsList = Array.isArray(currencyAccounts) ? currencyAccounts : [];

  const filteredAccounts = safeAccountsList.filter((acc) => {
    if (!acc) return false;
    const nameMatch = (acc.bankName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const titleMatch = (acc.accountTitle || '').toLowerCase().includes(searchTerm.toLowerCase());
    const numMatch = (acc.accountNumber || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSearch = nameMatch || titleMatch || numMatch;

    if (filterGateway === 'ALL') return matchesSearch;
    return (
      matchesSearch &&
      (acc.gatewayType === filterGateway ||
        acc.bankName?.toLowerCase().includes(filterGateway.toLowerCase()))
    );
  });

  const totalCollectedSum = safeAccountsList.reduce(
    (sum, a) => sum + (Number(a.totalCollected) || 0),
    0
  );
  const activeAccountsCount = safeAccountsList.filter((a) => a.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] text-white flex items-center justify-center shadow-md shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">
              Payment Currency &amp; Bank Accounts
            </h2>
            <p className="text-xs text-[#475569]">
              Receiving deposit collection gateways for Easypaisa, JazzCash, SadaPay, NayaPay, and Commercial Banks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono tabular-nums">
            <span className="text-[#475569]">Active Gateways: </span>
            <span className="text-[#15803D] font-bold">
              {activeAccountsCount} / {safeAccountsList.length}
            </span>
          </div>

          <div className="px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono tabular-nums">
            <span className="text-[#475569]">Total Volume: </span>
            <span className="text-[#0284C7] font-bold">
              Rs {totalCollectedSum.toLocaleString()}
            </span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_6px_16px_rgba(22,163,74,0.28)] transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Currency Account</span>
          </button>
        </div>
      </div>

      {/* Payment Method Media Logos Box (Deposit & Withdraw) */}
      <PaymentMethodLogosMediaBox />

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-3.5 rounded-2xl border border-white shadow-[0_6px_18px_rgba(2,132,199,0.08)]">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#0284C7] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by bank, title, or account number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="px-3 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE] text-xs font-bold"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['ALL', 'Easypaisa', 'JazzCash', 'Bank Transfer', 'SadaPay'].map((gw) => (
            <button
              key={gw}
              onClick={() => setFilterGateway(gw)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                filterGateway === gw
                  ? 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-sm'
                  : 'bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A] hover:bg-[#F0F9FF]'
              }`}
            >
              {gw}
            </button>
          ))}
        </div>
      </div>

      {/* Accounts Cards Grid */}
      {filteredAccounts.length === 0 ? (
        <div className="p-12 text-center bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-3">
          <CreditCard className="w-12 h-12 text-[#0284C7] mx-auto opacity-60" />
          <h3 className="font-jakarta text-base font-bold text-[#0F172A]">
            No Currency Accounts Found
          </h3>
          <p className="text-xs text-[#475569] max-w-sm mx-auto">
            {searchTerm
              ? 'No accounts matched your search criteria.'
              : 'Add your first receiving bank or mobile wallet gateway to start accepting investor deposits.'}
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add Account Now</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map((acc) => {
            const isActive = acc.status === 'active';
            const dailyCap = Number(acc.dailyLimit) || 0;
            const collected = Number(acc.totalCollected) || 0;
            const capPercentage =
              dailyCap > 0 ? Math.min(100, Math.round((collected / dailyCap) * 100)) : 0;

            return (
              <div
                key={acc.id}
                className={`p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] transition-all flex flex-col justify-between ${
                  isActive ? '' : 'opacity-75'
                }`}
              >
                <div>
                  {/* Account Top Row */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm ${
                          acc.bankName?.toLowerCase().includes('easypaisa')
                            ? 'bg-gradient-to-br from-[#22C55E] to-[#15803D]'
                            : acc.bankName?.toLowerCase().includes('jazzcash')
                            ? 'bg-gradient-to-br from-[#EF4444] to-[#B91C1C]'
                            : acc.bankName?.toLowerCase().includes('sadapay')
                            ? 'bg-gradient-to-br from-[#14B8A6] to-[#0F766E]'
                            : 'bg-gradient-to-br from-[#0EA5E9] to-[#0284C7]'
                        }`}
                      >
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-jakarta text-sm font-bold text-[#0F172A] line-clamp-1">
                          {acc.bankName || 'Receiving Account'}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-[#64748B] font-mono">{acc.id}</span>
                          {acc.gatewayType && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] font-bold border border-[#BAE6FD]">
                              {acc.gatewayType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        isActive
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {acc.status || 'active'}
                    </span>
                  </div>

                  {/* Account Details Box */}
                  <div className="p-3.5 rounded-xl bg-white border border-[#BAE6FD] space-y-2.5 mb-3">
                    <div>
                      <span className="text-[10px] text-[#64748B] font-semibold block">
                        Account Title (Beneficiary)
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0F172A] truncate">
                          {acc.accountTitle || 'N/A'}
                        </span>
                        <button
                          onClick={() => copyToClipboard(acc.accountTitle, 'Account title')}
                          className="p-1.5 rounded-lg bg-[#F0F9FF] text-[#0284C7] hover:bg-[#E0F2FE] transition shrink-0"
                          title="Copy Account Title"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-[#64748B] font-semibold block">
                        Account / Mobile Number
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-[#0369A1] tracking-wider truncate">
                          {acc.accountNumber || 'N/A'}
                        </span>
                        <button
                          onClick={() => copyToClipboard(acc.accountNumber, 'Account number')}
                          className="p-1.5 rounded-lg bg-[#F0F9FF] text-[#0284C7] hover:bg-[#E0F2FE] transition shrink-0"
                          title="Copy Account Number"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {acc.iban && (
                      <div>
                        <span className="text-[10px] text-[#64748B] font-semibold block">
                          IBAN Number
                        </span>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-[#475569] truncate">
                            {acc.iban}
                          </span>
                          <button
                            onClick={() => copyToClipboard(acc.iban || '', 'IBAN')}
                            className="p-1.5 rounded-lg bg-[#F0F9FF] text-[#0284C7] hover:bg-[#E0F2FE] transition shrink-0"
                            title="Copy IBAN"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Limits & Stats Bar */}
                  <div className="space-y-1.5 mb-3">
                    <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                      <div className="p-2 rounded-xl bg-white border border-[#BAE6FD]">
                        <span className="text-[9px] text-[#64748B] font-bold uppercase block">
                          Daily Cap
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#0F172A]">
                          Rs {dailyCap.toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-[#BAE6FD]">
                        <span className="text-[9px] text-[#64748B] font-bold uppercase block">
                          Collected
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#15803D]">
                          Rs {collected.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {dailyCap > 0 && (
                      <div className="space-y-1 px-0.5">
                        <div className="flex justify-between text-[10px] text-[#475569]">
                          <span>Quota Utilized</span>
                          <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                            {capPercentage}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-[#BAE6FD]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              capPercentage > 85
                                ? 'bg-rose-500'
                                : capPercentage > 50
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${capPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {acc.instructions && (
                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#BAE6FD] text-[10px] text-[#475569] italic line-clamp-2">
                      <span className="font-bold text-[#0369A1] not-italic">Note: </span>
                      {acc.instructions}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-[#BAE6FD]/60 flex items-center justify-between mt-3">
                  <button
                    onClick={() => adminToggleCurrencyAccount(acc.id)}
                    className="flex items-center gap-1.5 text-xs font-bold transition cursor-pointer"
                  >
                    {isActive ? (
                      <>
                        <ToggleRight className="w-5 h-5 text-[#15803D]" />
                        <span className="text-[#15803D]">Active</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-5 h-5 text-[#94A3B8]" />
                        <span className="text-[#64748B]">Disabled</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    {acc.qrCodeUrl && (
                      <button
                        onClick={() => setViewingQrAccount(acc)}
                        className="p-2 rounded-xl bg-white hover:bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] transition cursor-pointer"
                        title="View Deposit QR Code"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => openEditModal(acc)}
                      className="p-2 rounded-xl bg-white hover:bg-[#F0F9FF] text-[#1D4ED8] border border-[#BAE6FD] transition cursor-pointer"
                      title="Edit Account Details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${acc.bankName}?`)) {
                          adminDeleteCurrencyAccount(acc.id);
                        }
                      }}
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition cursor-pointer"
                      title="Delete Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)] max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
              Add New Currency Account
            </h3>
            <p className="text-xs text-[#475569] mb-4">
              Configure account details where users send deposit payments.
            </p>

            <form onSubmit={handleAddAccount} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Gateway Category
                  </label>
                  <select
                    value={gatewayType}
                    onChange={(e) => setGatewayType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  >
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="SadaPay">SadaPay</option>
                    <option value="NayaPay">NayaPay</option>
                    <option value="Crypto USDT">Crypto USDT</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Daily Cap (PKR)
                  </label>
                  <input
                    type="number"
                    value={dailyLimit}
                    onChange={(e) => setDailyLimit(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Bank / Wallet Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Easypaisa / Meezan Bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Account Title (Beneficiary Name) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SYSTEMS HUB PAY OFFICIAL"
                  value={accountTitle}
                  onChange={(e) => setAccountTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Account / Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 0340 1234567 or 010203040506"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  IBAN (Optional for Commercial Banks)
                </label>
                <input
                  type="text"
                  placeholder="e.g. PK45MEZN00010203040506"
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Deposit Instructions Note
                </label>
                <textarea
                  rows={2}
                  placeholder="Enter custom deposit instructions shown on checkout..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  QR Code Image URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={qrCodeUrl}
                  onChange={(e) => setQrCodeUrl(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs shadow-md"
                >
                  Save Gateway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Account Modal */}
      {editingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)] max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingAccount(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
              Edit Currency Account
            </h3>
            <p className="text-xs text-[#475569] mb-4">
              Modify receiving credentials and daily volume allocation.
            </p>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Gateway Category
                  </label>
                  <select
                    value={editGatewayType}
                    onChange={(e) => setEditGatewayType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  >
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="SadaPay">SadaPay</option>
                    <option value="NayaPay">NayaPay</option>
                    <option value="Crypto USDT">Crypto USDT</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Daily Cap (PKR)
                  </label>
                  <input
                    type="number"
                    value={editDailyLimit}
                    onChange={(e) => setEditDailyLimit(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Bank / Gateway Name *
                </label>
                <input
                  type="text"
                  required
                  value={editBankName}
                  onChange={(e) => setEditBankName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Account Title *
                </label>
                <input
                  type="text"
                  required
                  value={editAccountTitle}
                  onChange={(e) => setEditAccountTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Account / Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={editAccountNumber}
                  onChange={(e) => setEditAccountNumber(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  IBAN Number (Optional)
                </label>
                <input
                  type="text"
                  value={editIban}
                  onChange={(e) => setEditIban(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Deposit Instructions Note
                </label>
                <textarea
                  rows={2}
                  value={editInstructions}
                  onChange={(e) => setEditInstructions(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  QR Code Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={editQrCodeUrl}
                  onChange={(e) => setEditQrCodeUrl(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAccount(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-bold text-xs shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Viewer Modal */}
      {viewingQrAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] text-center space-y-4 shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <div className="flex items-center justify-between border-b border-[#E0F2FE] pb-3">
              <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
                {viewingQrAccount.bankName} QR Code
              </h3>
              <button
                onClick={() => setViewingQrAccount(null)}
                className="p-1.5 rounded-xl bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-center justify-center mx-auto max-w-[200px]">
              {viewingQrAccount.qrCodeUrl ? (
                <img
                  src={viewingQrAccount.qrCodeUrl}
                  alt="Account QR Code"
                  className="w-full h-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <QrCode className="w-32 h-32 text-[#0F172A]" />
              )}
            </div>

            <div className="text-xs space-y-1">
              <div className="font-bold text-[#0F172A]">{viewingQrAccount.accountTitle}</div>
              <div className="font-mono text-[#0284C7] font-bold">
                {viewingQrAccount.accountNumber}
              </div>
            </div>

            <button
              onClick={() => setViewingQrAccount(null)}
              className="w-full min-h-[40px] py-2 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
