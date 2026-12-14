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
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CurrencyAccount } from '../../types';
import { isSafeImageUrl } from '../../utils/imageUpload';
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
  const [deleteConfirmAccount, setDeleteConfirmAccount] = useState<CurrencyAccount | null>(null);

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
    const cleanQr = qrCodeUrl.trim();
    if (cleanQr && !isSafeImageUrl(cleanQr)) {
      showToast('QR code URL must be a valid http(s) or image reference.', 'error');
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
      dailyLimit: Math.max(0, Number(dailyLimit) || 2500000),
      totalCollected: 0,
      qrCodeUrl: cleanQr || undefined,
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
    const cleanQr = editQrCodeUrl.trim();
    if (cleanQr && !isSafeImageUrl(cleanQr)) {
      showToast('QR code URL must be a valid http(s) or image reference.', 'error');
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
      dailyLimit: Math.max(0, Number(editDailyLimit) || 2500000),
      qrCodeUrl: cleanQr || undefined,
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0">
            <CreditCard className="w-6 h-6 text-[#FEF08A]" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827]">
              Payment Currency &amp; Bank Accounts
            </h2>
            <p className="text-[13px] text-[#57534E] mt-0.5">
              Receiving deposit collection gateways for Easypaisa, JazzCash, SadaPay, NayaPay, and Commercial Banks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[13px] font-mono tabular-nums">
            <span className="text-[#57534E]">Active Gateways: </span>
            <span className="text-[#15803D] font-bold">
              {activeAccountsCount} / {safeAccountsList.length}
            </span>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[13px] font-mono tabular-nums">
            <span className="text-[#57534E]">Total Volume: </span>
            <span className="text-[#C2410C] font-bold">
              Rs {totalCollectedSum.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] flex items-center gap-1.5 shadow-[0_6px_16px_rgba(22,163,74,0.24)] transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Currency Account</span>
          </button>
        </div>
      </div>

      {/* Payment Method Media Logos Box (Deposit & Withdraw) */}
      <PaymentMethodLogosMediaBox />

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)]">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#EA580C] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by bank, title, or account number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF3E6] border border-[#F7D9B9] text-[#C2410C] hover:bg-[#FFE8CE] text-[13px] font-bold cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['ALL', 'Easypaisa', 'JazzCash', 'Bank Transfer', 'SadaPay'].map((gw) => (
            <button
              key={gw}
              type="button"
              onClick={() => setFilterGateway(gw)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold whitespace-nowrap transition cursor-pointer ${
                filterGateway === gw
                  ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                  : 'bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#111827] hover:bg-[#FFF3E6]'
              }`}
            >
              {gw}
            </button>
          ))}
        </div>
      </div>

      {/* Accounts Cards Grid */}
      {filteredAccounts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] space-y-3">
          <CreditCard className="w-12 h-12 text-[#EA580C] mx-auto opacity-60" />
          <h3 className="font-jakarta text-lg font-bold text-[#111827]">
            No Currency Accounts Found
          </h3>
          <p className="text-sm text-[#57534E] max-w-sm mx-auto">
            {searchTerm
              ? 'No accounts matched your search criteria.'
              : 'Add your first receiving bank or mobile wallet gateway to start accepting investor deposits.'}
          </p>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold text-[13px] inline-flex items-center gap-1.5 shadow-[0_6px_16px_rgba(234,88,12,0.28)] cursor-pointer"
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
                className={`p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] transition-all flex flex-col justify-between ${
                  isActive ? '' : 'opacity-75'
                }`}
              >
                <div>
                  {/* Account Top Row */}
                  <div className="flex items-start justify-between mb-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm ${
                          acc.bankName?.toLowerCase().includes('easypaisa')
                            ? 'bg-gradient-to-br from-[#22C55E] to-[#15803D]'
                            : acc.bankName?.toLowerCase().includes('jazzcash')
                            ? 'bg-gradient-to-br from-[#EF4444] to-[#B91C1C]'
                            : acc.bankName?.toLowerCase().includes('sadapay')
                            ? 'bg-gradient-to-br from-[#F97316] to-[#C2410C]'
                            : 'bg-gradient-to-br from-[#EA580C] to-[#9A3412]'
                        }`}
                      >
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-jakarta text-base font-bold text-[#111827] line-clamp-1">
                          {acc.bankName || 'Receiving Account'}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs text-[#57534E] font-mono">{acc.id}</span>
                          {acc.gatewayType && (
                            <span className="text-xs text-[#C2410C] font-bold">
                              &bull; {acc.gatewayType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isActive
                          ? 'bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]'
                          : 'bg-[#FFF3E6] text-[#57534E] border border-[#E3CCA9]'
                      }`}
                    >
                      {acc.status || 'active'}
                    </span>
                  </div>

                  {/* Account Details Box */}
                  <div className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] space-y-2.5 mb-3.5">
                    <div>
                      <span className="text-xs text-[#57534E] font-semibold block">
                        Account Title (Beneficiary)
                      </span>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-sm font-bold text-[#111827] truncate">
                          {acc.accountTitle || 'N/A'}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(acc.accountTitle, 'Account title')}
                          className="p-1.5 rounded-lg bg-[#FFF3E6] text-[#C2410C] hover:bg-[#FFE8CE] transition shrink-0 cursor-pointer"
                          title="Copy Account Title"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs text-[#57534E] font-semibold block">
                        Account / Mobile Number
                      </span>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-sm font-mono font-bold text-[#C2410C] tracking-wider truncate">
                          {acc.accountNumber || 'N/A'}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(acc.accountNumber, 'Account number')}
                          className="p-1.5 rounded-lg bg-[#FFF3E6] text-[#C2410C] hover:bg-[#FFE8CE] transition shrink-0 cursor-pointer"
                          title="Copy Account Number"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {acc.iban && (
                      <div>
                        <span className="text-xs text-[#57534E] font-semibold block">
                          IBAN Number
                        </span>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <span className="text-xs font-mono text-[#374151] truncate">
                            {acc.iban}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(acc.iban || '', 'IBAN')}
                            className="p-1.5 rounded-lg bg-[#FFF3E6] text-[#C2410C] hover:bg-[#FFE8CE] transition shrink-0 cursor-pointer"
                            title="Copy IBAN"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Limits & Stats Bar */}
                  <div className="space-y-2 mb-3">
                    <div className="grid grid-cols-2 gap-2.5 text-center">
                      <div className="p-2.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1]">
                        <span className="text-xs text-[#57534E] font-bold uppercase block">
                          Daily Cap
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[13px] text-[#111827]">
                          Rs {dailyCap.toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1]">
                        <span className="text-xs text-[#57534E] font-bold uppercase block">
                          Collected
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[13px] text-[#15803D]">
                          Rs {collected.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {dailyCap > 0 && (
                      <div className="space-y-1 px-0.5">
                        <div className="flex justify-between text-xs text-[#57534E]">
                          <span>Quota Utilized</span>
                          <span className="font-mono font-bold text-[#111827] tabular-nums">
                            {capPercentage}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[#FFF3E6] rounded-full overflow-hidden border border-[#EFE2D1]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              capPercentage > 85
                                ? 'bg-rose-500'
                                : capPercentage > 50
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                            }`}
                            style={{ width: `${capPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {acc.instructions && (
                    <div className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs text-[#374151] italic line-clamp-2">
                      <span className="font-bold text-[#C2410C] not-italic">Note: </span>
                      {acc.instructions}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-[#EFE2D1] flex items-center justify-between mt-3">
                  <button
                    type="button"
                    onClick={() => adminToggleCurrencyAccount(acc.id)}
                    className="flex items-center gap-1.5 text-[13px] font-bold transition cursor-pointer"
                  >
                    {isActive ? (
                      <>
                        <ToggleRight className="w-5 h-5 text-[#15803D]" />
                        <span className="text-[#15803D]">Active</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-5 h-5 text-[#78716C]" />
                        <span className="text-[#57534E]">Disabled</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    {isSafeImageUrl(acc.qrCodeUrl) && (
                      <button
                        type="button"
                        onClick={() => setViewingQrAccount(acc)}
                        className="p-2 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] text-[#C2410C] border border-[#EFE2D1] transition cursor-pointer"
                        title="View Deposit QR Code"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditModal(acc)}
                      className="p-2 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] text-[#C2410C] border border-[#EFE2D1] transition cursor-pointer"
                      title="Edit Account Details"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmAccount(acc)}
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition cursor-pointer"
                      title="Delete Account"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal (replaces native confirm dialog) */}
      {deleteConfirmAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-rose-200 p-6 text-[#111827] shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-jakarta text-base font-bold text-[#111827]">
                  Remove Gateway Account
                </h3>
                <p className="text-xs text-[#57534E]">
                  {deleteConfirmAccount.bankName} ({deleteConfirmAccount.accountNumber})
                </p>
              </div>
            </div>
            <p className="text-[13px] text-[#374151]">
              Are you sure you want to delete this receiving gateway account? Investors will no longer see it at checkout.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteConfirmAccount(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  adminDeleteCurrencyAccount(deleteConfirmAccount.id);
                  setDeleteConfirmAccount(null);
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white text-[13px] font-bold shadow-sm cursor-pointer"
              >
                Delete Gateway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)] max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#111827] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
              Add New Currency Account
            </h3>
            <p className="text-[13px] text-[#57534E] mb-4">
              Configure account details where users send deposit payments.
            </p>

            <form onSubmit={handleAddAccount} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
                    Gateway Category
                  </label>
                  <select
                    value={gatewayType}
                    onChange={(e) => setGatewayType(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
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
                  <label className="text-xs text-[#374151] font-bold block mb-1">
                    Daily Cap (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={dailyLimit}
                    onChange={(e) => setDailyLimit(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Bank / Wallet Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Easypaisa / Meezan Bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Account Title (Beneficiary Name) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SYSTEM INVEST OFFICIAL"
                  value={accountTitle}
                  onChange={(e) => setAccountTitle(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Account / Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 0340 1234567 or 010203040506"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  IBAN (Optional for Commercial Banks)
                </label>
                <input
                  type="text"
                  placeholder="e.g. PK45MEZN00010203040506"
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Deposit Instructions Note
                </label>
                <textarea
                  rows={2}
                  placeholder="Enter custom deposit instructions shown on checkout..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  QR Code Image URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={qrCodeUrl}
                  onChange={(e) => setQrCodeUrl(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] shadow-md cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)] max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setEditingAccount(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#111827] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
              Edit Currency Account
            </h3>
            <p className="text-[13px] text-[#57534E] mb-4">
              Modify receiving credentials and daily volume allocation.
            </p>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
                    Gateway Category
                  </label>
                  <select
                    value={editGatewayType}
                    onChange={(e) => setEditGatewayType(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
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
                  <label className="text-xs text-[#374151] font-bold block mb-1">
                    Daily Cap (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editDailyLimit}
                    onChange={(e) => setEditDailyLimit(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Bank / Gateway Name *
                </label>
                <input
                  type="text"
                  required
                  value={editBankName}
                  onChange={(e) => setEditBankName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Account Title *
                </label>
                <input
                  type="text"
                  required
                  value={editAccountTitle}
                  onChange={(e) => setEditAccountTitle(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Account / Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={editAccountNumber}
                  onChange={(e) => setEditAccountNumber(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  IBAN Number (Optional)
                </label>
                <input
                  type="text"
                  value={editIban}
                  onChange={(e) => setEditIban(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Deposit Instructions Note
                </label>
                <textarea
                  rows={2}
                  value={editInstructions}
                  onChange={(e) => setEditInstructions(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  QR Code Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={editQrCodeUrl}
                  onChange={(e) => setEditQrCodeUrl(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAccount(null)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-bold text-[13px] shadow-[0_6px_16px_rgba(234,88,12,0.28)] cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] text-center space-y-4 shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <div className="flex items-center justify-between border-b border-[#EFE2D1] pb-3">
              <h3 className="font-jakarta text-base font-bold text-[#111827]">
                {viewingQrAccount.bankName} QR Code
              </h3>
              <button
                type="button"
                onClick={() => setViewingQrAccount(null)}
                className="p-1.5 rounded-xl bg-[#FFF9F2] text-[#374151] hover:text-[#111827] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] flex items-center justify-center mx-auto max-w-[200px]">
              {isSafeImageUrl(viewingQrAccount.qrCodeUrl) ? (
                <img
                  src={viewingQrAccount.qrCodeUrl}
                  alt="Account QR Code"
                  className="w-full h-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <QrCode className="w-32 h-32 text-[#111827]" />
              )}
            </div>

            <div className="text-[13px] space-y-1">
              <div className="font-bold text-[#111827]">{viewingQrAccount.accountTitle}</div>
              <div className="font-mono text-[#C2410C] font-bold">
                {viewingQrAccount.accountNumber}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setViewingQrAccount(null)}
              className="w-full min-h-[42px] py-2 rounded-xl bg-[#FFF3E6] hover:bg-[#FFE8CE] border border-[#F7D9B9] text-[13px] font-bold text-[#C2410C] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
