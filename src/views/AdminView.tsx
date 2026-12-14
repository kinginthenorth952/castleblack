import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  ArrowDownLeft,
  ArrowUpRight,
  Sliders,
  Package,
  History,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  Search,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  X,
  CreditCard,
  DollarSign,
  Sparkles,
  Palette,
  Layers,
  KeyRound,
  Receipt,
  LayoutDashboard,
  ArrowUp,
  UserCheck,
  ArrowLeft,
  LogIn,
  Ban,
  Wallet,
  User as UserIcon,
  Phone,
  Mail,
  Calendar,
  Globe,
  MessageCircle,
  Headphones,
  ExternalLink,
  Clock,
  Send,
  Download,
  Copy,
  FileText,
} from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import { DepositRecord, InvestmentPlan, SystemSettings, User, WithdrawRecord } from '../types';
import { PrimeInvestLogo } from '../components/PrimeInvestLogo';
import { resolveWhatsAppUrl } from '../utils/whatsapp';
import {
  DepositFilterMode,
  TxTypeFilter,
  UserSegmentFilter,
  WithdrawFilterMode,
  computeUserSegmentSets,
  exportRowsToCsv,
  formatRs,
  isSameLocalDateKey,
  toLocalDateKey,
} from '../utils/adminAnalytics';

import { AdminHeader } from '../components/admin/AdminHeader';
import { AdminSidebar, AdminTab } from '../components/admin/AdminSidebar';
import { DistributeProfitModal } from '../components/admin/DistributeProfitModal';
import { LoginAsUserModal } from '../components/admin/LoginAsUserModal';
import { AdminMembersTab } from '../components/admin/AdminMembersTab';
import { CurrencyAccountsTab } from '../components/admin/CurrencyAccountsTab';
import { PackageCategoriesTab } from '../components/admin/PackageCategoriesTab';
import { PaymentMethodLogosMediaBox } from '../components/admin/PaymentMethodLogosMediaBox';
import { WeeklySalaryTab } from '../components/admin/WeeklySalaryTab';
import { ExpensesTab } from '../components/admin/ExpensesTab';
import { WithdrawSlabsTab } from '../components/admin/WithdrawSlabsTab';
import { SecurityAuditTab } from '../components/admin/SecurityAuditTab';
import {
  AdminAnalyticsOverview,
  AnalyticsDrilldownFilter,
} from '../components/admin/AdminAnalyticsOverview';
import { compressLogoFile, isSafeImageUrl } from '../utils/imageUpload';

export function AdminView() {
  const {
    isAdminAuthenticated,
    adminNeedsSetup,
    adminEnvConfigured,
    isAdminAuthLoading,
    adminAuthError,
    clearAdminAuthError,
    trustedAdminDevice,
    adminLogin,
    adminLoginWithGoogle,
    adminLoginWithTrustedDevice,
    adminForgetTrustedDevice,
    adminSetupFirstRun,
    deposits,
    withdrawals,
    users,
    plans,
    userPlans,
    transactions,
    settings,
    adminApproveDeposit,
    adminRejectDeposit,
    adminApproveWithdraw,
    adminRejectWithdraw,
    adminUpdateUserBalance,
    adminSetUserBalance,
    adminChangeUserPassword,
    adminToggleUserStatus,
    adminToggleUserWithdrawLock,
    adminUpdateSettings,
    adminUpdatePlan,
    adminAddPlan,
    adminDeletePlan,
    adminLoginAsUser,
    adminSetUserReferral,
    adminFactoryReset,
    setCurrentView,
    showToast,
  } = useApp();

  // Navigation & Layout State
  const [currentTab, setCurrentTab] = useState<AdminTab>('DASHBOARD');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showDistributeModal, setShowDistributeModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [showLoginAsModal, setShowLoginAsModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [editRefUser, setEditRefUser] = useState<User | null>(null);
  const [newRefInput, setNewRefInput] = useState('');
  const [savingRef, setSavingRef] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  const handleContainerScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop > 240) {
      if (!showScrollTop) setShowScrollTop(true);
    } else {
      if (showScrollTop) setShowScrollTop(false);
    }
  };

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin Login & First-Time Setup Form
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminLoginSubmitting, setAdminLoginSubmitting] = useState(false);
  const [googleLoginSubmitting, setGoogleLoginSubmitting] = useState(false);
  const [trustedLoginSubmitting, setTrustedLoginSubmitting] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);

  const [setupName, setSetupName] = useState('');
  const [setupUsername, setSetupUsername] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [showSetupPassword, setShowSetupPassword] = useState(false);
  const [setupSubmitting, setSetupSubmitting] = useState(false);
  const [setupMultiMode, setSetupMultiMode] = useState(false);
  const [setupTriplet, setSetupTriplet] = useState<
    Array<{
      name: string;
      username: string;
      email: string;
      role: 'Super Admin' | 'Finance Lead' | 'Operations Lead';
      password: string;
    }>
  >([
    { name: 'Primary Super Admin', username: 'admin_super', email: 'kinginthenorth952@gmail.com', role: 'Super Admin', password: '' },
    { name: 'Finance Lead', username: 'admin_finance', email: 'finance@systeminvest.com', role: 'Finance Lead', password: '' },
    { name: 'Operations Lead', username: 'admin_ops', email: 'ops@systeminvest.com', role: 'Operations Lead', password: '' },
  ]);

  const generateClientPassword = (length = 14) => {
    const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    const bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => charset[b % charset.length]).join('');
  };

  // Tables Search & Filters
  const [searchUser, setSearchUser] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<UserSegmentFilter>('ALL');
  const [userDateFilter, setUserDateFilter] = useState('');
  const [depositFilter, setDepositFilter] = useState<DepositFilterMode>('ALL');
  const [depositGatewayFilter, setDepositGatewayFilter] = useState('ALL');
  const [depositDateFilter, setDepositDateFilter] = useState('');
  const [searchDeposit, setSearchDeposit] = useState('');
  const [withdrawFilter, setWithdrawFilter] = useState<WithdrawFilterMode>('ALL');
  const [withdrawGatewayFilter, setWithdrawGatewayFilter] = useState('ALL');
  const [withdrawDateFilter, setWithdrawDateFilter] = useState('');
  const [searchWithdraw, setSearchWithdraw] = useState('');
  const [searchTx, setSearchTx] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<TxTypeFilter>('ALL');
  const [txDateFilter, setTxDateFilter] = useState('');
  const [txTodayOnly, setTxTodayOnly] = useState(false);

  // Modals state
  const [selectedProofImg, setSelectedProofImg] = useState<string | null>(null);
  const [selectedProofTitle, setSelectedProofTitle] = useState('Payment Receipt');
  const [rejectDepositId, setRejectDepositId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [balanceModalUser, setBalanceModalUser] = useState<User | null>(null);
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceType, setBalanceType] = useState<'add' | 'deduct' | 'set'>('add');
  const [balanceNote, setBalanceNote] = useState('');
  const [profileModalUser, setProfileModalUser] = useState<User | null>(null);
  const [passwordModalUser, setPasswordModalUser] = useState<User | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showNewUserPwd, setShowNewUserPwd] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [inspectWithdraw, setInspectWithdraw] = useState<WithdrawRecord | null>(null);
  const [cloudDepositSlips, setCloudDepositSlips] = useState<DepositRecord[]>([]);
  const [loadingDepositSlips, setLoadingDepositSlips] = useState(false);

  // Settings form state
  const [editSettings, setEditSettings] = useState<SystemSettings>(settings);

  useEffect(() => {
    setEditSettings(settings);
  }, [settings]);

  // Plan edit and add modal state
  const [editingPlan, setEditingPlan] = useState<InvestmentPlan | null>(null);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [newPlan, setNewPlan] = useState<{
    name: string;
    price: number;
    dailyEarning: number;
    totalEarning: number;
    durationDays: number;
    gradient: string;
    iconType: InvestmentPlan['iconType'];
    colorTag: string;
    isActive: boolean;
  }>({
    name: '',
    price: 1000,
    dailyEarning: 80,
    totalEarning: 4800,
    durationDays: 60,
    gradient: 'from-orange-600 via-amber-600 to-orange-500',
    iconType: 'chart',
    colorTag: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    isActive: true,
  });

  const siteName = settings?.siteName || 'System Invest';

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        showToast('Logo file must be under 4MB', 'error');
        return;
      }
      try {
        const compressed = await compressLogoFile(file, 256);
        setEditSettings((prev) => ({ ...prev, logoUrl: compressed }));
        showToast('Custom logo loaded! Click "Save System Settings" to apply.', 'info');
      } catch (err: any) {
        showToast(err?.message || 'Unable to load logo image.', 'error');
      }
    }
  };

  // =========================================================================
  // ADMIN LOGIN & FIRST-TIME SETUP GATE
  // =========================================================================
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-transparent text-[#111827] flex flex-col justify-between font-sans antialiased selection:bg-[#EA580C] selection:text-white">
        {/* Executive Molten Orange Header */}
        <header className="sticky top-0 z-30 w-full bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] text-white border-b border-orange-200/20 shadow-[0_8px_28px_rgba(234,88,12,0.28)]">
          <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
              <span className="font-jakarta text-lg font-extrabold tracking-tight text-white">
                {siteName}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('landing')}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white text-[13px] font-bold flex items-center gap-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
          </div>
        </header>

        {/* Center Crisp White Admin Access Card */}
        <main className="w-full max-w-md mx-auto my-auto px-3 sm:px-4 py-8 sm:py-12">
          <div className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-[#EFE2D1] shadow-[0_14px_36px_rgba(234,88,12,0.14)] text-center">
            <div className="flex justify-center mb-3">
              <PrimeInvestLogo size="lg" customLogoUrl={settings?.logoUrl} />
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C2410C] mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#EA580C]" />
              <span>Administrative Portal</span>
            </span>

            {adminAuthError && !isAdminAuthLoading && (
              <div
                role="alert"
                className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-left text-xs text-rose-900 flex items-start gap-2.5"
              >
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="font-bold text-rose-800">{adminAuthError}</p>
                  {adminEnvConfigured && (
                    <p className="text-[11px] text-rose-700 leading-relaxed">
                      Tip: Sign in above with Google (<span className="font-mono font-bold">kinginthenorth952@gmail.com</span>), or update/clear <span className="font-mono font-bold">ADMIN_USERNAME</span> &amp; <span className="font-mono font-bold">ADMIN_PASSWORD</span> in Settings &rarr; Secrets.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearAdminAuthError}
                  className="text-rose-500 hover:text-rose-700 p-0.5 cursor-pointer"
                  aria-label="Dismiss error"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {isAdminAuthLoading ? (
              <div className="py-10 space-y-3">
                <RefreshCw className="w-7 h-7 text-[#EA580C] animate-spin mx-auto" />
                <p className="text-sm font-semibold text-[#374151]">
                  Checking administrator session...
                </p>
              </div>
            ) : adminNeedsSetup ? (
              <>
                <h2 className="font-jakarta text-2xl font-extrabold text-[#111827] tracking-tight leading-tight">
                  Configure Admin Access
                </h2>
                <p className="text-[13px] sm:text-sm text-[#374151] mt-1 leading-relaxed">
                  No administrator account exists yet. Create your primary Super Admin or provision 3 admin accounts with unique passwords.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FFF3E6] border border-[#F7D9B9]">
                  <button
                    type="button"
                    onClick={() => setSetupMultiMode(false)}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      !setupMultiMode
                        ? 'bg-white text-[#C2410C] shadow-xs'
                        : 'text-[#57534E] hover:text-[#111827]'
                    }`}
                  >
                    Single Super Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetupMultiMode(true)}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      setupMultiMode
                        ? 'bg-white text-[#C2410C] shadow-xs'
                        : 'text-[#57534E] hover:text-[#111827]'
                    }`}
                  >
                    3 Admin Accounts
                  </button>
                </div>

                {setupMultiMode ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const trimmed = setupTriplet.map((a) => ({
                        name: a.name.trim(),
                        username: a.username.trim().toLowerCase().replace(/^@/, ''),
                        email: a.email.trim().toLowerCase(),
                        role: a.role,
                        password: a.password.trim(),
                      }));
                      if (trimmed.some((a) => !a.name || !a.username || !a.email || a.password.length < 8)) {
                        showToast('Fill all 3 accounts with passwords of at least 8 characters.', 'error');
                        return;
                      }
                      if (new Set(trimmed.map((a) => a.password)).size !== 3) {
                        showToast('Each of the 3 admin accounts must have a unique password.', 'error');
                        return;
                      }
                      setSetupSubmitting(true);
                      try {
                        const ok = await adminSetupFirstRun({
                          accounts: trimmed,
                          rememberDevice,
                        });
                        if (ok) {
                          setSetupTriplet((prev) => prev.map((item) => ({ ...item, password: '' })));
                        }
                      } finally {
                        setSetupSubmitting(false);
                      }
                    }}
                    className="mt-4 text-left space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#C2410C]">3 Role-Based Accounts</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSetupTriplet((prev) =>
                            prev.map((acc) => ({ ...acc, password: generateClientPassword(14) }))
                          )
                        }
                        className="text-xs font-bold text-[#15803D] hover:underline cursor-pointer"
                      >
                        Generate 3 Unique Passwords
                      </button>
                    </div>

                    {setupTriplet.map((acc, idx) => (
                      <div key={acc.role} className="p-3 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                            #{idx + 1} &bull; {acc.role}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSetupTriplet((prev) =>
                                prev.map((row, rIdx) =>
                                  rIdx === idx ? { ...row, password: generateClientPassword(14) } : row
                                )
                              )
                            }
                            className="text-[11px] font-bold text-[#EA580C] hover:underline cursor-pointer"
                          >
                            Generate
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Username"
                            value={acc.username}
                            onChange={(e) =>
                              setSetupTriplet((prev) =>
                                prev.map((row, rIdx) => (rIdx === idx ? { ...row, username: e.target.value } : row))
                              )
                            }
                            className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs font-mono text-[#111827]"
                          />
                          <input
                            type="email"
                            required
                            placeholder="Email"
                            value={acc.email}
                            onChange={(e) =>
                              setSetupTriplet((prev) =>
                                prev.map((row, rIdx) => (rIdx === idx ? { ...row, email: e.target.value } : row))
                              )
                            }
                            className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs text-[#111827]"
                          />
                        </div>
                        <input
                          type="text"
                          required
                          minLength={8}
                          placeholder="Unique password (min 8 chars)"
                          value={acc.password}
                          onChange={(e) =>
                            setSetupTriplet((prev) =>
                              prev.map((row, rIdx) => (rIdx === idx ? { ...row, password: e.target.value } : row))
                            )
                          }
                          className="w-full px-2.5 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs font-mono text-[#111827]"
                        />
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const summary = setupTriplet
                          .map((a) => `${a.role}: @${a.username} / ${a.password || '(unset)'}`)
                          .join('\n');
                        void copyAdminText(summary, '3 Admin Credentials');
                      }}
                      className="w-full py-2 rounded-xl bg-[#FFF3E6] border border-[#E3CCA9] text-xs font-bold text-[#C2410C] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy 3 Credentials Before Creating</span>
                    </button>

                    <button
                      type="submit"
                      disabled={setupSubmitting}
                      className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-jakarta font-bold text-sm shadow-[0_8px_24px_rgba(234,88,12,0.32)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{setupSubmitting ? 'Provisioning 3 Accounts...' : 'Create 3 Admins & Sign In'}</span>
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (setupPassword.trim().length < 8) {
                        showToast('Password must be at least 8 characters long.', 'error');
                        return;
                      }
                      if (setupPassword.trim() !== setupConfirmPassword.trim()) {
                        showToast('Passwords do not match. Please re-enter.', 'error');
                        return;
                      }
                      setSetupSubmitting(true);
                      try {
                        const ok = await adminSetupFirstRun({
                          name: setupName.trim(),
                          username: setupUsername.trim(),
                          email: setupEmail.trim(),
                          password: setupPassword.trim(),
                        });
                        if (ok) {
                          setSetupPassword('');
                          setSetupConfirmPassword('');
                        }
                      } finally {
                        setSetupSubmitting(false);
                      }
                    }}
                    className="mt-6 text-left space-y-3.5"
                  >
                    <div>
                      <label className="text-[13px] font-bold text-[#C2410C] block mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Operations Director"
                        value={setupName}
                        onChange={(e) => setSetupName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-sm text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-bold text-[#C2410C] block mb-1.5">
                        Admin Username
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        placeholder="e.g. sys_director"
                        value={setupUsername}
                        onChange={(e) => setSetupUsername(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-sm font-mono text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-bold text-[#C2410C] block mb-1.5">
                        Admin Email
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="admin@yourdomain.com"
                        value={setupEmail}
                        onChange={(e) => setSetupEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-sm text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-bold text-[#C2410C] block mb-1.5">
                        Password (min 8 characters)
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-[#EA580C]" />
                        <input
                          type={showSetupPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          placeholder="Create a strong password"
                          value={setupPassword}
                          onChange={(e) => setSetupPassword(e.target.value)}
                          className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-sm text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSetupPassword(!showSetupPassword)}
                          className="absolute right-3 top-3 text-[#57534E] hover:text-[#111827] p-0.5 cursor-pointer"
                          aria-label="Toggle setup password visibility"
                        >
                          {showSetupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[13px] font-bold text-[#C2410C] block mb-1.5">
                        Confirm Password
                      </label>
                      <input
                        type={showSetupPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        placeholder="Re-enter password"
                        value={setupConfirmPassword}
                        onChange={(e) => setSetupConfirmPassword(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-sm text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={setupSubmitting}
                      className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-jakarta font-bold text-sm shadow-[0_8px_24px_rgba(234,88,12,0.32)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{setupSubmitting ? 'Configuring Console...' : 'Create Super Admin & Sign In'}</span>
                    </button>
                  </form>
                )}
              </>
            ) : (
              <>
                <h2 className="font-jakarta text-2xl sm:text-[26px] font-extrabold text-[#111827] tracking-tight leading-tight">
                  {siteName} Admin Login
                </h2>
                <p className="text-[13px] sm:text-sm text-[#374151] mt-1 leading-relaxed">
                  {trustedAdminDevice
                    ? 'This browser is verified as a trusted device. Sign in with 1 click, your owner Google account, or admin credentials.'
                    : 'Sign in with your authorized Admin Google account or enter your administrator credentials below.'}
                </p>

                {/* 1-Click Trusted Device Sign-In (only active when browser holds a server-signed HttpOnly cookie) */}
                {trustedAdminDevice && (
                  <div className="mt-5 p-4 rounded-2xl bg-[#FFF3E6] border border-[#F7D9B9] space-y-2.5">
                    <button
                      id="btn-admin-trusted-signin"
                      type="button"
                      disabled={trustedLoginSubmitting || adminLoginSubmitting || googleLoginSubmitting}
                      onClick={async () => {
                        setTrustedLoginSubmitting(true);
                        try {
                          await adminLoginWithTrustedDevice();
                        } finally {
                          setTrustedLoginSubmitting(false);
                        }
                      }}
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-jakarta font-bold text-sm shadow-[0_8px_24px_rgba(234,88,12,0.32)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {trustedLoginSubmitting ? (
                        <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {trustedLoginSubmitting
                          ? 'Opening Admin Console...'
                          : `1-Click Sign In as ${trustedAdminDevice.name}`}
                      </span>
                    </button>
                    <div className="flex items-center justify-between text-[11px] text-[#374151] px-1">
                      <span className="font-medium">{trustedAdminDevice.role} &bull; Trusted Browser</span>
                      <button
                        type="button"
                        onClick={() => void adminForgetTrustedDevice()}
                        className="text-rose-700 hover:text-rose-800 font-bold cursor-pointer"
                      >
                        Forget this browser
                      </button>
                    </div>
                  </div>
                )}

                {/* Verified Owner / Registered Admin Google Sign-In */}
                <div className="mt-5 space-y-2">
                  <button
                    id="btn-admin-google-signin"
                    type="button"
                    disabled={googleLoginSubmitting || adminLoginSubmitting || trustedLoginSubmitting}
                    onClick={async () => {
                      setGoogleLoginSubmitting(true);
                      try {
                        await adminLoginWithGoogle(rememberDevice);
                      } finally {
                        setGoogleLoginSubmitting(false);
                      }
                    }}
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] border border-[#E3CCA9] hover:border-[#EA580C] text-[#111827] font-jakarta font-bold text-sm shadow-[0_4px_16px_rgba(234,88,12,0.08)] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
                  >
                    {googleLoginSubmitting ? (
                      <RefreshCw className="w-4 h-4 text-[#EA580C] animate-spin shrink-0" />
                    ) : (
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#EA4335"
                          d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.19 14.97 0 12 0 7.31 0 3.26 2.69 1.29 6.61l3.66 2.84C5.81 6.86 8.65 5 12 5z"
                        />
                        <path
                          fill="#4285F4"
                          d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.9c2.18-2.01 3.69-4.97 3.69-8.72z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M4.95 14.55A6.97 6.97 0 0 1 4.59 12c0-.89.16-1.74.36-2.55L1.29 6.61A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.66-2.84z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.73-2.9c-1.08.72-2.45 1.16-4.2 1.16-3.35 0-6.19-1.86-7.05-4.45l-3.66 2.84C3.26 21.31 7.31 24 12 24z"
                        />
                      </svg>
                    )}
                    <span>
                      {googleLoginSubmitting
                        ? 'Verifying Google Admin...'
                        : 'Sign In with Admin Google Account'}
                    </span>
                  </button>
                  <p className="text-[11px] font-medium text-[#57534E]">
                    Authorized for owner (<span className="font-mono text-[#C2410C]">kinginthenorth952@gmail.com</span>) &amp; database-listed admin emails
                  </p>
                </div>

                <div className="relative my-5 flex items-center">
                  <div className="flex-grow border-t border-[#EFE2D1]" />
                  <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                    or sign in with username &amp; password
                  </span>
                  <div className="flex-grow border-t border-[#EFE2D1]" />
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setAdminLoginSubmitting(true);
                    try {
                      await adminLogin(adminUsername, adminPassword, rememberDevice);
                      setAdminPassword('');
                    } finally {
                      setAdminLoginSubmitting(false);
                    }
                  }}
                  className="text-left space-y-4"
                >
                  <div>
                    <label className="text-[13px] font-bold text-[#C2410C] block mb-1.5">
                      Admin Username or Email
                    </label>
                    <div className="relative">
                      <UserCheck className="absolute left-3.5 top-3.5 w-4 h-4 text-[#EA580C]" />
                      <input
                        id="input-admin-username"
                        type="text"
                        placeholder="Enter admin username or email"
                        value={adminUsername}
                        onChange={(e) => setAdminUsername(e.target.value)}
                        className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-sm text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[13px] font-bold text-[#C2410C] block mb-1.5">
                      Admin Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-[#EA580C]" />
                      <input
                        id="input-admin-password"
                        type={showAdminPassword ? 'text' : 'password'}
                        placeholder="Enter admin password"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-sm text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                        className="absolute right-3 top-3 text-[#57534E] hover:text-[#111827] p-0.5 cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showAdminPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs font-medium text-[#374151] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(e) => setRememberDevice(e.target.checked)}
                      className="w-4 h-4 rounded border-[#E3CCA9] text-[#EA580C] focus:ring-[#EA580C]"
                    />
                    <span>Remember this browser for 1-click sign-in (30 days)</span>
                  </label>

                  <button
                    id="btn-admin-submit"
                    type="submit"
                    disabled={adminLoginSubmitting}
                    className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-jakarta font-bold text-sm shadow-[0_8px_24px_rgba(234,88,12,0.32)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{adminLoginSubmitting ? 'Verifying...' : 'Sign In to Admin Panel'}</span>
                  </button>
                </form>
              </>
            )}

            <div className="mt-5 pt-4 border-t border-[#EFE2D1] flex items-center justify-between text-[13px]">
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="text-[#374151] hover:text-[#111827] font-semibold cursor-pointer"
              >
                &larr; Main Website
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('login')}
                className="text-[#C2410C] hover:text-[#9A3412] font-bold cursor-pointer"
              >
                Member Login &rarr;
              </button>
            </div>
          </div>
        </main>

        <footer className="py-4 text-center text-xs font-semibold text-[#57534E]">
          {siteName} Administrative Console &bull; Secure Access Portal
        </footer>
      </div>
    );
  }

  // Operational action queues & live modal references
  const todayKey = toLocalDateKey();
  const isTodayDate = (iso?: string) => isSameLocalDateKey(iso, todayKey);

  const userSegments = computeUserSegmentSets(
    users,
    deposits,
    withdrawals,
    userPlans,
    transactions,
    'TODAY',
    todayKey
  );

  const pendingDeposits = deposits.filter((d) => d.status === 'pending');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');
  const todayDeposits = deposits.filter((d) => isTodayDate(d.createdAt));
  const todayApprovedDeposits = deposits.filter(
    (d) => d.status === 'approved' && isTodayDate(d.reviewedAt || d.createdAt)
  );
  const todayWithdrawals = withdrawals.filter((w) => isTodayDate(w.createdAt));
  const todayApprovedWithdrawals = withdrawals.filter(
    (w) => w.status === 'approved' && isTodayDate(w.reviewedAt || w.createdAt)
  );

  const depositGateways = Array.from(
    new Set(deposits.map((d) => (d.gateway || '').trim()).filter(Boolean))
  ).sort();
  const withdrawGateways = Array.from(
    new Set(withdrawals.map((w) => (w.gateway || '').trim()).filter(Boolean))
  ).sort();

  const filteredDeposits = deposits.filter((dep) => {
    const q = searchDeposit.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (dep.username && dep.username.toLowerCase().includes(q)) ||
      dep.userId.toLowerCase().includes(q) ||
      dep.gateway.toLowerCase().includes(q) ||
      dep.transactionId.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (
      depositGatewayFilter !== 'ALL' &&
      (dep.gateway || '').trim().toLowerCase() !== depositGatewayFilter.toLowerCase()
    ) {
      return false;
    }
    if (
      depositDateFilter &&
      !isSameLocalDateKey(
        depositFilter === 'APPROVED' || depositFilter === 'TODAY_APPROVED'
          ? dep.reviewedAt || dep.createdAt
          : dep.createdAt,
        depositDateFilter
      )
    ) {
      return false;
    }
    if (depositFilter === 'TODAY') return isTodayDate(dep.createdAt);
    if (depositFilter === 'TODAY_APPROVED')
      return dep.status === 'approved' && isTodayDate(dep.reviewedAt || dep.createdAt);
    if (depositFilter === 'PENDING') return dep.status === 'pending';
    if (depositFilter === 'APPROVED') return dep.status === 'approved';
    if (depositFilter === 'REJECTED') return dep.status === 'rejected';
    return true;
  });

  const filteredWithdrawals = withdrawals.filter((wd) => {
    const q = searchWithdraw.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (wd.username && wd.username.toLowerCase().includes(q)) ||
      wd.userId.toLowerCase().includes(q) ||
      wd.gateway.toLowerCase().includes(q) ||
      wd.accountName.toLowerCase().includes(q) ||
      wd.accountNumber.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (
      withdrawGatewayFilter !== 'ALL' &&
      (wd.gateway || '').trim().toLowerCase() !== withdrawGatewayFilter.toLowerCase()
    ) {
      return false;
    }
    if (
      withdrawDateFilter &&
      !isSameLocalDateKey(
        withdrawFilter === 'APPROVED' || withdrawFilter === 'TODAY_APPROVED'
          ? wd.reviewedAt || wd.createdAt
          : wd.createdAt,
        withdrawDateFilter
      )
    ) {
      return false;
    }
    if (withdrawFilter === 'TODAY') return isTodayDate(wd.createdAt);
    if (withdrawFilter === 'TODAY_APPROVED')
      return wd.status === 'approved' && isTodayDate(wd.reviewedAt || wd.createdAt);
    if (withdrawFilter === 'PENDING') return wd.status === 'pending';
    if (withdrawFilter === 'APPROVED') return wd.status === 'approved';
    if (withdrawFilter === 'REJECTED') return wd.status === 'rejected';
    return true;
  });

  const getMatchedDepositSlips = (
    wd: WithdrawRecord,
    extraSlips: DepositRecord[] = []
  ): DepositRecord[] => {
    const merged = new Map<string, DepositRecord>();
    const wdUsername = (wd.username || '').trim().toLowerCase();
    const matchesTarget = (dep: DepositRecord) =>
      dep.userId === wd.userId ||
      (wdUsername !== '' && (dep.username || '').trim().toLowerCase() === wdUsername);

    deposits.forEach((dep) => {
      if (matchesTarget(dep)) merged.set(dep.id, dep);
    });
    extraSlips.forEach((dep) => {
      if (matchesTarget(dep)) merged.set(dep.id, dep);
    });

    const statusWeight: Record<DepositRecord['status'], number> = {
      approved: 0,
      pending: 1,
      rejected: 2,
    };

    return Array.from(merged.values()).sort((a, b) => {
      const rankDiff = (statusWeight[a.status] ?? 3) - (statusWeight[b.status] ?? 3);
      if (rankDiff !== 0) return rankDiff;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  };

  const openWithdrawCheckModal = async (wd: WithdrawRecord) => {
    if (!isAdminAuthenticated) return;
    setInspectWithdraw(wd);
    const localMatches = getMatchedDepositSlips(wd);
    setCloudDepositSlips(localMatches);
    setLoadingDepositSlips(true);

    try {
      const q = query(
        collection(db, 'deposits'),
        where('userId', '==', wd.userId),
        limit(25)
      );
      const snap = await getDocs(q);
      const fetched = snap.docs.map((docSnap) => ({
        ...(docSnap.data() as DepositRecord),
        id: docSnap.id,
      }));
      setCloudDepositSlips(getMatchedDepositSlips(wd, fetched));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'deposits');
    } finally {
      setLoadingDepositSlips(false);
    }
  };

  const copyAdminText = async (value: string, label: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied`, 'success');
      }
    } catch {
      showToast('Copy not permitted in this browser context', 'info');
    }
  };

  const inspectedUser = profileModalUser
    ? users.find((u) => u.id === profileModalUser.id) || profileModalUser
    : null;
  const activeBalanceUser = balanceModalUser
    ? users.find((u) => u.id === balanceModalUser.id) || balanceModalUser
    : null;
  const activePasswordUser = passwordModalUser
    ? users.find((u) => u.id === passwordModalUser.id) || passwordModalUser
    : null;

  const filteredRegistryUsers = users.filter((u) => {
    const q = searchUser.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.username.toLowerCase().includes(q) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.mobile && u.mobile.toLowerCase().includes(q)) ||
      (`${u.firstName} ${u.lastName}`.toLowerCase().includes(q));
    if (!matchesSearch) return false;
    if (userDateFilter && !isSameLocalDateKey(u.createdAt, userDateFilter)) return false;
    if (userStatusFilter === 'PAID_USERS') return userSegments.paidUserIds.has(u.id);
    if (userStatusFilter === 'ACTIVE') return u.status === 'active';
    if (userStatusFilter === 'BLOCKED') return u.status === 'blocked';
    if (userStatusFilter === 'WD_LOCKED') return Boolean(u.withdrawLocked);
    if (userStatusFilter === 'TODAY_JOINED') return userSegments.periodJoinedUserIds.has(u.id);
    if (userStatusFilter === 'PLAN_ACTIVE') return userSegments.activePlanUserIds.has(u.id);
    if (userStatusFilter === 'TODAY_PLAN_BUYER') return userSegments.periodPlanBuyerIds.has(u.id);
    if (userStatusFilter === 'INVESTED') return userSegments.investedUserIds.has(u.id);
    if (userStatusFilter === 'WITHDRAWN') return userSegments.withdrawnUserIds.has(u.id);
    if (userStatusFilter === 'NOT_WITHDRAWN') return userSegments.notWithdrawnUserIds.has(u.id);
    if (userStatusFilter === 'REF_RECEIVERS') return userSegments.referralReceiverIds.has(u.id);
    return true;
  });

  const filteredTransactions = transactions.filter((tx) => {
    const q = searchTx.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tx.id.toLowerCase().includes(q) ||
      (tx.username && tx.username.toLowerCase().includes(q)) ||
      tx.userId.toLowerCase().includes(q) ||
      tx.description.toLowerCase().includes(q) ||
      tx.type.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (txTypeFilter !== 'ALL' && tx.type !== txTypeFilter) return false;
    if (txTodayOnly && !isTodayDate(tx.createdAt)) return false;
    if (txDateFilter && !isSameLocalDateKey(tx.createdAt, txDateFilter)) return false;
    return true;
  });

  const handleAnalyticsDrilldown = (tab: AdminTab, filter?: AnalyticsDrilldownFilter) => {
    if (filter?.deposit !== undefined) setDepositFilter(filter.deposit);
    if (filter?.depositGateway !== undefined) setDepositGatewayFilter(filter.depositGateway);
    if (filter?.depositDate !== undefined) setDepositDateFilter(filter.depositDate);
    if (filter?.withdraw !== undefined) setWithdrawFilter(filter.withdraw);
    if (filter?.withdrawGateway !== undefined) setWithdrawGatewayFilter(filter.withdrawGateway);
    if (filter?.withdrawDate !== undefined) setWithdrawDateFilter(filter.withdrawDate);
    if (filter?.user !== undefined) setUserStatusFilter(filter.user);
    if (filter?.userDate !== undefined) setUserDateFilter(filter.userDate);
    if (filter?.txType !== undefined) setTxTypeFilter(filter.txType);
    setCurrentTab(tab);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSettings: SystemSettings = {
      ...editSettings,
      adminWhatsApp: (editSettings.adminWhatsApp || '').trim(),
      helplineNumber: (editSettings.helplineNumber || '').trim(),
      whatsappChannel: (editSettings.whatsappChannel || '').trim(),
      whatsappGroup: (editSettings.whatsappGroup || '').trim(),
      telegramSupport: (editSettings.telegramSupport || '').trim(),
      supportHours: (editSettings.supportHours || '').trim() || '24/7 Live Support',
    };
    setEditSettings(cleanedSettings);
    adminUpdateSettings(cleanedSettings);
  };

  const handleAdjustBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBalanceUser) return;
    const num = parseFloat(balanceAmount);
    if (balanceType === 'set') {
      if (isNaN(num) || num < 0) {
        showToast('Enter a valid non-negative balance amount', 'error');
        return;
      }
      adminSetUserBalance(
        activeBalanceUser.id,
        num,
        balanceNote.trim() || 'Admin direct balance update'
      );
    } else {
      if (isNaN(num) || num <= 0) {
        showToast('Enter a valid positive amount', 'error');
        return;
      }
      const delta = balanceType === 'add' ? num : -num;
      adminUpdateUserBalance(
        activeBalanceUser.id,
        delta,
        balanceNote.trim() || 'Admin manual balance adjustment'
      );
    }
    setBalanceModalUser(null);
    setBalanceAmount('');
    setBalanceNote('');
  };

  const handleGenerateUserPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#';
    let generated = '';
    for (let i = 0; i < 10; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPasswordInput(generated);
    setConfirmPasswordInput(generated);
    setShowNewUserPwd(true);
  };

  const handleChangeUserPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePasswordUser) return;
    const cleanNew = newPasswordInput.trim();
    const cleanConfirm = confirmPasswordInput.trim();
    if (cleanNew.length < 8) {
      showToast('New password must be at least 8 characters long.', 'error');
      return;
    }
    if (cleanNew !== cleanConfirm) {
      showToast('Passwords do not match. Please re-enter.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const ok = await adminChangeUserPassword(activePasswordUser.id, cleanNew);
      if (ok) {
        setPasswordModalUser(null);
        setNewPasswordInput('');
        setConfirmPasswordInput('');
        setShowNewUserPwd(false);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const handleExecuteReset = async () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET') {
      showToast('Please type RESET in the confirmation box to proceed.', 'error');
      return;
    }
    setIsResetting(true);
    try {
      const ok = await adminFactoryReset();
      if (ok) {
        setShowResetModal(false);
        setResetConfirmText('');
      }
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="w-full h-screen h-[100dvh] max-h-[100dvh] flex flex-col font-sans overflow-hidden bg-transparent text-[#111827]">
      {/* Top Molten Orange Header Bar */}
      <AdminHeader
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onOpenDistributeProfit={() => setShowDistributeModal(true)}
        onOpenSearch={() => setShowSearchModal(true)}
      />

      {/* Main Admin Body Area with Frosted Sidebar */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <AdminSidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          activeUserSegment={userStatusFilter}
          onSelectUsersSegment={(segment) => {
            setUserStatusFilter(segment);
            setUserDateFilter('');
            setCurrentTab('USERS');
          }}
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
          onOpenDistributeProfit={() => setShowDistributeModal(true)}
        />

        {/* Main Content Pane with Smooth 1-Finger Touch Scroll Container */}
        <main
          ref={scrollContainerRef}
          onScroll={handleContainerScroll}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden smooth-scroll touch-pan-y overscroll-y-contain p-3 sm:p-5 lg:p-8 space-y-5 sm:space-y-6 pb-28 relative bg-transparent text-[#111827]"
        >
          {/* Mobile Horizontal Quick-Nav Strip */}
          <div className="lg:hidden w-full overflow-x-auto no-scrollbar touch-pan-x pb-2 -mx-1 px-1 flex items-center gap-2 sticky -top-3 sm:-top-5 backdrop-blur-md z-30 py-2.5 border-b bg-white/95 border-[#EFE2D1] rounded-b-xl">
            {[
              { id: 'DASHBOARD' as AdminTab, label: 'Dashboard', icon: LayoutDashboard },
              {
                id: 'DEPOSITS' as AdminTab,
                label: 'Deposits',
                icon: ArrowDownLeft,
                badge: pendingDeposits.length,
              },
              {
                id: 'WITHDRAWALS' as AdminTab,
                label: 'Withdrawals',
                icon: ArrowUpRight,
                badge: pendingWithdrawals.length,
              },
              { id: 'USERS' as AdminTab, userSegment: 'ALL' as UserSegmentFilter, label: 'All Users', icon: Users, badge: users.length },
              { id: 'USERS' as AdminTab, userSegment: 'PAID_USERS' as UserSegmentFilter, label: 'Paid Users', icon: UserCheck, badge: userSegments.paidUserIds.size },
              { id: 'TRANSACTIONS' as AdminTab, label: 'Ledger', icon: History },
              { id: 'CURRENCY_ACCOUNTS' as AdminTab, label: 'Banks', icon: CreditCard },
              { id: 'SETTINGS' as AdminTab, label: 'Settings', icon: Sliders },
              { id: 'PACKAGES' as AdminTab, label: 'Packages', icon: Package },
              { id: 'WITHDRAW_SLABS' as AdminTab, label: 'Slabs', icon: Layers },
              { id: 'EXPENSES' as AdminTab, label: 'Expenses', icon: DollarSign },
              { id: 'MEMBERS' as AdminTab, label: 'Admins', icon: ShieldCheck },
              { id: 'WEAK_PASSWORDS' as AdminTab, label: 'Security', icon: KeyRound },
            ].map((tab, tabIdx) => {
              const TabIcon = tab.icon;
              const seg = (tab as { userSegment?: UserSegmentFilter }).userSegment;
              const isActive =
                tab.id === 'USERS' && seg
                  ? currentTab === 'USERS' && userStatusFilter === seg
                  : currentTab === tab.id;
              return (
                <button
                  key={`${tab.id}-${seg || tabIdx}`}
                  onClick={() => {
                    if (tab.id === 'USERS' && seg) {
                      setUserStatusFilter(seg);
                      setUserDateFilter('');
                    }
                    setCurrentTab(tab.id);
                  }}
                  className={`flex-shrink-0 min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-bold transition active:scale-95 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                      : 'bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] hover:bg-[#FFF3E6]'
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge ? (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                        isActive ? 'bg-white text-[#C2410C]' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: DASHBOARD VIEW                                                     */}
          {/* ========================================================================= */}
          {currentTab === 'DASHBOARD' && (
            <div className="space-y-5 sm:space-y-6">
              {/* Header Title Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-5 sm:p-6 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                <div>
                  <h1 className="font-jakarta text-xl sm:text-2xl font-extrabold tracking-tight text-[#111827]">
                    Admin Operations Console
                  </h1>
                  <p className="text-[13px] font-medium mt-0.5 text-[#374151]">
                    {siteName} &bull; Live action queues, automated ROI engine &amp; user controls
                  </p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#FFF3E6] border border-[#F7D9B9] text-[#C2410C] text-xs font-bold">
                  Automated Framework Active
                </span>
              </div>

              {/* Action Queues Banner */}
              <div className="w-full rounded-2xl bg-white border border-[#EFE2D1] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(234,88,12,0.28)] shrink-0">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-jakarta text-[15px] font-bold text-[#111827] block">
                      Operational Action Queues
                    </span>
                    <span className="text-[13px] text-[#374151]">
                      Verify incoming deposits and disburse withdrawal payouts
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end flex-wrap">
                  <button
                    onClick={() => {
                      setDepositFilter('TODAY');
                      setCurrentTab('DEPOSITS');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-bold text-xs shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Today Deposits ({todayDeposits.length})</span>
                  </button>

                  <button
                    onClick={() => {
                      setWithdrawFilter('TODAY');
                      setCurrentTab('WITHDRAWALS');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#292524] to-[#1C1917] hover:brightness-110 text-white font-bold text-xs shadow-[0_6px_16px_rgba(41,37,36,0.22)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Today Withdraw ({todayWithdrawals.length})</span>
                  </button>

                  <button
                    onClick={() => {
                      setDepositFilter('PENDING');
                      setCurrentTab('DEPOSITS');
                      showToast('Navigating to Pending Deposits Queue', 'info');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs shadow-[0_6px_16px_rgba(22,163,74,0.24)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Pending Deposits ({pendingDeposits.length})</span>
                  </button>

                  <button
                    onClick={() => {
                      setWithdrawFilter('PENDING');
                      setCurrentTab('WITHDRAWALS');
                      showToast('Navigating to Pending Withdrawals Queue', 'info');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#EA580C] hover:brightness-105 text-white font-bold text-xs shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Pending Withdraw ({pendingWithdrawals.length})</span>
                  </button>
                </div>
              </div>

              {/* Analytics & Financial Overview (Live Firestore Metrics) */}
              <AdminAnalyticsOverview
                users={users}
                deposits={deposits}
                withdrawals={withdrawals}
                userPlans={userPlans}
                transactions={transactions}
                onNavigateTab={handleAnalyticsDrilldown}
              />

              {/* Automated Framework & Quick Operational Shortcuts */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EFE2D1] flex flex-wrap items-center justify-between gap-3 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      settings.autoProfitEnabled !== false
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border-amber-200'
                    }`}
                  >
                    24h ROI: {settings.autoProfitEnabled !== false ? 'Active' : 'Paused'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentTab('WEAK_PASSWORDS')}
                    className="text-xs text-[#C2410C] font-bold hover:underline cursor-pointer"
                  >
                    Audit Security
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setShowLoginAsModal(true)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] hover:from-[#F97316] hover:to-[#B45309] text-white text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shadow-sm cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Login As User</span>
                  </button>
                  <button
                    onClick={() => setShowDistributeModal(true)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shadow-sm cursor-pointer"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Distribute Profit</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentTab('USERS');
                      showToast('Opening Investor Controls & Withdraw Locks', 'info');
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white text-xs font-bold transition active:scale-95 shadow-[0_4px_12px_rgba(234,88,12,0.25)] cursor-pointer"
                  >
                    Manage Users &amp; Withdraw Locks
                  </button>
                  <button
                    onClick={() => {
                      setCurrentTab('CURRENCY_ACCOUNTS');
                      showToast('Opening Gateways & Method Logos', 'info');
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#431407] to-[#7C2D12] hover:brightness-110 text-white text-xs font-bold transition active:scale-95 shadow-sm cursor-pointer"
                  >
                    Method Logos &amp; Banks
                  </button>
                </div>
              </div>

              {/* Live Queues Preview: Pending Deposits & Pending Withdrawals */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Deposits Queue */}
                <div className="p-5 rounded-2xl bg-white border border-[#EFE2D1] space-y-4 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center">
                        <ArrowDownLeft className="w-4 h-4" />
                      </div>
                      <h3 className="font-jakarta text-[15px] font-bold text-[#111827]">
                        Pending Deposits Verification ({pendingDeposits.length})
                      </h3>
                    </div>
                    <button
                      onClick={() => setCurrentTab('DEPOSITS')}
                      className="text-[13px] text-[#C2410C] font-bold hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>

                  {pendingDeposits.length === 0 ? (
                    <div className="py-8 text-center text-[13px] text-[#374151] bg-[#FFF9F2] rounded-xl border border-[#EFE2D1]">
                      All deposit proofs approved. No pending verifications in queue.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {pendingDeposits.slice(0, 4).map((dep) => (
                        <div
                          key={dep.id}
                          className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]"
                        >
                          <div>
                            <div className="font-bold text-[#111827] flex items-center gap-1.5 flex-wrap">
                              <span>{dep.gateway}</span>
                              {dep.planId && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9] text-[11px] font-bold">
                                  Plan:{' '}
                                  {plans.find((p) => p.id === dep.planId)?.name || 'Subscription'}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[#374151] font-mono">
                              TxID: {dep.transactionId} ({dep.username || dep.userId})
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap justify-end">
                            <span className="font-mono font-bold tabular-nums text-[#15803D]">
                              Rs {dep.amount.toLocaleString()}
                            </span>
                            {isSafeImageUrl(dep.screenshotUrl) && (
                              <button
                                onClick={() => {
                                  setSelectedProofTitle('Deposit Payment Receipt');
                                  setSelectedProofImg(dep.screenshotUrl || null);
                                }}
                                className="p-1.5 rounded-lg bg-white border border-[#EFE2D1] text-[#C2410C] hover:bg-[#FFF3E6] cursor-pointer"
                                title="View Receipt Screenshot"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => adminApproveDeposit(dep.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white text-[11px] font-bold shadow-xs"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                setRejectDepositId(dep.id);
                                setRejectionReason('Invalid or duplicated receipt');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white text-[11px] font-bold shadow-xs"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pending Withdrawals Queue */}
                <div className="p-5 rounded-2xl bg-white border border-[#EFE2D1] space-y-4 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                      <h3 className="font-jakarta text-[15px] font-bold text-[#111827]">
                        Pending Withdrawals Disbursals ({pendingWithdrawals.length})
                      </h3>
                    </div>
                    <button
                      onClick={() => setCurrentTab('WITHDRAWALS')}
                      className="text-[13px] text-[#C2410C] font-bold hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>

                  {pendingWithdrawals.length === 0 ? (
                    <div className="py-8 text-center text-[13px] text-[#374151] bg-[#FFF9F2] rounded-xl border border-[#EFE2D1]">
                      All withdrawal claims processed and disbursed.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {pendingWithdrawals.slice(0, 4).map((wd) => {
                        const matchedSlips = getMatchedDepositSlips(wd);
                        const primarySlip = matchedSlips[0];
                        const slipWithImage = matchedSlips.find((s) =>
                          isSafeImageUrl(s.screenshotUrl)
                        );
                        return (
                          <div
                            key={wd.id}
                            className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]"
                          >
                            <div className="space-y-0.5">
                              <div className="font-bold text-[#111827]">
                                {wd.accountName}
                                {wd.username ? (
                                  <span className="ml-1.5 text-[11px] font-normal text-[#57534E]">
                                    (@{wd.username})
                                  </span>
                                ) : null}
                              </div>
                              <span className="text-[11px] text-[#374151] font-mono block">
                                {wd.gateway} &bull; {wd.accountNumber}
                              </span>
                              {primarySlip ? (
                                <span className="text-[11px] text-[#C2410C] font-mono font-semibold block">
                                  Deposit Slip: TID {primarySlip.transactionId || primarySlip.id} &bull;{' '}
                                  {formatRs(primarySlip.amount)} ({primarySlip.status})
                                </span>
                              ) : (
                                <span className="text-[11px] text-[#78716C] italic block">
                                  No deposit slip found
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-wrap justify-end">
                              <span className="font-mono font-bold tabular-nums text-rose-600">
                                Rs {wd.amount.toLocaleString()}
                              </span>
                              {slipWithImage && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedProofTitle(
                                      `Deposit Slip • ${slipWithImage.gateway} (${slipWithImage.transactionId || slipWithImage.id})`
                                    );
                                    setSelectedProofImg(slipWithImage.screenshotUrl || null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#FFF3E6] hover:bg-[#FFE8CE] text-[#C2410C] border border-[#F7D9B9] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Eye className="w-3 h-3" /> View Slip
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openWithdrawCheckModal(wd)}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <FileText className="w-3 h-3" /> All Slips ({matchedSlips.length})
                              </button>
                              <button
                                onClick={() => adminApproveWithdraw(wd.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white text-[11px] font-bold shadow-xs"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => adminRejectWithdraw(wd.id, 'Account details mismatch')}
                                className="px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white text-[11px] font-bold shadow-xs"
                              >
                                Reject &amp; Refund
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: ADMIN ACCOUNTS                                                     */}
          {/* ========================================================================= */}
          {currentTab === 'MEMBERS' && <AdminMembersTab />}

          {/* ========================================================================= */}
          {/* TAB 3: PROJECT SETTINGS                                                   */}
          {/* ========================================================================= */}
          {currentTab === 'SETTINGS' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 bg-white p-5 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0">
                  <Sliders className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-jakarta text-lg sm:text-xl font-extrabold text-[#111827]">
                    Project Settings &amp; Brand Controls
                  </h2>
                  <p className="text-[13px] text-[#374151]">
                    Configure platform name, WhatsApp channels, withdrawal limits, notices, and payment logos.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="p-6 rounded-2xl bg-white border border-[#EFE2D1] space-y-4 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <h3 className="font-jakarta text-[15px] font-bold text-[#111827] border-b border-[#EFE2D1] pb-2">
                    Brand Identity &amp; Logo
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[13px] text-[#374151] font-bold block mb-1.5">
                        Platform Brand Name
                      </label>
                      <input
                        type="text"
                        value={editSettings.siteName}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, siteName: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] text-[#374151] font-bold block mb-1.5">
                        Brand Subtitle / Motto
                      </label>
                      <input
                        type="text"
                        value={editSettings.siteSubtitle}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, siteSubtitle: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>
                  </div>

                  {/* Brand Logo Upload */}
                  <div className="pt-2">
                    <label className="text-[13px] text-[#374151] font-bold block mb-1.5">
                      Upload Brand Logo (PNG, JPG, WebP, GIF)
                    </label>
                    <div className="flex items-center gap-3 flex-wrap">
                      {isSafeImageUrl(editSettings.logoUrl) && (
                        <img
                          src={editSettings.logoUrl}
                          alt="Brand Logo"
                          className="w-11 h-11 rounded-xl object-contain bg-[#FFF9F2] border border-[#EFE2D1] p-1"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleLogoUpload}
                        className="text-[13px] text-[#374151] file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-[13px] file:font-bold file:bg-[#EA580C] file:text-white hover:file:bg-[#C2410C] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* WhatsApp Number, Helpline, Channel & Group Controls */}
                <div className="p-6 rounded-2xl bg-white border border-emerald-200 space-y-4 shadow-[0_6px_20px_rgba(21,128,61,0.08)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-200 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#15803D] to-[#166534] text-white flex items-center justify-center shadow-sm shrink-0">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-jakarta text-sm font-bold text-[#111827]">
                          WhatsApp Number, Helpline, Channel &amp; Group
                        </h3>
                        <p className="text-xs text-[#374151]">
                          Updates live across the User Dashboard Support Hub, Landing Page, and Profile Support.
                        </p>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs shadow-sm transition cursor-pointer shrink-0"
                    >
                      Save WhatsApp Settings
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-[#374151] font-bold flex items-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5 text-[#15803D]" />
                          <span>WhatsApp Admin Number / Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.adminWhatsApp) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.adminWhatsApp) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C2410C] hover:underline"
                          >
                            <span>Test</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. 923493169701 or https://wa.me/923493169701"
                        value={editSettings.adminWhatsApp || ''}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, adminWhatsApp: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                      <span className="text-[11px] text-[#57534E] block mt-1">
                        Accepts digits (923XXXXXXXXX / 03XXXXXXXXX) or full wa.me URL.
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-[#374151] font-bold flex items-center gap-1.5">
                          <Headphones className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span>Helpline Number / Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.helplineNumber || editSettings.adminWhatsApp) && (
                          <a
                            href={
                              resolveWhatsAppUrl(
                                editSettings.helplineNumber || editSettings.adminWhatsApp
                              ) || '#'
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C2410C] hover:underline"
                          >
                            <span>Test</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Leave blank to use WhatsApp Admin number"
                        value={editSettings.helplineNumber ?? ''}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, helplineNumber: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                      <span className="text-[11px] text-[#57534E] block mt-1">
                        Dedicated Helpline WhatsApp number or falls back to WhatsApp Admin.
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-[#374151] font-bold flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span>WhatsApp Channel Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.whatsappChannel) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.whatsappChannel) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C2410C] hover:underline"
                          >
                            <span>Test</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="https://whatsapp.com/channel/..."
                        value={editSettings.whatsappChannel || ''}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, whatsappChannel: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-[#374151] font-bold flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#E11D48]" />
                          <span>WhatsApp Group Invite Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.whatsappGroup) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.whatsappGroup) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C2410C] hover:underline"
                          >
                            <span>Test</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="https://chat.whatsapp.com/..."
                        value={editSettings.whatsappGroup || ''}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, whatsappGroup: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-[#374151] font-bold flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span>Community Telegram / Extra Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.telegramSupport) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.telegramSupport) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C2410C] hover:underline"
                          >
                            <span>Test</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="https://t.me/..."
                        value={editSettings.telegramSupport || ''}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, telegramSupport: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#374151] font-bold flex items-center gap-1.5 mb-1">
                        <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                        <span>Support Hours Badge</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 24/7 Live Support"
                        value={editSettings.supportHours || ''}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, supportHours: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>
                  </div>
                </div>

                {/* Automated Framework Engine Controls */}
                <div className="p-6 rounded-2xl bg-white border border-[#EFE2D1] space-y-3 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-jakarta text-sm font-bold text-[#111827]">
                        Automated ROI Framework
                      </h3>
                      <p className="text-xs text-[#374151]">
                        Automatically calculates and credits 24-hour daily plan earnings to user wallets without manual task claiming.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditSettings({
                          ...editSettings,
                          autoProfitEnabled: editSettings.autoProfitEnabled === false ? true : false,
                        })
                      }
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                        editSettings.autoProfitEnabled !== false
                          ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-sm'
                          : 'bg-stone-200 text-stone-800'
                      }`}
                    >
                      {editSettings.autoProfitEnabled !== false ? 'Automated: ON' : 'Automated: OFF'}
                    </button>
                  </div>
                </div>

                {/* Payment Method Media Logos Box (Deposit & Withdraw) */}
                <PaymentMethodLogosMediaBox />

                {/* Platform Theme & Palette Summary */}
                <div className="p-6 rounded-2xl bg-white border border-[#EFE2D1] space-y-4 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFE2D1] pb-2">
                    <div>
                      <h3 className="font-jakarta text-sm font-bold text-[#111827] flex items-center gap-2">
                        <Palette className="w-4 h-4 text-[#EA580C]" />
                        <span>Platform Theme &amp; Visual Palette</span>
                      </h3>
                      <p className="text-xs text-[#374151]">
                        Unified visual design across both user dashboard and admin console.
                      </p>
                    </div>
                    <span className="self-start sm:self-auto text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9] font-bold">
                      Active: GLOWING ORANGE &amp; OBSIDIAN
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] flex items-center justify-center text-white font-bold shadow-[0_6px_16px_rgba(234,88,12,0.28)] shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-jakarta text-xs font-bold text-[#111827]">
                          System Invest Glowing Orange &amp; Warm Executive Palette
                        </h4>
                        <p className="text-xs text-[#374151]">
                          Molten orange headers (#EA580C &ndash; #9A3412), smooth theme crossfading, crisp Outfit display, Manrope body, and JetBrains Mono tabular figures.
                        </p>
                      </div>
                    </div>
                    <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-100 text-[#15803D] text-xs font-bold font-mono shrink-0">
                      Synchronized
                    </span>
                  </div>
                </div>

                {/* Financial Boundaries & Toggles */}
                <div className="p-6 rounded-2xl bg-white border border-[#EFE2D1] space-y-4 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <h3 className="font-jakarta text-sm font-bold text-[#111827] border-b border-[#EFE2D1] pb-2">
                    Financial Boundaries &amp; Notice Marquee
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="text-xs text-[#374151] font-bold block mb-1">
                        Min Deposit (PKR)
                      </label>
                      <input
                        type="number"
                        value={editSettings.minDeposit}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, minDeposit: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#374151] font-bold block mb-1">
                        Max Deposit (PKR)
                      </label>
                      <input
                        type="number"
                        value={editSettings.maxDeposit}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, maxDeposit: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#374151] font-bold block mb-1">
                        Min Withdraw (PKR)
                      </label>
                      <input
                        type="number"
                        value={editSettings.minWithdraw}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, minWithdraw: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-[#374151] font-bold block mb-1">
                        Withdraw Fee (%)
                      </label>
                      <input
                        type="number"
                        value={editSettings.withdrawFeePercent}
                        onChange={(e) =>
                          setEditSettings({
                            ...editSettings,
                            withdrawFeePercent: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-[#374151] font-bold block mb-1">
                      Platform Global Notice Marquee
                    </label>
                    <textarea
                      rows={2}
                      value={editSettings.noticeMarquee}
                      onChange={(e) =>
                        setEditSettings({ ...editSettings, noticeMarquee: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs text-[#111827] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-jakarta font-bold text-xs uppercase tracking-wider shadow-[0_8px_24px_rgba(234,88,12,0.32)] transition cursor-pointer"
                  >
                    Save System Settings
                  </button>
                </div>
              </form>

              {/* Danger Zone: Factory Reset */}
              <div className="p-6 rounded-2xl bg-white border border-rose-200 shadow-[0_8px_24px_rgba(225,29,72,0.08)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-rose-600" />
                      <h3 className="font-jakarta text-sm font-bold text-rose-700 uppercase tracking-wider">
                        Danger Zone: Factory Reset &amp; Database Wipe
                      </h3>
                    </div>
                    <p className="text-xs text-[#374151] max-w-2xl leading-relaxed">
                      Wipe all user profiles, deposits, withdrawals, transactions, active investment packages, and activity logs safely from both the live database and local storage. Package definitions and site settings remain intact.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResetConfirmText('');
                      setShowResetModal(true);
                    }}
                    className="min-h-[42px] px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] hover:from-[#DC2626] hover:to-[#991B1B] active:scale-95 text-white font-bold text-xs uppercase tracking-wider shadow-md transition flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Factory Reset Database</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: CURRENCY ACCOUNTS                                                  */}
          {/* ========================================================================= */}
          {currentTab === 'CURRENCY_ACCOUNTS' && <CurrencyAccountsTab />}

          {/* ========================================================================= */}
          {/* TAB 5: INVESTMENT PACKAGES                                                */}
          {/* ========================================================================= */}
          {currentTab === 'PACKAGES' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-jakarta text-lg sm:text-xl font-extrabold text-[#111827]">
                      Investment Plans ({plans.length})
                    </h2>
                    <p className="text-[13px] text-[#374151]">
                      Manage pricing, daily yield rates, duration cycles, and tier visibility.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowAddPlanModal(true)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] flex items-center gap-1.5 shadow-[0_6px_16px_rgba(22,163,74,0.28)] transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Plan</span>
                </button>
              </div>

              {/* Plans Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] flex flex-col justify-between transition"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            plan.isActive !== false
                              ? 'bg-[#FFF3E6] text-[#C2410C] border-[#F7D9B9]'
                              : 'bg-stone-100 text-stone-600 border-stone-200'
                          }`}
                        >
                          {plan.isActive !== false ? 'ACTIVE TIER' : 'INACTIVE'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setEditingPlan(plan)}
                            className="p-1.5 rounded-lg bg-[#FFF9F2] border border-[#EFE2D1] text-[#C2410C] hover:bg-[#FFF3E6] cursor-pointer"
                            title="Edit Plan"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => adminDeletePlan(plan.id)}
                            className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            title="Delete Plan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
                        {plan.name}
                      </h3>
                      <div className="py-2.5 border-y border-[#EFE2D1] my-2">
                        <span className="text-xs text-[#57534E] font-semibold block">
                          Capital Cost
                        </span>
                        <div className="text-2xl font-bold font-mono tabular-nums text-[#111827]">
                          Rs {plan.price.toLocaleString()}
                        </div>
                      </div>

                      <div className="space-y-1.5 text-[13px] text-[#374151] mb-4">
                        <div className="flex justify-between">
                          <span>Daily Yield:</span>
                          <span className="font-mono font-bold tabular-nums text-[#15803D]">
                            Rs {plan.dailyEarning.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Return:</span>
                          <span className="font-mono font-bold tabular-nums text-[#111827]">
                            Rs {plan.totalEarning.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Contract Duration:</span>
                          <span className="font-mono font-bold text-[#C2410C]">
                            {plan.durationDays} Days
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#EFE2D1] flex items-center justify-between text-xs text-[#57534E]">
                      <span className="font-mono">ID: {plan.id}</span>
                      <span
                        className={`font-bold ${
                          plan.isActive !== false ? 'text-[#15803D]' : 'text-stone-500'
                        }`}
                      >
                        {plan.isActive !== false ? 'Active in Catalog' : 'Paused'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: CATEGORIES                                                         */}
          {/* ========================================================================= */}
          {currentTab === 'CATEGORIES' && <PackageCategoriesTab />}

          {/* ========================================================================= */}
          {/* TAB 8 & 9: WEEKLY SALARY                                                  */}
          {/* ========================================================================= */}
          {currentTab === 'WEEKLY_SALARY' && <WeeklySalaryTab initialSubTab="tiers" />}
          {currentTab === 'SALARY_CLAIMS' && <WeeklySalaryTab initialSubTab="claims" />}

          {/* ========================================================================= */}
          {/* TAB 10: EXPENSES                                                          */}
          {/* ========================================================================= */}
          {currentTab === 'EXPENSES' && <ExpensesTab />}

          {/* ========================================================================= */}
          {/* TAB 11: WITHDRAW SLABS                                                    */}
          {/* ========================================================================= */}
          {currentTab === 'WITHDRAW_SLABS' && <WithdrawSlabsTab />}

          {/* ========================================================================= */}
          {/* TAB 14 & 15: SECURITY AUDITS                                              */}
          {/* ========================================================================= */}
          {currentTab === 'WEAK_PASSWORDS' && <SecurityAuditTab initialSection="weak_passwords" />}
          {currentTab === 'BLOCKED_DEVICES' && <SecurityAuditTab initialSection="blocked_devices" />}

          {/* ========================================================================= */}
          {/* TAB 16: DEPOSITS QUEUE                                                    */}
          {/* ========================================================================= */}
          {currentTab === 'DEPOSITS' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#15803D] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <ArrowDownLeft className="w-5 sm:w-6 h-5 sm:h-6" />
                    </div>
                    <div>
                      <h2 className="font-jakarta text-lg sm:text-xl font-extrabold text-[#111827]">
                        Deposit Approvals Queue
                      </h2>
                      <p className="text-[13px] text-[#374151]">
                        Manual verification of Easypaisa, JazzCash, and Bank transfer receipts.
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#EA580C] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search username, gateway, TxID..."
                      value={searchDeposit}
                      onChange={(e) => setSearchDeposit(e.target.value)}
                      className="w-full min-h-[42px] pl-9 pr-3 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                </div>

                {/* Deposit Filter Chips + Gateway + Date + Export */}
                <div className="space-y-3 pt-2 border-t border-[#F4E6D4]">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'ALL' as const, label: 'All Deposits', count: deposits.length },
                      {
                        id: 'TODAY' as const,
                        label: 'Today Taken',
                        count: todayDeposits.length,
                      },
                      {
                        id: 'TODAY_APPROVED' as const,
                        label: 'Today Approved',
                        count: todayApprovedDeposits.length,
                      },
                      {
                        id: 'PENDING' as const,
                        label: 'Pending',
                        count: pendingDeposits.length,
                      },
                      {
                        id: 'APPROVED' as const,
                        label: 'Approved',
                        count: deposits.filter((d) => d.status === 'approved').length,
                      },
                      {
                        id: 'REJECTED' as const,
                        label: 'Rejected',
                        count: deposits.filter((d) => d.status === 'rejected').length,
                      },
                    ].map((chip) => {
                      const active = depositFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setDepositFilter(chip.id)}
                          className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                            active
                              ? chip.id === 'TODAY' || chip.id === 'TODAY_APPROVED'
                                ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                                : 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-sm'
                              : 'bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] hover:bg-[#FFF3E6]'
                          }`}
                        >
                          {(chip.id === 'TODAY' || chip.id === 'TODAY_APPROVED') && (
                            <Calendar className="w-3.5 h-3.5" />
                          )}
                          <span>{chip.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono ${
                              active ? 'bg-white/25 text-white' : 'bg-[#FFF3E6] text-[#C2410C]'
                            }`}
                          >
                            {chip.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={depositGatewayFilter}
                        onChange={(e) => setDepositGatewayFilter(e.target.value)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-bold text-[#111827] focus:outline-none focus:border-[#EA580C]"
                        aria-label="Filter deposits by gateway"
                      >
                        <option value="ALL">All Gateways</option>
                        {depositGateways.map((gw) => (
                          <option key={gw} value={gw}>
                            {gw}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] min-h-[36px]">
                        <Calendar className="w-3.5 h-3.5 text-[#EA580C]" />
                        <input
                          type="date"
                          value={depositDateFilter}
                          onChange={(e) => setDepositDateFilter(e.target.value)}
                          className="text-xs font-mono text-[#111827] bg-transparent focus:outline-none"
                          aria-label="Filter deposits by date"
                        />
                        {depositDateFilter && (
                          <button
                            type="button"
                            onClick={() => setDepositDateFilter('')}
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {(depositFilter !== 'ALL' ||
                        depositGatewayFilter !== 'ALL' ||
                        depositDateFilter ||
                        searchDeposit) && (
                        <button
                          type="button"
                          onClick={() => {
                            setDepositFilter('ALL');
                            setDepositGatewayFilter('ALL');
                            setDepositDateFilter('');
                            setSearchDeposit('');
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] text-xs font-bold hover:bg-[#FFF3E6] cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="px-3 py-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs font-mono font-bold text-[#15803D] tabular-nums">
                        Filtered ({filteredDeposits.length} ·{' '}
                        {new Set(filteredDeposits.map((d) => d.userId)).size} users):{' '}
                        {formatRs(filteredDeposits.reduce((sum, d) => sum + (d.amount || 0), 0))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          exportRowsToCsv(
                            `deposits-${depositFilter.toLowerCase()}-${toLocalDateKey()}.csv`,
                            ['ID', 'User', 'Gateway', 'TxID', 'Amount', 'Status', 'Created', 'Reviewed'],
                            filteredDeposits.map((d) => [
                              d.id,
                              d.username || d.userId,
                              d.gateway,
                              d.transactionId,
                              d.amount,
                              d.status,
                              d.createdAt,
                              d.reviewedAt || '',
                            ])
                          )
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] border border-[#EFE2D1] text-[#C2410C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {filteredDeposits.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-[#EFE2D1] text-center space-y-2 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <ArrowDownLeft className="w-8 h-8 text-[#15803D] mx-auto opacity-70" />
                  <p className="text-sm font-bold text-[#111827]">
                    {depositFilter === 'TODAY'
                      ? 'No deposits submitted today'
                      : 'No matching deposits found'}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    Try switching to All Deposits or clearing your search query.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile Cards View (< md) */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {filteredDeposits.map((dep) => (
                      <div
                        key={dep.id}
                        className="p-4 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.06)] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-bold text-[#111827] text-sm block">
                              {dep.username || dep.userId}
                            </span>
                            <span className="text-[11px] text-[#57534E] font-mono">{dep.id}</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                              dep.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : dep.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {dep.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs bg-[#FFF9F2] p-3 rounded-xl border border-[#EFE2D1]">
                          <div>
                            <span className="text-[11px] text-[#57534E] block">Amount</span>
                            <span className="font-mono font-bold tabular-nums text-[#15803D]">
                              Rs {dep.amount.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[11px] text-[#57534E] block">Gateway / TxID</span>
                            <span className="font-mono text-[11px] font-bold text-[#C2410C] truncate block">
                              {dep.gateway} &bull; {dep.transactionId}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                          {isSafeImageUrl(dep.screenshotUrl) ? (
                            <button
                              onClick={() => {
                                setSelectedProofTitle('Deposit Payment Receipt');
                                setSelectedProofImg(dep.screenshotUrl || null);
                              }}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] text-[#C2410C] border border-[#EFE2D1] flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Proof</span>
                            </button>
                          ) : (
                            <span className="text-xs text-[#57534E] italic">No receipt</span>
                          )}

                          {dep.status === 'pending' ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => adminApproveDeposit(dep.id)}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs shadow-sm active:scale-95"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => {
                                  setRejectDepositId(dep.id);
                                  setRejectionReason('Invalid transaction ID or mismatched amount');
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs active:scale-95"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#57534E] font-mono">
                              {dep.createdAt?.substring(0, 10)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[13.5px] text-[#374151]">
                        <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase tracking-wider font-jakarta font-bold text-xs border-b border-[#F7D9B9]">
                          <tr>
                            <th className="px-4 py-3.5">Investor</th>
                            <th className="px-4 py-3.5">Gateway &amp; TxID</th>
                            <th className="px-4 py-3.5">Amount</th>
                            <th className="px-4 py-3.5">Screenshot Proof</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5">Created</th>
                            <th className="px-4 py-3.5 text-right">Verification</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4E6D4]">
                          {filteredDeposits.map((dep) => (
                            <tr key={dep.id} className="hover:bg-[#FFF9F2] transition">
                              <td className="px-4 py-3.5">
                                <span className="font-bold text-[#111827] block">
                                  {dep.username || dep.userId}
                                </span>
                                <span className="text-xs text-[#57534E] font-mono">{dep.id}</span>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="font-bold text-[#111827] block">{dep.gateway}</span>
                                <span className="text-xs text-[#C2410C] font-mono font-semibold">
                                  {dep.transactionId}
                                </span>
                                {dep.planId && (
                                  <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9] text-[11px] font-bold">
                                    Plan:{' '}
                                    {plans.find((p) => p.id === dep.planId)?.name || 'Subscription'}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-[13.5px]">
                                Rs {dep.amount.toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5">
                                {isSafeImageUrl(dep.screenshotUrl) ? (
                                  <button
                                    onClick={() => {
                                      setSelectedProofTitle('Deposit Payment Receipt');
                                      setSelectedProofImg(dep.screenshotUrl || null);
                                    }}
                                    className="px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] text-[#C2410C] border border-[#EFE2D1] flex items-center gap-1.5 text-xs font-bold transition cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Receipt</span>
                                  </button>
                                ) : (
                                  <span className="text-xs text-[#57534E] italic">No receipt</span>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                    dep.status === 'approved'
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                      : dep.status === 'rejected'
                                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {dep.status}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-[#57534E] font-mono text-[11px]">
                                {dep.createdAt?.substring(0, 10)}
                              </td>
                              <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                                {dep.status === 'pending' ? (
                                  <>
                                    <button
                                      onClick={() => adminApproveDeposit(dep.id)}
                                      className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs shadow-sm transition cursor-pointer"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => {
                                        setRejectDepositId(dep.id);
                                        setRejectionReason(
                                          'Invalid transaction ID or mismatched amount'
                                        );
                                      }}
                                      className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs transition cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-[11px] text-[#57534E] font-medium">Done</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 17: WITHDRAWALS QUEUE                                                 */}
          {/* ========================================================================= */}
          {currentTab === 'WITHDRAWALS' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#EA580C] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <ArrowUpRight className="w-5 sm:w-6 h-5 sm:h-6" />
                    </div>
                    <div>
                      <h2 className="font-jakarta text-lg sm:text-xl font-extrabold text-[#111827]">
                        Withdrawals Approvals Queue
                      </h2>
                      <p className="text-[13px] text-[#374151]">
                        Direct payout transfers to investor Easypaisa, JazzCash, or bank accounts.
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#EA580C] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search username, account, gateway..."
                      value={searchWithdraw}
                      onChange={(e) => setSearchWithdraw(e.target.value)}
                      className="w-full min-h-[42px] pl-9 pr-3 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                </div>

                {/* Withdraw Filter Chips + Gateway + Date + Export */}
                <div className="space-y-3 pt-2 border-t border-[#F4E6D4]">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'ALL' as const, label: 'All Withdrawals', count: withdrawals.length },
                      {
                        id: 'TODAY' as const,
                        label: 'Today Requested',
                        count: todayWithdrawals.length,
                      },
                      {
                        id: 'TODAY_APPROVED' as const,
                        label: 'Today Approved',
                        count: todayApprovedWithdrawals.length,
                      },
                      {
                        id: 'PENDING' as const,
                        label: 'Pending',
                        count: pendingWithdrawals.length,
                      },
                      {
                        id: 'APPROVED' as const,
                        label: 'Approved',
                        count: withdrawals.filter((w) => w.status === 'approved').length,
                      },
                      {
                        id: 'REJECTED' as const,
                        label: 'Rejected',
                        count: withdrawals.filter((w) => w.status === 'rejected').length,
                      },
                    ].map((chip) => {
                      const active = withdrawFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setWithdrawFilter(chip.id)}
                          className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                            active
                              ? chip.id === 'TODAY' || chip.id === 'TODAY_APPROVED'
                                ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                                : 'bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white shadow-sm'
                              : 'bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] hover:bg-[#FFF3E6]'
                          }`}
                        >
                          {(chip.id === 'TODAY' || chip.id === 'TODAY_APPROVED') && (
                            <Calendar className="w-3.5 h-3.5" />
                          )}
                          <span>{chip.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono ${
                              active ? 'bg-white/25 text-white' : 'bg-[#FFF3E6] text-[#C2410C]'
                            }`}
                          >
                            {chip.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={withdrawGatewayFilter}
                        onChange={(e) => setWithdrawGatewayFilter(e.target.value)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-bold text-[#111827] focus:outline-none focus:border-[#EA580C]"
                        aria-label="Filter withdrawals by gateway"
                      >
                        <option value="ALL">All Gateways</option>
                        {withdrawGateways.map((gw) => (
                          <option key={gw} value={gw}>
                            {gw}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] min-h-[36px]">
                        <Calendar className="w-3.5 h-3.5 text-[#EA580C]" />
                        <input
                          type="date"
                          value={withdrawDateFilter}
                          onChange={(e) => setWithdrawDateFilter(e.target.value)}
                          className="text-xs font-mono text-[#111827] bg-transparent focus:outline-none"
                          aria-label="Filter withdrawals by date"
                        />
                        {withdrawDateFilter && (
                          <button
                            type="button"
                            onClick={() => setWithdrawDateFilter('')}
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {(withdrawFilter !== 'ALL' ||
                        withdrawGatewayFilter !== 'ALL' ||
                        withdrawDateFilter ||
                        searchWithdraw) && (
                        <button
                          type="button"
                          onClick={() => {
                            setWithdrawFilter('ALL');
                            setWithdrawGatewayFilter('ALL');
                            setWithdrawDateFilter('');
                            setSearchWithdraw('');
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] text-xs font-bold hover:bg-[#FFF3E6] cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="px-3 py-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs font-mono font-bold text-[#C2410C] tabular-nums">
                        Filtered ({filteredWithdrawals.length} ·{' '}
                        {new Set(filteredWithdrawals.map((w) => w.userId)).size} users):{' '}
                        {formatRs(filteredWithdrawals.reduce((sum, w) => sum + (w.amount || 0), 0))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          exportRowsToCsv(
                            `withdrawals-${withdrawFilter.toLowerCase()}-${toLocalDateKey()}.csv`,
                            [
                              'ID',
                              'User',
                              'Gateway',
                              'Account Name',
                              'Account Number',
                              'Amount',
                              'Status',
                              'Created',
                              'Reviewed',
                            ],
                            filteredWithdrawals.map((w) => [
                              w.id,
                              w.username || w.userId,
                              w.gateway,
                              w.accountName,
                              w.accountNumber,
                              w.amount,
                              w.status,
                              w.createdAt,
                              w.reviewedAt || '',
                            ])
                          )
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] border border-[#EFE2D1] text-[#C2410C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {filteredWithdrawals.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-[#EFE2D1] text-center space-y-2 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <ArrowUpRight className="w-8 h-8 text-[#EA580C] mx-auto opacity-70" />
                  <p className="text-sm font-bold text-[#111827]">
                    {withdrawFilter === 'TODAY'
                      ? 'No withdrawals requested today'
                      : 'No matching withdrawals found'}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    Try switching to All Withdrawals or clearing your search query.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile Cards View (< md) */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {filteredWithdrawals.map((wd) => {
                      const matchedSlips = getMatchedDepositSlips(wd);
                      const primarySlip = matchedSlips[0];
                      const slipWithImage = matchedSlips.find((s) =>
                        isSafeImageUrl(s.screenshotUrl)
                      );
                      return (
                        <div
                          key={wd.id}
                          className="p-4 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.06)] space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-bold text-[#111827] text-sm block">
                                {wd.username || wd.userId}
                              </span>
                              <span className="text-[11px] text-[#57534E] font-mono">{wd.id}</span>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                wd.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : wd.status === 'rejected'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {wd.status}
                            </span>
                          </div>

                          <div className="bg-[#FFF9F2] p-3 rounded-xl border border-[#EFE2D1] space-y-1.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-[#57534E]">Beneficiary:</span>
                              <span className="font-bold text-[#111827]">{wd.accountName}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[#57534E]">Gateway &amp; No:</span>
                              <span className="font-mono font-bold text-[#C2410C]">
                                {wd.gateway} &bull; {wd.accountNumber}
                              </span>
                            </div>
                            <div className="flex items-center justify-between pt-1.5 border-t border-[#F4E6D4]">
                              <span className="text-[#57534E]">Net Payout:</span>
                              <span className="font-mono font-bold tabular-nums text-[#15803D] text-sm">
                                Rs {wd.amount.toLocaleString()}
                              </span>
                            </div>
                          </div>

                          {/* Auto-Fetched Deposit Slip (Admin Only) */}
                          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#111827] inline-flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5 text-[#EA580C]" />
                                Attached Deposit Slip (Admin Only)
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white text-[#C2410C] border border-[#EFE2D1] text-[10px] font-bold">
                                {matchedSlips.length} slip{matchedSlips.length === 1 ? '' : 's'}
                              </span>
                            </div>
                            {primarySlip ? (
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-mono font-bold text-[#C2410C] truncate">
                                    TID: {primarySlip.transactionId || primarySlip.id}
                                  </div>
                                  <div className="text-[11px] text-[#374151]">
                                    {primarySlip.gateway} &bull; {formatRs(primarySlip.amount)} ({primarySlip.status})
                                  </div>
                                </div>
                                {slipWithImage && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedProofTitle(
                                        `Deposit Slip • ${slipWithImage.gateway} (${slipWithImage.transactionId || slipWithImage.id})`
                                      );
                                      setSelectedProofImg(slipWithImage.screenshotUrl || null);
                                    }}
                                    className="w-12 h-12 rounded-lg overflow-hidden border border-[#F7D9B9] bg-white shrink-0 cursor-pointer"
                                    aria-label="Preview deposit slip image"
                                  >
                                    <img
                                      src={slipWithImage.screenshotUrl}
                                      alt="Deposit slip thumbnail"
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                )}
                              </div>
                            ) : (
                              <p className="text-[11px] text-[#57534E] italic">
                                No deposit slip recorded yet for this account.
                              </p>
                            )}
                            <div className="flex items-center gap-2">
                              {slipWithImage && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedProofTitle(
                                      `Deposit Slip • ${slipWithImage.gateway} (${slipWithImage.transactionId || slipWithImage.id})`
                                    );
                                    setSelectedProofImg(slipWithImage.screenshotUrl || null);
                                  }}
                                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF3E6] hover:bg-[#FFE6CC] text-[#C2410C] border border-[#F7D9B9] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View Slip</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openWithdrawCheckModal(wd)}
                                className="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>
                                  {matchedSlips.length > 0
                                    ? `Check Deposit Slips (${matchedSlips.length})`
                                    : 'Check Deposit Records'}
                                </span>
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                            {isSafeImageUrl(wd.screenshotUrl) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedProofTitle('Legacy Withdrawal Attachment');
                                  setSelectedProofImg(wd.screenshotUrl || null);
                                }}
                                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] text-[#C2410C] border border-[#EFE2D1] flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>WD Attachment</span>
                              </button>
                            )}

                            {wd.status === 'pending' ? (
                              <div className="flex items-center gap-2 flex-1 justify-end">
                                <button
                                  onClick={() => adminApproveWithdraw(wd.id)}
                                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs shadow-sm active:scale-95 text-center"
                                >
                                  Disburse
                                </button>
                                <button
                                  onClick={() => adminRejectWithdraw(wd.id, 'Account detail mismatch')}
                                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs active:scale-95 text-center"
                                >
                                  Reject &amp; Refund
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-[#57534E] font-mono">
                                Settled on {wd.createdAt?.substring(0, 10)}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[13.5px] text-[#374151]">
                        <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase tracking-wider font-jakarta font-bold text-xs border-b border-[#F7D9B9]">
                          <tr>
                            <th className="px-4 py-3.5">Investor</th>
                            <th className="px-4 py-3.5">Receiving Account</th>
                            <th className="px-4 py-3.5">Gross Amount</th>
                            <th className="px-4 py-3.5">Net Payout</th>
                            <th className="px-4 py-3.5">Deposit Slip (Admin Only)</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5">Requested</th>
                            <th className="px-4 py-3.5 text-right">Approval Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4E6D4]">
                          {filteredWithdrawals.map((wd) => {
                            const matchedSlips = getMatchedDepositSlips(wd);
                            const primarySlip = matchedSlips[0];
                            const slipWithImage = matchedSlips.find((s) =>
                              isSafeImageUrl(s.screenshotUrl)
                            );
                            return (
                              <tr key={wd.id} className="hover:bg-[#FFF9F2] transition">
                                <td className="px-4 py-3.5">
                                  <span className="font-bold text-[#111827] block">
                                    {wd.username || wd.userId}
                                  </span>
                                  <span className="text-xs text-[#57534E] font-mono">{wd.id}</span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="font-bold text-[#111827] block">{wd.accountName}</span>
                                  <span className="text-xs text-[#C2410C] font-mono font-semibold">
                                    {wd.gateway} &bull; {wd.accountNumber}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-rose-600 text-[13.5px]">
                                  Rs {wd.amount.toLocaleString()}
                                </td>
                                <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-[13.5px]">
                                  Rs {wd.amount.toLocaleString()}
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="space-y-1.5">
                                    {primarySlip ? (
                                      <div className="text-[11px] leading-tight">
                                        <span className="font-mono font-bold text-[#111827] block">
                                          TID: {primarySlip.transactionId || primarySlip.id}
                                        </span>
                                        <span className="text-[#57534E]">
                                          {primarySlip.gateway} &bull; {formatRs(primarySlip.amount)} ({primarySlip.status})
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="text-[11px] text-[#78716C] italic block">
                                        No deposit slip
                                      </span>
                                    )}
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {slipWithImage && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setSelectedProofTitle(
                                              `Deposit Slip • ${slipWithImage.gateway} (${slipWithImage.transactionId || slipWithImage.id})`
                                            );
                                            setSelectedProofImg(slipWithImage.screenshotUrl || null);
                                          }}
                                          className="px-2.5 py-1 rounded-xl bg-[#FFF3E6] hover:bg-[#FFE6CC] text-[#C2410C] border border-[#F7D9B9] inline-flex items-center gap-1 text-[11px] font-bold transition cursor-pointer"
                                        >
                                          <Eye className="w-3.5 h-3.5" />
                                          <span>View Slip</span>
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => openWithdrawCheckModal(wd)}
                                        className="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 inline-flex items-center gap-1 text-[11px] font-bold transition cursor-pointer"
                                      >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>
                                          {matchedSlips.length > 0
                                            ? `All Slips (${matchedSlips.length})`
                                            : 'Check DB'}
                                        </span>
                                      </button>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                      wd.status === 'approved'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                        : wd.status === 'rejected'
                                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                                    }`}
                                  >
                                    {wd.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-[#57534E] font-mono text-[11px]">
                                  {wd.createdAt?.substring(0, 10)}
                                </td>
                                <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                                  {wd.status === 'pending' ? (
                                    <>
                                      <button
                                        onClick={() => adminApproveWithdraw(wd.id)}
                                        className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs shadow-sm transition cursor-pointer"
                                      >
                                        Disburse
                                      </button>
                                      <button
                                        onClick={() =>
                                          adminRejectWithdraw(wd.id, 'Account detail mismatch')
                                        }
                                        className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs transition cursor-pointer"
                                      >
                                        Reject &amp; Refund
                                      </button>
                                    </>
                                  ) : (
                                    <span className="text-[11px] text-[#57534E] font-medium">Settled</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 18: INVESTOR ACCOUNTS (PROFILE, BALANCE, PASSWORD, BLOCK, WD LOCK)    */}
          {/* ========================================================================= */}
          {currentTab === 'USERS' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex-shrink-0">
                      <Users className="w-5 sm:w-6 h-5 sm:h-6" />
                    </div>
                    <div>
                      <h2 className="font-jakarta text-lg sm:text-xl font-extrabold text-[#111827]">
                        Investor Member Registry
                      </h2>
                      <p className="text-[13px] text-[#374151]">
                        View full profiles, manage balances, change passwords, lock withdrawals, and block or unblock accounts.
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#EA580C] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search username, name, or mobile..."
                      value={searchUser}
                      onChange={(e) => setSearchUser(e.target.value)}
                      className="w-full min-h-[42px] pl-9 pr-3 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                </div>

                {/* Status & Analytics Segment Filter Bar */}
                <div className="space-y-3 pt-1 border-t border-[#F4E6D4]">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'ALL' as const, label: 'All Users', count: users.length },
                      {
                        id: 'PAID_USERS' as const,
                        label: 'Paid Users',
                        count: userSegments.paidUserIds.size,
                      },
                      {
                        id: 'ACTIVE' as const,
                        label: 'Active',
                        count: users.filter((u) => u.status === 'active').length,
                      },
                      {
                        id: 'BLOCKED' as const,
                        label: 'Blocked',
                        count: users.filter((u) => u.status === 'blocked').length,
                      },
                      {
                        id: 'WD_LOCKED' as const,
                        label: 'Withdraw Locked',
                        count: users.filter((u) => u.withdrawLocked).length,
                      },
                      {
                        id: 'TODAY_JOINED' as const,
                        label: 'Today Joined',
                        count: userSegments.periodJoinedUserIds.size,
                      },
                      {
                        id: 'PLAN_ACTIVE' as const,
                        label: 'Plan Active',
                        count: userSegments.activePlanUserIds.size,
                      },
                      {
                        id: 'TODAY_PLAN_BUYER' as const,
                        label: 'Today Plan Buyer',
                        count: userSegments.periodPlanBuyerIds.size,
                      },
                      {
                        id: 'INVESTED' as const,
                        label: 'Invested',
                        count: userSegments.investedUserIds.size,
                      },
                      {
                        id: 'WITHDRAWN' as const,
                        label: 'Withdrawn',
                        count: userSegments.withdrawnUserIds.size,
                      },
                      {
                        id: 'NOT_WITHDRAWN' as const,
                        label: 'Not Withdrawn',
                        count: userSegments.notWithdrawnUserIds.size,
                      },
                      {
                        id: 'REF_RECEIVERS' as const,
                        label: 'Referral Receivers',
                        count: userSegments.referralReceiverIds.size,
                      },
                    ].map((chip) => {
                      const active = userStatusFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setUserStatusFilter(chip.id)}
                          className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                              : 'bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] hover:bg-[#FFF3E6]'
                          }`}
                        >
                          <span>{chip.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono ${
                              active ? 'bg-white/25 text-white' : 'bg-[#FFF3E6] text-[#C2410C]'
                            }`}
                          >
                            {chip.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] min-h-[36px]">
                        <Calendar className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span className="text-[11px] font-semibold text-[#57534E]">Joined:</span>
                        <input
                          type="date"
                          value={userDateFilter}
                          onChange={(e) => setUserDateFilter(e.target.value)}
                          className="text-xs font-mono text-[#111827] bg-transparent focus:outline-none"
                          aria-label="Filter users by registration date"
                        />
                        {userDateFilter && (
                          <button
                            type="button"
                            onClick={() => setUserDateFilter('')}
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {(userStatusFilter !== 'ALL' || userDateFilter || searchUser) && (
                        <button
                          type="button"
                          onClick={() => {
                            setUserStatusFilter('ALL');
                            setUserDateFilter('');
                            setSearchUser('');
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] text-xs font-bold hover:bg-[#FFF3E6] cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#C2410C] px-2.5 py-1 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] tabular-nums">
                        Showing {filteredRegistryUsers.length} of {users.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          exportRowsToCsv(
                            `investors-${userStatusFilter.toLowerCase()}-${toLocalDateKey()}.csv`,
                            [
                              'Username',
                              'Name',
                              'Mobile',
                              'Email',
                              'Balance',
                              'Total Deposit',
                              'Total Withdraw',
                              'Team Commission',
                              'Sponsor',
                              'Status',
                              'Withdraw Locked',
                              'Joined',
                            ],
                            filteredRegistryUsers.map((u) => [
                              u.username,
                              `${u.firstName || ''} ${u.lastName || ''}`.trim(),
                              u.mobile,
                              u.email,
                              u.balance || 0,
                              u.totalDeposit || 0,
                              u.totalWithdraw || 0,
                              u.teamCommission || 0,
                              u.referralBy || 'Direct',
                              u.status,
                              u.withdrawLocked ? 'Yes' : 'No',
                              u.createdAt,
                            ])
                          )
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] border border-[#EFE2D1] text-[#C2410C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {filteredRegistryUsers.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-[#EFE2D1] text-center space-y-2 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <Users className="w-8 h-8 text-[#EA580C] mx-auto opacity-70" />
                  <p className="text-sm font-bold text-[#111827]">No matching investors found</p>
                  <p className="text-xs text-[#57534E]">
                    Try clearing the search query or switching the status filter above.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile Cards View (< md) */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {filteredRegistryUsers.map((usr) => (
                      <div
                        key={usr.id}
                        className="p-4 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.06)] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#111827] text-sm block">
                              @{usr.username}
                            </span>
                            <span className="text-[11px] text-[#57534E] font-mono">{usr.id}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                usr.withdrawLocked
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9]'
                              }`}
                            >
                              {usr.withdrawLocked ? 'Withdraw Locked' : 'Withdraw Open'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                usr.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}
                            >
                              {usr.status}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs bg-[#FFF9F2] p-3 rounded-xl border border-[#EFE2D1]">
                          <div>
                            <span className="text-[11px] text-[#57534E] block">Wallet Balance</span>
                            <span className="font-mono font-bold tabular-nums text-[#15803D]">
                              Rs {(usr.balance || 0).toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[11px] text-[#57534E] block">Contact</span>
                            <span className="text-[#111827] font-semibold truncate block">
                              {usr.mobile || usr.email}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] text-[#C2410C] font-mono font-bold block">
                            Ref: {usr.referralBy || 'Direct'}
                          </span>

                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setProfileModalUser(usr)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Profile</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setBalanceModalUser(usr);
                                setBalanceType('add');
                                setBalanceAmount('');
                                setBalanceNote('');
                              }}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#F97316] to-[#C2410C] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
                            >
                              <Wallet className="w-3.5 h-3.5" />
                              <span>Manage Balance</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPasswordModalUser(usr);
                                setNewPasswordInput('');
                                setConfirmPasswordInput('');
                                setShowNewUserPwd(false);
                              }}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#292524] to-[#1C1917] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>Change Password</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => adminToggleUserStatus(usr.id)}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs ${
                                usr.status === 'active'
                                  ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C]'
                                  : 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                              }`}
                            >
                              {usr.status === 'active' ? (
                                <Ban className="w-3.5 h-3.5" />
                              ) : (
                                <ShieldCheck className="w-3.5 h-3.5" />
                              )}
                              <span>{usr.status === 'active' ? 'Block User' : 'Unblock User'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => adminToggleUserWithdrawLock(usr.id)}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs ${
                                usr.withdrawLocked
                                  ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                                  : 'bg-gradient-to-b from-[#FB923C] to-[#EA580C]'
                              }`}
                            >
                              {usr.withdrawLocked ? (
                                <Unlock className="w-3.5 h-3.5" />
                              ) : (
                                <Lock className="w-3.5 h-3.5" />
                              )}
                              <span>{usr.withdrawLocked ? 'Unlock WD' : 'Lock WD'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditRefUser(usr);
                                setNewRefInput(usr.referralBy || '');
                              }}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFF3E6] hover:bg-[#FFE6CC] text-[#C2410C] border border-[#F7D9B9] text-xs font-bold active:scale-95"
                            >
                              Edit Sponsor
                            </button>
                            <button
                              type="button"
                              onClick={() => adminLoginAsUser(usr.id)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#D97706] to-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Login As</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[13.5px] text-[#374151]">
                        <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase tracking-wider font-jakarta font-bold text-xs border-b border-[#F7D9B9]">
                          <tr>
                            <th className="px-4 py-3.5">Member</th>
                            <th className="px-4 py-3.5">Contact</th>
                            <th className="px-4 py-3.5">Wallet Balance</th>
                            <th className="px-4 py-3.5">Referral By</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5 text-right">Account Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4E6D4]">
                          {filteredRegistryUsers.map((usr) => (
                            <tr key={usr.id} className="hover:bg-[#FFF9F2] transition">
                              <td className="px-4 py-3.5">
                                <div className="font-bold text-[#111827] text-[13.5px]">
                                  @{usr.username}
                                </div>
                                <span className="text-xs text-[#57534E] font-mono">
                                  {usr.firstName || usr.lastName
                                    ? `${usr.firstName} ${usr.lastName}`.trim()
                                    : usr.id}
                                </span>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="text-[#111827] font-medium block">
                                  {usr.mobile || usr.email}
                                </span>
                                {usr.email && usr.mobile && (
                                  <span className="text-xs text-[#57534E] font-mono">
                                    {usr.email}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-[13.5px] whitespace-nowrap">
                                Rs {(usr.balance || 0).toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold text-[13px] text-[#C2410C]">
                                {usr.referralBy || 'Direct'}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                      usr.status === 'active'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                        : 'bg-rose-100 text-rose-800 border border-rose-200'
                                    }`}
                                  >
                                    {usr.status}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                      usr.withdrawLocked
                                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                        : 'bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9]'
                                    }`}
                                  >
                                    {usr.withdrawLocked ? 'WD Locked' : 'WD Open'}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center justify-end gap-1.5 flex-wrap min-w-[300px]">
                                  <button
                                    type="button"
                                    onClick={() => setProfileModalUser(usr)}
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
                                    title="View full investor profile"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Profile</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBalanceModalUser(usr);
                                      setBalanceType('add');
                                      setBalanceAmount('');
                                      setBalanceNote('');
                                    }}
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#F97316] to-[#C2410C] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
                                    title="Credit, deduct, or set exact balance"
                                  >
                                    <Wallet className="w-3.5 h-3.5" />
                                    <span>Balance</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPasswordModalUser(usr);
                                      setNewPasswordInput('');
                                      setConfirmPasswordInput('');
                                      setShowNewUserPwd(false);
                                    }}
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#292524] to-[#1C1917] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
                                    title="Change user login password"
                                  >
                                    <KeyRound className="w-3.5 h-3.5" />
                                    <span>Password</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => adminToggleUserStatus(usr.id)}
                                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold text-white transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer ${
                                      usr.status === 'active'
                                        ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C]'
                                        : 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                                    }`}
                                    title={
                                      usr.status === 'active'
                                        ? 'Block this user account'
                                        : 'Unblock this user account'
                                    }
                                  >
                                    {usr.status === 'active' ? (
                                      <Ban className="w-3.5 h-3.5" />
                                    ) : (
                                      <ShieldCheck className="w-3.5 h-3.5" />
                                    )}
                                    <span>{usr.status === 'active' ? 'Block' : 'Unblock'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => adminToggleUserWithdrawLock(usr.id)}
                                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold text-white transition inline-flex items-center gap-1 shadow-xs cursor-pointer ${
                                      usr.withdrawLocked
                                        ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                                        : 'bg-gradient-to-b from-[#FB923C] to-[#EA580C]'
                                    }`}
                                    title={
                                      usr.withdrawLocked
                                        ? 'Unlock user withdrawals'
                                        : 'Lock user withdrawals'
                                    }
                                  >
                                    {usr.withdrawLocked ? (
                                      <Unlock className="w-3.5 h-3.5" />
                                    ) : (
                                      <Lock className="w-3.5 h-3.5" />
                                    )}
                                    <span>{usr.withdrawLocked ? 'Unlock WD' : 'Lock WD'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditRefUser(usr);
                                      setNewRefInput(usr.referralBy || '');
                                    }}
                                    className="px-2.5 py-1.5 rounded-xl bg-[#FFF3E6] hover:bg-[#FFE6CC] text-[#C2410C] border border-[#F7D9B9] text-xs font-bold transition cursor-pointer"
                                    title="Edit Referral Sponsor"
                                  >
                                    Sponsor
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => adminLoginAsUser(usr.id)}
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#D97706] to-[#B45309] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
                                    title="Login as this investor"
                                  >
                                    <UserCheck className="w-3.5 h-3.5" />
                                    <span>Login As</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 19: TRANSACTIONS LEDGER                                               */}
          {/* ========================================================================= */}
          {currentTab === 'TRANSACTIONS' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex-shrink-0">
                      <History className="w-5 sm:w-6 h-5 sm:h-6" />
                    </div>
                    <div>
                      <h2 className="font-jakarta text-lg sm:text-xl font-extrabold text-[#111827]">
                        Platform Audit Ledger
                      </h2>
                      <p className="text-[13px] text-[#374151]">
                        Immutable financial logs covering deposits, withdrawals, plan buys, referral commissions &amp; adjustments.
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#EA580C] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search username, TxID, log..."
                      value={searchTx}
                      onChange={(e) => setSearchTx(e.target.value)}
                      className="w-full min-h-[42px] pl-9 pr-3 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                </div>

                {/* Type Filter Chips + Date + Export */}
                <div className="space-y-3 pt-2 border-t border-[#F4E6D4]">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'ALL' as const, label: 'All Types', count: transactions.length },
                      {
                        id: 'deposit' as const,
                        label: 'Deposits',
                        count: transactions.filter((t) => t.type === 'deposit').length,
                      },
                      {
                        id: 'withdraw' as const,
                        label: 'Withdrawals',
                        count: transactions.filter((t) => t.type === 'withdraw').length,
                      },
                      {
                        id: 'plan_buy' as const,
                        label: 'Plan Buys',
                        count: transactions.filter((t) => t.type === 'plan_buy').length,
                      },
                      {
                        id: 'referral_bonus' as const,
                        label: 'Referral Bonus',
                        count: transactions.filter((t) => t.type === 'referral_bonus').length,
                      },
                      {
                        id: 'task_earning' as const,
                        label: 'ROI / Earnings',
                        count: transactions.filter((t) => t.type === 'task_earning').length,
                      },
                      {
                        id: 'admin_adjustment' as const,
                        label: 'Admin Adjust',
                        count: transactions.filter((t) => t.type === 'admin_adjustment').length,
                      },
                    ].map((chip) => {
                      const active = txTypeFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setTxTypeFilter(chip.id)}
                          className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                              : 'bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] hover:bg-[#FFF3E6]'
                          }`}
                        >
                          <span>{chip.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono ${
                              active ? 'bg-white/25 text-white' : 'bg-[#FFF3E6] text-[#C2410C]'
                            }`}
                          >
                            {chip.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTxTodayOnly((prev) => !prev);
                          setTxDateFilter('');
                        }}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                          txTodayOnly
                            ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                            : 'bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] hover:bg-[#FFF3E6]'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Today Only</span>
                      </button>

                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] min-h-[36px]">
                        <Calendar className="w-3.5 h-3.5 text-[#EA580C]" />
                        <input
                          type="date"
                          value={txDateFilter}
                          onChange={(e) => {
                            setTxDateFilter(e.target.value);
                            if (e.target.value) setTxTodayOnly(false);
                          }}
                          className="text-xs font-mono text-[#111827] bg-transparent focus:outline-none"
                          aria-label="Filter transactions by date"
                        />
                        {txDateFilter && (
                          <button
                            type="button"
                            onClick={() => setTxDateFilter('')}
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {(txTypeFilter !== 'ALL' || txTodayOnly || txDateFilter || searchTx) && (
                        <button
                          type="button"
                          onClick={() => {
                            setTxTypeFilter('ALL');
                            setTxTodayOnly(false);
                            setTxDateFilter('');
                            setSearchTx('');
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] text-[#C2410C] border border-[#EFE2D1] text-xs font-bold hover:bg-[#FFF3E6] cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="px-3 py-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs font-mono font-bold text-[#15803D] tabular-nums">
                        Filtered ({filteredTransactions.length}):{' '}
                        {formatRs(filteredTransactions.reduce((sum, t) => sum + (t.amount || 0), 0))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          exportRowsToCsv(
                            `ledger-${txTypeFilter.toLowerCase()}-${toLocalDateKey()}.csv`,
                            ['TxID', 'User', 'Type', 'Amount', 'Status', 'Description', 'Date'],
                            filteredTransactions.map((t) => [
                              t.id,
                              t.username || t.userId,
                              t.type,
                              t.amount,
                              t.status,
                              t.description,
                              t.createdAt,
                            ])
                          )
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] border border-[#EFE2D1] text-[#C2410C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-[#EFE2D1] text-center space-y-2 shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
                  <History className="w-8 h-8 text-[#EA580C] mx-auto opacity-70" />
                  <p className="text-sm font-bold text-[#111827]">No matching ledger transactions</p>
                  <p className="text-xs text-[#57534E]">
                    Try clearing the search input or switching the transaction type filter above.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile Cards View (< md) */}
                  <div className="grid grid-cols-1 gap-2.5 md:hidden">
                    {filteredTransactions.slice(0, 100).map((tx) => (
                      <div
                        key={tx.id}
                        className="p-3.5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_16px_rgba(234,88,12,0.05)] space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold text-[#C2410C]">
                            {tx.id}
                          </span>
                          <span className="font-mono text-[11px] font-bold uppercase text-[#C2410C] bg-[#FFF3E6] px-2 py-0.5 rounded-full border border-[#F7D9B9]">
                            {tx.type}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#111827]">
                            {tx.username || tx.userId}
                          </span>
                          <span className="font-mono font-bold tabular-nums text-[#15803D] text-xs">
                            Rs {(tx.amount || 0).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-[#374151] leading-relaxed">{tx.description}</p>
                        <div className="text-[11px] text-[#57534E] font-mono text-right">
                          {tx.createdAt?.replace('T', ' ').substring(0, 16)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[13.5px] text-[#374151]">
                        <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase tracking-wider font-jakarta font-bold text-xs border-b border-[#F7D9B9]">
                          <tr>
                            <th className="px-4 py-3.5">TxID</th>
                            <th className="px-4 py-3.5">Account</th>
                            <th className="px-4 py-3.5">Type</th>
                            <th className="px-4 py-3.5">Description</th>
                            <th className="px-4 py-3.5">Amount</th>
                            <th className="px-4 py-3.5">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4E6D4]">
                          {filteredTransactions.slice(0, 200).map((tx) => (
                            <tr key={tx.id} className="hover:bg-[#FFF9F2] transition">
                              <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#C2410C]">
                                {tx.id}
                              </td>
                              <td className="px-4 py-3.5 font-bold text-[#111827]">
                                {tx.username || tx.userId}
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="font-mono text-[11px] font-bold uppercase text-[#C2410C] bg-[#FFF3E6] px-2 py-0.5 rounded-full border border-[#F7D9B9]">
                                  {tx.type}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-[13px] text-[#374151]">{tx.description}</td>
                              <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D]">
                                Rs {(tx.amount || 0).toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5 text-[#57534E] font-mono text-xs">
                                {tx.createdAt?.replace('T', ' ').substring(0, 16)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Floating Back to Top Button */}
          {showScrollTop && (
            <button
              id="btn-admin-scroll-top"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold shadow-[0_10px_25px_rgba(234,88,12,0.38)] hover:brightness-105 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* GLOBAL MODALS                                                             */}
      {/* ========================================================================= */}

      <DistributeProfitModal
        isOpen={showDistributeModal}
        onClose={() => setShowDistributeModal(false)}
      />

      {/* Receipt Screenshot Modal */}
      {selectedProofImg && isSafeImageUrl(selectedProofImg) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/55 backdrop-blur-sm">
          <div className="relative max-w-lg w-full bg-white rounded-2xl p-5 border border-[#EFE2D1] shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <button
              onClick={() => setSelectedProofImg(null)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-jakarta text-sm font-bold text-[#111827] mb-3">
              {selectedProofTitle}
            </h3>
            <div className="rounded-xl overflow-hidden bg-[#FFF9F2] border border-[#EFE2D1] max-h-[70vh] flex items-center justify-center">
              <img
                src={selectedProofImg}
                alt={selectedProofTitle}
                className="w-full object-contain max-h-[70vh]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Admin-Only Withdrawal & Auto-Fetched Deposit Slip Verification Modal */}
      {isAdminAuthenticated && inspectWithdraw && (() => {
        const matchedUser = users.find((u) => u.id === inspectWithdraw.userId);
        const modalSlips = getMatchedDepositSlips(inspectWithdraw, cloudDepositSlips);
        const approvedSlipsTotal = modalSlips
          .filter((s) => s.status === 'approved')
          .reduce((sum, s) => sum + (s.amount || 0), 0);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#110B07]/60 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-[#EFE2D1] text-[#111827] shadow-[0_24px_60px_rgba(234,88,12,0.22)] overflow-hidden">
              {/* Header */}
              <div className="px-5 py-4 bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] text-white flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-jakarta text-base font-extrabold">
                      Withdrawal Verification &amp; Deposit Slips
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-100 border border-amber-200/35 text-[10px] font-bold uppercase tracking-wide">
                      Admin Only &bull; Auto-Fetched
                    </span>
                  </div>
                  <p className="text-xs text-white/85 mt-0.5 font-mono">
                    {inspectWithdraw.username || inspectWithdraw.userId} &bull; Request {inspectWithdraw.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectWithdraw(null)}
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  aria-label="Close deposit slip verification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
                {/* Withdrawal Summary */}
                <div className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[11px] text-[#57534E] block">Withdraw Amount</span>
                    <span className="font-mono font-extrabold text-rose-600 text-sm tabular-nums">
                      {formatRs(inspectWithdraw.amount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#57534E] block">Receiving Account</span>
                    <span className="font-bold text-[#111827] block truncate">
                      {inspectWithdraw.accountName}
                    </span>
                    <span className="font-mono text-[11px] text-[#C2410C]">
                      {inspectWithdraw.gateway} &bull; {inspectWithdraw.accountNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#57534E] block">Wallet Balance</span>
                    <span className="font-mono font-bold text-[#111827] tabular-nums">
                      {formatRs(matchedUser?.balance || 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#57534E] block">Approved Deposits</span>
                    <span className="font-mono font-bold text-[#15803D] tabular-nums">
                      {formatRs(approvedSlipsTotal || matchedUser?.totalDeposit || 0)}
                    </span>
                  </div>
                </div>

                {/* User's Attached Withdrawal Screenshot (if provided) */}
                {isSafeImageUrl(inspectWithdraw.screenshotUrl) && (
                  <div className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#111827] flex items-center gap-1.5">
                        <Receipt className="w-4 h-4 text-[#EA580C]" />
                        Attached Withdrawal Screenshot
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProofTitle('Withdrawal Verification Screenshot');
                          setSelectedProofImg(inspectWithdraw.screenshotUrl || null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#EFE2D1] hover:bg-[#FFF3E6] text-[#C2410C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> Zoom
                      </button>
                    </div>
                    <div className="rounded-lg overflow-hidden bg-white border border-[#EFE2D1] max-h-44 flex items-center justify-center">
                      <img
                        src={inspectWithdraw.screenshotUrl}
                        alt="Withdrawal Screenshot"
                        className="w-full max-h-44 object-contain"
                      />
                    </div>
                  </div>
                )}

                {/* Auto-Fetched Deposit Transaction Slips */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-jakarta text-sm font-extrabold text-[#111827] flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#EA580C]" />
                        Auto-Fetched Deposit Transaction Slips ({modalSlips.length})
                      </h4>
                      <p className="text-[11px] text-[#57534E]">
                        Automatically matched from this investor&apos;s deposit history &mdash; visible strictly to admins.
                      </p>
                    </div>
                    {loadingDepositSlips && (
                      <span className="px-2.5 py-1 rounded-full bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9] text-[11px] font-bold inline-flex items-center gap-1.5">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        Syncing database...
                      </span>
                    )}
                  </div>

                  {modalSlips.length === 0 ? (
                    <div className="p-6 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-center space-y-1">
                      <p className="text-xs font-bold text-[#111827]">
                        No deposit transaction slips found for this investor
                      </p>
                      <p className="text-[11px] text-[#57534E]">
                        This user has no recorded manual deposit slips (earnings may come from referrals or admin credits).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {modalSlips.map((slip) => {
                        const linkedPlan = slip.planId
                          ? plans.find((p) => p.id === slip.planId)
                          : undefined;
                        return (
                          <div
                            key={slip.id}
                            className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9] text-[11px] font-bold">
                                  {slip.gateway}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    slip.status === 'approved'
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                      : slip.status === 'rejected'
                                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {slip.status}
                                </span>
                                {linkedPlan && (
                                  <span className="text-[11px] font-semibold text-[#374151]">
                                    Plan: {linkedPlan.name}
                                  </span>
                                )}
                              </div>
                              <span className="font-mono font-extrabold text-sm text-[#15803D] tabular-nums">
                                {formatRs(slip.amount)}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white px-3 py-2 rounded-lg border border-[#EFE2D1]">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-[11px] font-bold text-[#57534E]">TRX / TID:</span>
                                <span className="font-mono font-bold text-[#111827] truncate">
                                  {slip.transactionId || 'N/A'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-mono text-[#57534E]">
                                  {slip.createdAt?.replace('T', ' ').substring(0, 16)}
                                </span>
                                {slip.transactionId && (
                                  <button
                                    type="button"
                                    onClick={() => copyAdminText(slip.transactionId, 'Transaction ID')}
                                    className="px-2 py-1 rounded-md bg-[#FFF9F2] hover:bg-[#FFF3E6] border border-[#EFE2D1] text-[#C2410C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Copy className="w-3 h-3" /> Copy
                                  </button>
                                )}
                              </div>
                            </div>

                            {isSafeImageUrl(slip.screenshotUrl) ? (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-[#374151]">
                                    Deposit Slip Image
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedProofTitle(
                                        `Deposit Slip • ${slip.gateway} (${slip.transactionId || slip.id})`
                                      );
                                      setSelectedProofImg(slip.screenshotUrl || null);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-white border border-[#EFE2D1] hover:bg-[#FFF3E6] text-[#C2410C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Eye className="w-3 h-3" /> Zoom Full Slip
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedProofTitle(
                                      `Deposit Slip • ${slip.gateway} (${slip.transactionId || slip.id})`
                                    );
                                    setSelectedProofImg(slip.screenshotUrl || null);
                                  }}
                                  className="w-full rounded-lg overflow-hidden bg-white border border-[#EFE2D1] max-h-56 flex items-center justify-center cursor-pointer hover:border-[#EA580C] transition"
                                >
                                  <img
                                    src={slip.screenshotUrl}
                                    alt={`Deposit slip ${slip.transactionId}`}
                                    className="w-full max-h-56 object-contain"
                                  />
                                </button>
                              </div>
                            ) : (
                              <div className="px-3 py-2 rounded-lg bg-white border border-dashed border-[#E3CCA9] text-[11px] text-[#57534E] italic">
                                No receipt image attached to this deposit record.
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-3.5 bg-[#FFF9F2] border-t border-[#EFE2D1] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setInspectWithdraw(null)}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white border border-[#EFE2D1] text-[#C2410C] text-xs font-bold hover:bg-[#FFF3E6] cursor-pointer"
                >
                  Close
                </button>
                {inspectWithdraw.status === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        adminRejectWithdraw(
                          inspectWithdraw.id,
                          'Deposit / account verification mismatch'
                        );
                        setInspectWithdraw(null);
                      }}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Reject &amp; Refund
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        adminApproveWithdraw(inspectWithdraw.id);
                        setInspectWithdraw(null);
                      }}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white text-xs font-bold shadow-sm cursor-pointer"
                    >
                      Approve &amp; Disburse
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Rejection Reason Modal */}
      {rejectDepositId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <button
              onClick={() => setRejectDepositId(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#111827] mb-1">
              Reject Deposit Request
            </h3>
            <p className="text-xs text-[#374151] mb-4">
              State the specific reason provided to the investor.
            </p>

            <div className="space-y-3">
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Transaction ID already claimed or payment screenshot unreadable..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs text-[#111827] focus:outline-none focus:border-[#EA580C]"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectDepositId(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs font-bold text-[#C2410C]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    adminRejectDeposit(rejectDepositId, rejectionReason);
                    setRejectDepositId(null);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs shadow-md"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage User Balance Modal */}
      {activeBalanceUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <button
              type="button"
              onClick={() => setBalanceModalUser(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F97316] to-[#C2410C] text-white flex items-center justify-center shadow-sm">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-jakarta text-base font-bold text-[#111827]">
                  Manage Balance: @{activeBalanceUser.username}
                </h3>
                <p className="text-xs text-[#374151]">
                  Current Balance:{' '}
                  <span className="font-mono text-[#15803D] font-bold">
                    Rs {(activeBalanceUser.balance || 0).toLocaleString()}
                  </span>
                </p>
              </div>
            </div>

            <form onSubmit={handleAdjustBalance} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setBalanceType('add')}
                  className={`min-h-[40px] py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    balanceType === 'add'
                      ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white border-transparent shadow-sm'
                      : 'bg-[#FFF9F2] text-[#374151] border-[#EFE2D1]'
                  }`}
                >
                  + Add
                </button>
                <button
                  type="button"
                  onClick={() => setBalanceType('deduct')}
                  className={`min-h-[40px] py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    balanceType === 'deduct'
                      ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white border-transparent shadow-sm'
                      : 'bg-[#FFF9F2] text-[#374151] border-[#EFE2D1]'
                  }`}
                >
                  - Deduct
                </button>
                <button
                  type="button"
                  onClick={() => setBalanceType('set')}
                  className={`min-h-[40px] py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    balanceType === 'set'
                      ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white border-transparent shadow-sm'
                      : 'bg-[#FFF9F2] text-[#374151] border-[#EFE2D1]'
                  }`}
                >
                  = Set Exact
                </button>
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  {balanceType === 'set' ? 'New Exact Balance (PKR)' : 'Amount (PKR)'}
                </label>
                <input
                  type="number"
                  required
                  min={balanceType === 'set' ? 0 : 1}
                  step="any"
                  placeholder={balanceType === 'set' ? 'e.g. 12500' : 'e.g. 5000'}
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              {balanceAmount !== '' && !isNaN(parseFloat(balanceAmount)) && (
                <div className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] flex items-center justify-between text-xs">
                  <span className="text-[#374151] font-semibold">Resulting Balance</span>
                  <span className="font-mono font-bold tabular-nums text-[#C2410C]">
                    Rs{' '}
                    {(balanceType === 'set'
                      ? Math.max(0, parseFloat(balanceAmount))
                      : balanceType === 'add'
                      ? (activeBalanceUser.balance || 0) + Math.max(0, parseFloat(balanceAmount))
                      : Math.max(0, (activeBalanceUser.balance || 0) - Math.max(0, parseFloat(balanceAmount)))
                    ).toLocaleString()}
                  </span>
                </div>
              )}

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Audit Log Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g. Leader referral incentive adjustment"
                  value={balanceNote}
                  onChange={(e) => setBalanceNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBalanceModalUser(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs font-bold text-[#C2410C] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold text-xs shadow-[0_6px_16px_rgba(234,88,12,0.28)] cursor-pointer"
                >
                  Apply Balance Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View User Profile Modal */}
      {inspectedUser && (() => {
        const userOwnedPlans = userPlans.filter((p) => p.userId === inspectedUser.id);
        const userRecentTx = transactions.filter((t) => t.userId === inspectedUser.id).slice(0, 6);
        const fullName =
          `${inspectedUser.firstName || ''} ${inspectedUser.lastName || ''}`.trim() ||
          inspectedUser.username;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#110B07]/55 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#EFE2D1] p-5 sm:p-6 text-[#111827] relative shadow-[0_24px_60px_rgba(234,88,12,0.20)] space-y-5">
              <button
                type="button"
                onClick={() => setProfileModalUser(null)}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pr-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex-shrink-0">
                  <UserIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-jakarta text-lg font-extrabold text-[#111827] truncate">
                      {fullName}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        inspectedUser.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}
                    >
                      {inspectedUser.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        inspectedUser.withdrawLocked
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9]'
                      }`}
                    >
                      {inspectedUser.withdrawLocked ? 'Withdraw Locked' : 'Withdraw Open'}
                    </span>
                  </div>
                  <p className="text-xs text-[#374151] font-mono mt-0.5">
                    @{inspectedUser.username} &bull; {inspectedUser.id}
                  </p>
                </div>
              </div>

              {/* Financial & Team Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    label: 'Available Balance',
                    value: `Rs ${(inspectedUser.balance || 0).toLocaleString()}`,
                    accent: 'text-[#15803D]',
                  },
                  {
                    label: 'Total Deposits',
                    value: `Rs ${(inspectedUser.totalDeposit || 0).toLocaleString()}`,
                    accent: 'text-[#C2410C]',
                  },
                  {
                    label: 'Total Withdrawals',
                    value: `Rs ${(inspectedUser.totalWithdraw || 0).toLocaleString()}`,
                    accent: 'text-[#EA580C]',
                  },
                  {
                    label: 'Total Invested',
                    value: `Rs ${(inspectedUser.totalInvested || 0).toLocaleString()}`,
                    accent: 'text-[#111827]',
                  },
                  {
                    label: 'Team Members',
                    value: `${inspectedUser.teamCount || 0} Users`,
                    accent: 'text-[#374151]',
                  },
                  {
                    label: 'Team Commission',
                    value: `Rs ${(inspectedUser.teamCommission || 0).toLocaleString()}`,
                    accent: 'text-[#C2410C]',
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1]"
                  >
                    <span className="text-[11px] font-bold uppercase text-[#57534E] block">
                      {metric.label}
                    </span>
                    <span
                      className={`font-mono font-bold tabular-nums text-sm mt-0.5 block ${metric.accent}`}
                    >
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Account Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-[#FFF9F2] p-3.5 rounded-xl border border-[#EFE2D1]">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#EA580C] flex-shrink-0" />
                  <span className="text-[#57534E]">Mobile:</span>
                  <span className="font-mono font-bold text-[#111827] truncate">
                    {inspectedUser.mobile || 'Not provided'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#EA580C] flex-shrink-0" />
                  <span className="text-[#57534E]">Email:</span>
                  <span className="font-mono text-[#111827] truncate">
                    {inspectedUser.email || 'Not provided'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#EA580C] flex-shrink-0" />
                  <span className="text-[#57534E]">Country / Sponsor:</span>
                  <span className="font-semibold text-[#111827] truncate">
                    {inspectedUser.country || 'Pakistan'} &bull;{' '}
                    <span className="text-[#C2410C] font-mono">
                      {inspectedUser.referralBy || 'Direct'}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#EA580C] flex-shrink-0" />
                  <span className="text-[#57534E]">Joined:</span>
                  <span className="font-mono text-[#111827]">
                    {inspectedUser.createdAt?.replace('T', ' ').substring(0, 16) || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Quick Admin Controls */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#C2410C] tracking-wider block">
                  Account Management Actions
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBalanceModalUser(inspectedUser);
                      setBalanceType('add');
                      setBalanceAmount('');
                      setBalanceNote('');
                    }}
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#C2410C] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    <span>Manage Balance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordModalUser(inspectedUser);
                      setNewPasswordInput('');
                      setConfirmPasswordInput('');
                      setShowNewUserPwd(false);
                    }}
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#292524] to-[#1C1917] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Change Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => adminToggleUserStatus(inspectedUser.id)}
                    className={`min-h-[38px] px-3.5 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer ${
                      inspectedUser.status === 'active'
                        ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C]'
                        : 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                    }`}
                  >
                    {inspectedUser.status === 'active' ? (
                      <Ban className="w-3.5 h-3.5" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    )}
                    <span>{inspectedUser.status === 'active' ? 'Block User' : 'Unblock User'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => adminToggleUserWithdrawLock(inspectedUser.id)}
                    className={`min-h-[38px] px-3.5 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer ${
                      inspectedUser.withdrawLocked
                        ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                        : 'bg-gradient-to-b from-[#FB923C] to-[#EA580C]'
                    }`}
                  >
                    {inspectedUser.withdrawLocked ? (
                      <Unlock className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {inspectedUser.withdrawLocked ? 'Unlock Withdraw' : 'Lock Withdraw'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditRefUser(inspectedUser);
                      setNewRefInput(inspectedUser.referralBy || '');
                    }}
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#FFF3E6] hover:bg-[#FFE6CC] text-[#C2410C] border border-[#F7D9B9] text-xs font-bold cursor-pointer"
                  >
                    Edit Sponsor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileModalUser(null);
                      adminLoginAsUser(inspectedUser.id);
                    }}
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#D97706] to-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Login As</span>
                  </button>
                </div>
              </div>

              {/* Active / Completed Investment Plans */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-[#C2410C] tracking-wider">
                    Investment Plans ({userOwnedPlans.length})
                  </span>
                </div>
                {userOwnedPlans.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs text-[#57534E]">
                    No active or completed plans for this investor yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {userOwnedPlans.map((pl) => (
                      <div
                        key={pl.id}
                        className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#111827] truncate">{pl.planName}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                              pl.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-800'
                            }`}
                          >
                            {pl.status}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#374151] font-mono">
                          <span>Rs {pl.price.toLocaleString()}</span>
                          <span>+Rs {pl.dailyEarning.toLocaleString()}/day</span>
                        </div>
                        <div className="text-[11px] text-[#C2410C] font-mono">
                          Progress: {pl.daysPassed}/{pl.durationDays} days &bull; Earned Rs{' '}
                          {(pl.earnedSoFar || 0).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Transactions */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#C2410C] tracking-wider block">
                  Recent Transactions ({userRecentTx.length})
                </span>
                {userRecentTx.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs text-[#57534E]">
                    No transaction logs recorded for this investor.
                  </div>
                ) : (
                  <div className="divide-y divide-[#F4E6D4] rounded-xl border border-[#EFE2D1] overflow-hidden">
                    {userRecentTx.map((tx) => (
                      <div
                        key={tx.id}
                        className="p-2.5 bg-white flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-[#111827] block truncate">
                            {tx.description}
                          </span>
                          <span className="text-[11px] text-[#57534E] font-mono uppercase">
                            {tx.type} &bull; {tx.createdAt?.replace('T', ' ').substring(0, 16)}
                          </span>
                        </div>
                        <span className="font-mono font-bold tabular-nums text-[#C2410C] whitespace-nowrap">
                          Rs {(tx.amount || 0).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Change User Password Modal */}
      {activePasswordUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/55 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-5 sm:p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)] space-y-4">
            <button
              type="button"
              onClick={() => setPasswordModalUser(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#292524] to-[#1C1917] text-white flex items-center justify-center shadow-sm flex-shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-jakarta text-base font-bold text-[#111827]">
                  Change User Password
                </h3>
                <p className="text-xs text-[#374151]">
                  Account: <span className="font-mono font-bold text-[#C2410C]">@{activePasswordUser.username}</span>{' '}
                  {activePasswordUser.mobile ? `(${activePasswordUser.mobile})` : ''}
                </p>
              </div>
            </div>

            <form onSubmit={handleChangeUserPassword} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[13px] text-[#374151] font-bold">
                    New Login Password (min 8 characters)
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateUserPassword}
                    className="text-[13px] font-bold text-[#C2410C] hover:text-[#9A3412] cursor-pointer"
                  >
                    Generate Strong
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showNewUserPwd ? 'text' : 'password'}
                    required
                    minLength={8}
                    placeholder="Enter new password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 py-2.5 pr-10 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewUserPwd(!showNewUserPwd)}
                    className="absolute right-3 top-3 text-[#57534E] hover:text-[#111827] cursor-pointer"
                    aria-label="Toggle new password visibility"
                  >
                    {showNewUserPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[13px] text-[#374151] font-bold block mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showNewUserPwd ? 'text' : 'password'}
                  required
                  minLength={8}
                  placeholder="Re-enter new password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalUser(null)}
                  disabled={savingPassword}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs font-bold text-[#C2410C] cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold text-xs shadow-[0_6px_16px_rgba(234,88,12,0.28)] cursor-pointer disabled:opacity-50"
                >
                  {savingPassword ? 'Updating...' : 'Save New Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <button
              onClick={() => setShowSearchModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#111827] mb-3">
              Admin Quick Navigation
            </h3>
            <div className="relative mb-4">
              <Search className="w-4 h-4 text-[#EA580C] absolute left-3 top-3" />
              <input
                type="text"
                autoFocus
                placeholder="Filter quick tabs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-xs text-[#111827] focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            <div className="text-xs text-[#374151] space-y-2">
              <span className="font-bold text-[#C2410C]">Quick Navigation:</span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    'DASHBOARD',
                    'MEMBERS',
                    'SETTINGS',
                    'CURRENCY_ACCOUNTS',
                    'PACKAGES',
                    'DEPOSITS',
                    'WITHDRAWALS',
                    'USERS',
                    'WEEKLY_SALARY',
                    'EXPENSES',
                    'WEAK_PASSWORDS',
                  ] as AdminTab[]
                )
                  .filter((tab) => tab.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((tab) => (
                    <button
                      key={tab}
                      onClick={() => {
                        setCurrentTab(tab);
                        setShowSearchModal(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#FFF9F2] hover:bg-[#FFF3E6] border border-[#EFE2D1] text-[#C2410C] font-bold cursor-pointer"
                    >
                      {tab.replace(/_/g, ' ')}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Plan Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <button
              onClick={() => setEditingPlan(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-3">
              Edit Plan: {editingPlan.name}
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  !editingPlan.name.trim() ||
                  editingPlan.price <= 0 ||
                  editingPlan.dailyEarning <= 0 ||
                  editingPlan.totalEarning <= 0 ||
                  editingPlan.durationDays < 1
                ) {
                  showToast('Enter valid positive plan title, amounts, and duration.', 'error');
                  return;
                }
                adminUpdatePlan({ ...editingPlan, name: editingPlan.name.trim() });
                setEditingPlan(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="text-[13px] text-[#374151] font-bold block mb-1">
                  Plan Title
                </label>
                <input
                  type="text"
                  required
                  value={editingPlan.name}
                  onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingPlan.price}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, price: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Daily ROI (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingPlan.dailyEarning}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, dailyEarning: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Total Target (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingPlan.totalEarning}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, totalEarning: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingPlan.durationDays}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, durationDays: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 pt-1 text-[13px] font-semibold text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPlan.isActive !== false}
                  onChange={(e) => setEditingPlan({ ...editingPlan, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#EA580C]"
                />
                <span>Show plan in investor catalog</span>
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[13px] font-bold text-[#C2410C] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold text-[13px] shadow-[0_6px_16px_rgba(234,88,12,0.28)] cursor-pointer"
                >
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Plan Modal */}
      {showAddPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <button
              onClick={() => setShowAddPlanModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:bg-[#FFF3E6]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-3">
              Create New Investment Plan
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleanTitle = newPlan.name.trim();
                if (
                  !cleanTitle ||
                  newPlan.price <= 0 ||
                  newPlan.dailyEarning <= 0 ||
                  newPlan.totalEarning <= 0 ||
                  newPlan.durationDays < 1
                ) {
                  showToast('Enter valid positive plan details.', 'error');
                  return;
                }
                adminAddPlan({
                  name: cleanTitle,
                  price: Number(newPlan.price),
                  dailyEarning: Number(newPlan.dailyEarning),
                  totalEarning: Number(newPlan.totalEarning),
                  durationDays: Number(newPlan.durationDays),
                  gradient: newPlan.gradient,
                  iconType: newPlan.iconType,
                  colorTag: newPlan.colorTag,
                  isActive: newPlan.isActive,
                });
                setShowAddPlanModal(false);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="text-[13px] text-[#374151] font-bold block mb-1">
                  Plan Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Ultra Yield"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                  className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPlan.price}
                    onChange={(e) => setNewPlan({ ...newPlan, price: Number(e.target.value) })}
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Daily Yield (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPlan.dailyEarning}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, dailyEarning: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Total Target (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPlan.totalEarning}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, totalEarning: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="text-[13px] text-[#374151] font-bold block mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPlan.durationDays}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, durationDays: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddPlanModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[13px] font-bold text-[#C2410C] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-[13px] shadow-md cursor-pointer"
                >
                  Create Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Login As User Quick Impersonation Selector Modal */}
      {showLoginAsModal && <LoginAsUserModal onClose={() => setShowLoginAsModal(false)} />}

      {/* Edit User Referral Sponsor Modal */}
      {editRefUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#110B07]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-5 sm:p-6 shadow-[0_20px_50px_rgba(234,88,12,0.18)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(234,88,12,0.28)]">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-jakarta text-sm font-bold text-[#111827]">
                    Assign / Edit Sponsor
                  </h3>
                  <p className="text-xs text-[#374151]">Investor: @{editRefUser.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditRefUser(null)}
                className="p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs space-y-1">
              <span className="text-[11px] text-[#57534E] uppercase font-bold block">
                Current Sponsor Upliner
              </span>
              <span className="font-mono text-[#C2410C] font-bold text-sm block">
                {editRefUser.referralBy || 'Direct User (No Sponsor)'}
              </span>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingRef(true);
                await adminSetUserReferral(editRefUser.id, newRefInput.trim());
                setSavingRef(false);
                setEditRefUser(null);
              }}
              className="space-y-3"
            >
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#374151] uppercase tracking-wider block">
                  New Sponsor Username or &lsquo;Direct User&rsquo;
                </label>
                <input
                  type="text"
                  placeholder="e.g. adnansanghri41 or Direct User"
                  value={newRefInput}
                  onChange={(e) => setNewRefInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[#111827] text-xs font-mono focus:outline-none focus:border-[#EA580C]"
                  required
                />
                <p className="text-[11px] text-[#57534E]">
                  Entering a valid username links this user under that sponsor, updating network volume and team counts.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditRefUser(null)}
                  className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs text-[#C2410C] font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRef}
                  className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white text-xs font-bold shadow-[0_6px_16px_rgba(234,88,12,0.28)] transition disabled:opacity-50 cursor-pointer"
                >
                  {savingRef ? 'Saving...' : 'Update Sponsor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Factory Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-rose-200 p-6 text-[#111827] shadow-2xl relative space-y-4">
            <button
              onClick={() => !isResetting && setShowResetModal(false)}
              disabled={isResetting}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#111827] transition disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-jakarta text-base font-bold text-[#111827]">
                Confirm Factory Reset &amp; Data Wipe
              </h3>
              <p className="text-xs text-[#374151] mt-1">
                You are about to execute a complete data purge on the live database.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1.5">
              <span className="font-bold block">The following data will be permanently deleted:</span>
              <ul className="list-disc list-inside space-y-0.5 text-xs text-rose-700">
                <li>All registered user &amp; investor profiles</li>
                <li>All deposit records and transaction slips</li>
                <li>All withdrawal requests and financial history</li>
                <li>All active user investment plans</li>
                <li>All logs, expenses, salary claims, and security audits</li>
              </ul>
              <span className="text-[11px] text-rose-700 italic block pt-1">
                Note: Plan definitions, categories, and site settings will be preserved.
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#111827] block">
                Type <span className="font-mono font-bold text-rose-600">RESET</span> to confirm:
              </label>
              <input
                type="text"
                placeholder="RESET"
                value={resetConfirmText}
                disabled={isResetting}
                onChange={(e) => setResetConfirmText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-rose-200 text-xs font-mono font-bold text-[#111827] focus:outline-none focus:border-rose-500 uppercase tracking-widest disabled:opacity-50"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                disabled={isResetting}
                className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-xs text-[#C2410C] font-bold transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteReset}
                disabled={isResetting || resetConfirmText.trim().toUpperCase() !== 'RESET'}
                className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white text-xs font-bold shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
              >
                {isResetting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Wiping Database...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Execute Wipe</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
