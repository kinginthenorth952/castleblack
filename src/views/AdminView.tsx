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
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InvestmentPlan, SystemSettings, User } from '../types';
import { PrimeInvestLogo } from '../components/PrimeInvestLogo';
import { resolveWhatsAppUrl } from '../utils/whatsapp';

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
import { AdminAnalyticsOverview } from '../components/admin/AdminAnalyticsOverview';
import { compressLogoFile } from '../utils/imageUpload';

export function AdminView() {
  const {
    isAdminAuthenticated,
    adminLogin,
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

  // Admin Login Form
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  // Tables Search & Filters
  const [searchUser, setSearchUser] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<
    'ALL' | 'ACTIVE' | 'BLOCKED' | 'WD_LOCKED'
  >('ALL');
  const [depositFilter, setDepositFilter] = useState<
    'ALL' | 'TODAY' | 'PENDING' | 'APPROVED' | 'REJECTED'
  >('ALL');
  const [searchDeposit, setSearchDeposit] = useState('');
  const [withdrawFilter, setWithdrawFilter] = useState<
    'ALL' | 'TODAY' | 'PENDING' | 'APPROVED' | 'REJECTED'
  >('ALL');
  const [searchWithdraw, setSearchWithdraw] = useState('');
  const [searchTx, setSearchTx] = useState('');

  // Modals state
  const [selectedProofImg, setSelectedProofImg] = useState<string | null>(null);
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

  // Settings form state
  const [editSettings, setEditSettings] = useState<SystemSettings>(settings);

  useEffect(() => {
    setEditSettings(settings);
  }, [settings]);

  // Plan edit and add modal state
  const [editingPlan, setEditingPlan] = useState<InvestmentPlan | null>(null);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [newPlan, setNewPlan] = useState({
    name: '',
    price: 1000,
    dailyEarning: 80,
    totalEarning: 4800,
    durationDays: 60,
    icon: 'TrendingUp',
    badge: 'NEW TIER',
    popular: false,
    color: 'from-blue-600 to-cyan-500',
    features: 'Daily Automated ROI, Instant Gateway Payouts, 24/7 Capital Security',
  });

  const siteName = settings?.siteName || 'Systems Hub Pay';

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
  // ADMIN LOGIN ROUTE (/admin-login)
  // =========================================================================
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-transparent text-[#0F172A] flex flex-col justify-between font-sans antialiased selection:bg-[#0284C7] selection:text-white">
        {/* Glossy Sky-Blue Header matching Main Site */}
        <header className="sticky top-0 z-30 w-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0369A1] text-white border-b border-white/25 shadow-[0_4px_18px_rgba(2,132,199,0.28)]">
          <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
              <span className="font-jakarta text-lg font-bold tracking-tight text-white drop-shadow-xs">
                {siteName}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('landing')}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-white/35 bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
          </div>
        </header>

        {/* Center Frosted Sky-Ice Admin Login Card */}
        <main className="w-full max-w-md mx-auto my-auto px-3 sm:px-4 py-8 sm:py-12">
          <div className="w-full bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl p-6 sm:p-8 border border-white shadow-[0_14px_36px_rgba(2,132,199,0.16)] text-center">
            <div className="flex justify-center mb-3">
              <PrimeInvestLogo size="lg" customLogoUrl={settings?.logoUrl} />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] text-[11px] font-bold font-mono text-[#0369A1] mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>
                {typeof window !== 'undefined' &&
                window.location.pathname.toLowerCase() === '/admin-login'
                  ? '/admin-login'
                  : '/my444controlcenter17822274'}
              </span>
            </span>

            <h2 className="font-jakarta text-2xl sm:text-[26px] font-bold text-[#0F172A] tracking-tight leading-tight">
              {siteName} Admin Login
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
              Sign in with your administrator username and password to manage platform operations.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                adminLogin(adminUsername, adminPassword);
              }}
              className="mt-6 text-left space-y-4"
            >
              <div>
                <label className="text-xs font-bold text-[#0369A1] block mb-1.5">
                  Admin Username or Email
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3.5 top-3.5 w-4 h-4 text-[#0284C7]" />
                  <input
                    id="input-admin-username"
                    type="text"
                    placeholder="Enter admin username (e.g. admin)"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#0369A1] block mb-1.5">
                  Admin Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-[#0284C7]" />
                  <input
                    id="input-admin-password"
                    type={showAdminPassword ? 'text' : 'password'}
                    placeholder="Enter admin password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 top-3 text-[#64748B] hover:text-[#0F172A] p-0.5 cursor-pointer"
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

              <button
                id="btn-admin-submit"
                type="submit"
                className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-jakarta font-bold text-sm shadow-[0_8px_20px_rgba(37,99,235,0.28)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to Admin Panel</span>
              </button>
            </form>

            {/* Quick Access Default Admin Credentials Card */}
            <div className="mt-5 p-4 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-left space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#0369A1] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Default Super Admin Account</span>
                </span>
                <span className="text-[10px] font-mono font-bold text-[#15803D] bg-emerald-100 px-2 py-0.5 rounded-full">
                  Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-white p-2.5 rounded-lg border border-[#BAE6FD]">
                <div>
                  <span className="text-[10px] text-[#64748B] block font-sans">Username</span>
                  <span className="font-bold text-[#0F172A]">admin</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748B] block font-sans">Password</span>
                  <span className="font-bold text-[#0284C7]">Admin@1234</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAdminUsername('admin');
                  setAdminPassword('Admin@1234');
                  adminLogin('admin', 'Admin@1234');
                }}
                className="w-full min-h-[40px] py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs shadow-[0_6px_14px_rgba(22,163,74,0.25)] transition cursor-pointer"
              >
                1-Click Sign In as Super Admin
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-[#BAE6FD]/60 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="text-[#475569] hover:text-[#0F172A] font-semibold cursor-pointer"
              >
                &larr; Main Website
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('login')}
                className="text-[#0284C7] hover:text-[#0369A1] font-bold cursor-pointer"
              >
                Member Login &rarr;
              </button>
            </div>
          </div>
        </main>

        <footer className="py-4 text-center text-[11px] font-semibold text-[#0369A1]/80">
          {siteName} Administrative Console &bull; Secure Access Portal
        </footer>
      </div>
    );
  }

  // Operational action queues & live modal references
  const isTodayDate = (iso?: string) => {
    if (!iso) return false;
    const trimmed = iso.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const now = new Date();
      const todayLocal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      return trimmed === todayLocal;
    }
    const d = new Date(trimmed);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };

  const pendingDeposits = deposits.filter((d) => d.status === 'pending');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');
  const todayDeposits = deposits.filter((d) => isTodayDate(d.createdAt));
  const todayWithdrawals = withdrawals.filter((w) => isTodayDate(w.createdAt));

  const filteredDeposits = deposits.filter((dep) => {
    const q = searchDeposit.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (dep.username && dep.username.toLowerCase().includes(q)) ||
      dep.userId.toLowerCase().includes(q) ||
      dep.gateway.toLowerCase().includes(q) ||
      dep.transactionId.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (depositFilter === 'TODAY') return isTodayDate(dep.createdAt);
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
    if (withdrawFilter === 'TODAY') return isTodayDate(wd.createdAt);
    if (withdrawFilter === 'PENDING') return wd.status === 'pending';
    if (withdrawFilter === 'APPROVED') return wd.status === 'approved';
    if (withdrawFilter === 'REJECTED') return wd.status === 'rejected';
    return true;
  });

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
    if (userStatusFilter === 'ACTIVE') return u.status === 'active';
    if (userStatusFilter === 'BLOCKED') return u.status === 'blocked';
    if (userStatusFilter === 'WD_LOCKED') return Boolean(u.withdrawLocked);
    return true;
  });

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
    if (cleanNew.length < 6) {
      showToast('New password must be at least 6 characters long.', 'error');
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
    <div className="w-full h-screen h-[100dvh] max-h-[100dvh] flex flex-col font-sans overflow-hidden bg-transparent text-[#0F172A]">
      {/* Top Glossy Sky-Blue Header Bar */}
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
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
          onOpenDistributeProfit={() => setShowDistributeModal(true)}
        />

        {/* Main Content Pane with Smooth 1-Finger Touch Scroll Container */}
        <main
          ref={scrollContainerRef}
          onScroll={handleContainerScroll}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden smooth-scroll touch-pan-y overscroll-y-contain p-3 sm:p-5 lg:p-8 space-y-5 sm:space-y-6 pb-28 relative bg-transparent text-[#0F172A]"
        >
          {/* Mobile Horizontal Quick-Nav Strip */}
          <div className="lg:hidden w-full overflow-x-auto no-scrollbar touch-pan-x pb-2 -mx-1 px-1 flex items-center gap-2 sticky -top-3 sm:-top-5 backdrop-blur-md z-30 py-2.5 border-b bg-white/90 border-[#BAE6FD] rounded-b-xl">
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
              { id: 'USERS' as AdminTab, label: 'Investors', icon: Users },
              { id: 'TRANSACTIONS' as AdminTab, label: 'Ledger', icon: History },
              { id: 'CURRENCY_ACCOUNTS' as AdminTab, label: 'Banks', icon: CreditCard },
              { id: 'SETTINGS' as AdminTab, label: 'Settings', icon: Sliders },
              { id: 'PACKAGES' as AdminTab, label: 'Packages', icon: Package },
              { id: 'WITHDRAW_SLABS' as AdminTab, label: 'Slabs', icon: Layers },
              { id: 'EXPENSES' as AdminTab, label: 'Expenses', icon: DollarSign },
              { id: 'MEMBERS' as AdminTab, label: 'Admins', icon: ShieldCheck },
              { id: 'WEAK_PASSWORDS' as AdminTab, label: 'Security', icon: KeyRound },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`flex-shrink-0 min-h-[38px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-sm'
                      : 'bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD] hover:bg-[#E0F2FE]'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge ? (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                        isActive ? 'bg-white text-[#1D4ED8]' : 'bg-rose-500 text-white'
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                <div>
                  <h1 className="font-jakarta text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
                    Admin Operations Console
                  </h1>
                  <p className="text-xs font-medium mt-0.5 text-[#475569]">
                    {siteName} &bull; Live action queues, automated ROI engine &amp; user controls
                  </p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] text-[#0369A1] text-[11px] font-bold">
                  Automated Framework Active
                </span>
              </div>

              {/* Action Queues Banner */}
              <div className="w-full rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] text-white flex items-center justify-center shadow-sm shrink-0">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-jakarta text-sm font-bold text-[#0F172A] block">
                      Operational Action Queues
                    </span>
                    <span className="text-[11px] text-[#475569]">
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
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] hover:from-[#0284C7] hover:to-[#0369A1] text-white font-bold text-xs shadow-[0_6px_16px_rgba(2,132,199,0.28)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Today Deposits ({todayDeposits.length})</span>
                  </button>

                  <button
                    onClick={() => {
                      setWithdrawFilter('TODAY');
                      setCurrentTab('WITHDRAWALS');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#6366F1] to-[#4338CA] hover:from-[#4F46E5] hover:to-[#3730A3] text-white font-bold text-xs shadow-[0_6px_16px_rgba(79,70,229,0.28)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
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
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs shadow-[0_6px_16px_rgba(22,163,74,0.28)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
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
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] hover:from-[#F97316] hover:to-[#B45309] text-white font-bold text-xs shadow-[0_6px_16px_rgba(217,119,6,0.28)] flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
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
                onNavigateTab={(tab, filter) => {
                  if (filter?.deposit) setDepositFilter(filter.deposit);
                  if (filter?.withdraw) setWithdrawFilter(filter.withdraw);
                  if (filter?.user) setUserStatusFilter(filter.user);
                  setCurrentTab(tab);
                }}
              />

              {/* Automated Framework & Quick Operational Shortcuts */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white flex flex-wrap items-center justify-between gap-3 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      settings.autoProfitEnabled !== false
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border-amber-200'
                    }`}
                  >
                    24h ROI: {settings.autoProfitEnabled !== false ? 'Active' : 'Paused'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentTab('WEAK_PASSWORDS')}
                    className="text-xs text-[#0284C7] font-bold hover:underline cursor-pointer"
                  >
                    Audit Security
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setShowLoginAsModal(true)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] hover:from-[#7C3AED] hover:to-[#5B21B6] text-white text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shadow-sm cursor-pointer"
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
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white text-xs font-bold transition active:scale-95 shadow-sm cursor-pointer"
                  >
                    Manage Users &amp; Withdraw Locks
                  </button>
                  <button
                    onClick={() => {
                      setCurrentTab('CURRENCY_ACCOUNTS');
                      showToast('Opening Gateways & Method Logos', 'info');
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] hover:from-[#0284C7] hover:to-[#0369A1] text-white text-xs font-bold transition active:scale-95 shadow-sm cursor-pointer"
                  >
                    Method Logos &amp; Banks
                  </button>
                </div>
              </div>

              {/* Live Queues Preview: Pending Deposits & Pending Withdrawals */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Deposits Queue */}
                <div className="p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white space-y-4 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#15803D] flex items-center justify-center">
                        <ArrowDownLeft className="w-4 h-4" />
                      </div>
                      <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
                        Pending Deposits Verification ({pendingDeposits.length})
                      </h3>
                    </div>
                    <button
                      onClick={() => setCurrentTab('DEPOSITS')}
                      className="text-xs text-[#0284C7] font-bold hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>

                  {pendingDeposits.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#64748B] bg-white/70 rounded-xl border border-[#BAE6FD]">
                      All deposit proofs approved. No pending verifications in queue.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {pendingDeposits.slice(0, 4).map((dep) => (
                        <div
                          key={dep.id}
                          className="p-3.5 rounded-xl bg-white border border-[#BAE6FD] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#0F172A] flex items-center gap-1.5 flex-wrap">
                              <span>{dep.gateway}</span>
                              {dep.planId && (
                                <span className="px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] text-[10px] font-bold">
                                  Plan:{' '}
                                  {plans.find((p) => p.id === dep.planId)?.name || 'Subscription'}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-[#64748B] font-mono">
                              TxID: {dep.transactionId} ({dep.username || dep.userId})
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap justify-end">
                            <span className="font-mono font-bold tabular-nums text-[#15803D]">
                              Rs {dep.amount.toLocaleString()}
                            </span>
                            {dep.screenshotUrl && (
                              <button
                                onClick={() => setSelectedProofImg(dep.screenshotUrl || null)}
                                className="p-1.5 rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] text-[#0284C7] hover:bg-[#E0F2FE]"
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
                <div className="p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white space-y-4 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                      <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
                        Pending Withdrawals Disbursals ({pendingWithdrawals.length})
                      </h3>
                    </div>
                    <button
                      onClick={() => setCurrentTab('WITHDRAWALS')}
                      className="text-xs text-[#0284C7] font-bold hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>

                  {pendingWithdrawals.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#64748B] bg-white/70 rounded-xl border border-[#BAE6FD]">
                      All withdrawal claims processed and disbursed.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {pendingWithdrawals.slice(0, 4).map((wd) => (
                        <div
                          key={wd.id}
                          className="p-3.5 rounded-xl bg-white border border-[#BAE6FD] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#0F172A]">{wd.accountName}</div>
                            <span className="text-[10px] text-[#64748B] font-mono">
                              {wd.gateway} &bull; {wd.accountNumber}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap justify-end">
                            <span className="font-mono font-bold tabular-nums text-rose-600">
                              Rs {wd.amount.toLocaleString()}
                            </span>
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
                      ))}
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
              <div className="flex items-center gap-3 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] text-white flex items-center justify-center shadow-md shrink-0">
                  <Sliders className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">
                    Project Settings &amp; Brand Controls
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Configure platform name, WhatsApp channels, withdrawal limits, notices, and payment logos.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="p-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white space-y-4 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                  <h3 className="font-jakarta text-sm font-bold text-[#0F172A] border-b border-[#BAE6FD] pb-2">
                    Brand Identity &amp; Logo
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] text-[#475569] font-bold block mb-1">
                        Platform Brand Name
                      </label>
                      <input
                        type="text"
                        value={editSettings.siteName}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, siteName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-[#475569] font-bold block mb-1">
                        Brand Subtitle / Motto
                      </label>
                      <input
                        type="text"
                        value={editSettings.siteSubtitle}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, siteSubtitle: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>
                  </div>

                  {/* Brand Logo Upload */}
                  <div className="pt-2">
                    <label className="text-[11px] text-[#475569] font-bold block mb-1.5">
                      Upload Brand Logo
                    </label>
                    <div className="flex items-center gap-3 flex-wrap">
                      {editSettings.logoUrl && (
                        <img
                          src={editSettings.logoUrl}
                          alt="Brand Logo"
                          className="w-10 h-10 rounded-xl object-contain bg-white border border-[#BAE6FD] p-1"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="text-xs text-[#475569] file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#0284C7] file:text-white hover:file:bg-[#0369A1] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* WhatsApp Number, Helpline, Channel & Group Controls */}
                <div className="p-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#ECFDF5]/90 backdrop-blur-md border border-white space-y-4 shadow-[0_8px_24px_rgba(16,185,129,0.12)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-200 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#047857] text-white flex items-center justify-center shadow-sm shrink-0">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
                          WhatsApp Number, Helpline, Channel &amp; Group
                        </h3>
                        <p className="text-[11px] text-[#475569]">
                          Updates live across the User Dashboard Support Hub, Landing Page, and Profile Support.
                        </p>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#10B981] to-[#047857] hover:from-[#059669] hover:to-[#065F46] text-white font-bold text-xs shadow-sm transition cursor-pointer shrink-0"
                    >
                      Save WhatsApp Settings
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] text-[#475569] font-bold flex items-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5 text-[#059669]" />
                          <span>WhatsApp Admin Number / Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.adminWhatsApp) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.adminWhatsApp) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0284C7] hover:underline"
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#059669]"
                      />
                      <span className="text-[10px] text-[#64748B] block mt-1">
                        Accepts digits (923XXXXXXXXX / 03XXXXXXXXX) or full wa.me URL.
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] text-[#475569] font-bold flex items-center gap-1.5">
                          <Headphones className="w-3.5 h-3.5 text-[#7C3AED]" />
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
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0284C7] hover:underline"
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#059669]"
                      />
                      <span className="text-[10px] text-[#64748B] block mt-1">
                        Dedicated Helpline WhatsApp number or falls back to WhatsApp Admin.
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] text-[#475569] font-bold flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5 text-[#0891B2]" />
                          <span>WhatsApp Channel Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.whatsappChannel) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.whatsappChannel) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0284C7] hover:underline"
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#059669]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] text-[#475569] font-bold flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#E11D48]" />
                          <span>WhatsApp Group Invite Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.whatsappGroup) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.whatsappGroup) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0284C7] hover:underline"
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#059669]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] text-[#475569] font-bold flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-[#0284C7]" />
                          <span>Community Telegram / Extra Link</span>
                        </label>
                        {resolveWhatsAppUrl(editSettings.telegramSupport) && (
                          <a
                            href={resolveWhatsAppUrl(editSettings.telegramSupport) || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0284C7] hover:underline"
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#059669]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-[#475569] font-bold flex items-center gap-1.5 mb-1">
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs text-[#0F172A] focus:outline-none focus:border-[#059669]"
                      />
                    </div>
                  </div>
                </div>

                {/* Automated Framework Engine Controls */}
                <div className="p-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white space-y-3 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
                        Automated ROI Framework
                      </h3>
                      <p className="text-xs text-[#475569]">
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
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {editSettings.autoProfitEnabled !== false ? 'Automated: ON' : 'Automated: OFF'}
                    </button>
                  </div>
                </div>

                {/* Payment Method Media Logos Box (Deposit & Withdraw) */}
                <PaymentMethodLogosMediaBox />

                {/* Platform Theme & Palette Summary */}
                <div className="p-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white space-y-4 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BAE6FD] pb-2">
                    <div>
                      <h3 className="font-jakarta text-sm font-bold text-[#0F172A] flex items-center gap-2">
                        <Palette className="w-4 h-4 text-[#0284C7]" />
                        <span>Platform Theme &amp; Visual Palette</span>
                      </h3>
                      <p className="text-[11px] text-[#475569]">
                        Unified visual design across both user dashboard and admin console.
                      </p>
                    </div>
                    <span className="self-start sm:self-auto text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] font-bold">
                      Active: SKY-ICE FROSTED
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-[#BAE6FD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] flex items-center justify-center text-white font-bold shadow-xs shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-jakarta text-xs font-bold text-[#0F172A]">
                          Systems Hub Pay Sky-Ice Luminous Palette
                        </h4>
                        <p className="text-[11px] text-[#475569]">
                          Ocean sky header (#0284C7 &ndash; #0EA5E9), frosted ice cards, crisp Plus Jakarta Sans headings, and vibrant color-coded controls.
                        </p>
                      </div>
                    </div>
                    <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-100 text-[#15803D] text-xs font-bold font-mono shrink-0">
                      Synchronized
                    </span>
                  </div>
                </div>

                {/* Financial Boundaries & Toggles */}
                <div className="p-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white space-y-4 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                  <h3 className="font-jakarta text-sm font-bold text-[#0F172A] border-b border-[#BAE6FD] pb-2">
                    Financial Boundaries &amp; Notice Marquee
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="text-[11px] text-[#475569] font-bold block mb-1">
                        Min Deposit (PKR)
                      </label>
                      <input
                        type="number"
                        value={editSettings.minDeposit}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, minDeposit: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-[#475569] font-bold block mb-1">
                        Max Deposit (PKR)
                      </label>
                      <input
                        type="number"
                        value={editSettings.maxDeposit}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, maxDeposit: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-[#475569] font-bold block mb-1">
                        Min Withdraw (PKR)
                      </label>
                      <input
                        type="number"
                        value={editSettings.minWithdraw}
                        onChange={(e) =>
                          setEditSettings({ ...editSettings, minWithdraw: Number(e.target.value) })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-[#475569] font-bold block mb-1">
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-[#475569] font-bold block mb-1">
                      Platform Global Notice Marquee
                    </label>
                    <textarea
                      rows={2}
                      value={editSettings.noticeMarquee}
                      onChange={(e) =>
                        setEditSettings({ ...editSettings, noticeMarquee: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-jakarta font-bold text-xs uppercase tracking-wider shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition cursor-pointer"
                  >
                    Save System Settings
                  </button>
                </div>
              </form>

              {/* Danger Zone: Factory Reset */}
              <div className="p-6 rounded-2xl bg-white/95 backdrop-blur-md border border-rose-200 shadow-[0_8px_24px_rgba(225,29,72,0.08)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-rose-600" />
                      <h3 className="font-jakarta text-sm font-bold text-rose-700 uppercase tracking-wider">
                        Danger Zone: Factory Reset &amp; Database Wipe
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] max-w-2xl leading-relaxed">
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center shadow-md shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">
                      Investment Plans ({plans.length})
                    </h2>
                    <p className="text-xs text-[#475569]">
                      Manage pricing, daily yield rates, duration cycles, and tier visibility.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowAddPlanModal(true)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_6px_16px_rgba(22,163,74,0.28)] transition cursor-pointer"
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
                    className="p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col justify-between transition"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]">
                          {plan.badge || 'ACTIVE TIER'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setEditingPlan(plan)}
                            className="p-1.5 rounded-lg bg-white border border-[#BAE6FD] text-[#0284C7] hover:bg-[#F0F9FF] cursor-pointer"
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

                      <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
                        {plan.name}
                      </h3>
                      <div className="py-2.5 border-y border-[#BAE6FD]/60 my-2">
                        <span className="text-[10px] text-[#64748B] font-semibold block">
                          Capital Cost
                        </span>
                        <div className="text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                          Rs {plan.price.toLocaleString()}
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-[#475569] mb-4">
                        <div className="flex justify-between">
                          <span>Daily Yield:</span>
                          <span className="font-mono font-bold tabular-nums text-[#15803D]">
                            Rs {plan.dailyEarning.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Return:</span>
                          <span className="font-mono font-bold tabular-nums text-[#0F172A]">
                            Rs {plan.totalEarning.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Contract Duration:</span>
                          <span className="font-mono font-bold text-[#0284C7]">
                            {plan.durationDays} Days
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#BAE6FD]/60 flex items-center justify-between text-[11px] text-[#64748B]">
                      <span className="font-mono">ID: {plan.id}</span>
                      <span className="text-[#15803D] font-bold">Active in Catalog</span>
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
              <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#22C55E] to-[#15803D] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <ArrowDownLeft className="w-5 sm:w-6 h-5 sm:h-6" />
                    </div>
                    <div>
                      <h2 className="font-jakarta text-base sm:text-lg font-bold text-[#0F172A]">
                        Deposit Approvals Queue
                      </h2>
                      <p className="text-xs text-[#475569]">
                        Manual verification of Easypaisa, JazzCash, and Bank transfer receipts.
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#0284C7] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search username, gateway, TxID..."
                      value={searchDeposit}
                      onChange={(e) => setSearchDeposit(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                </div>

                {/* Deposit Filter Chips + Today Summary */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#BAE6FD]/60">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'ALL' as const, label: 'All Deposits', count: deposits.length },
                      {
                        id: 'TODAY' as const,
                        label: 'Today Deposits',
                        count: todayDeposits.length,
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
                              ? chip.id === 'TODAY'
                                ? 'bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white shadow-sm'
                                : 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-sm'
                              : 'bg-white text-[#0369A1] border border-[#BAE6FD] hover:bg-[#F0F9FF]'
                          }`}
                        >
                          {chip.id === 'TODAY' && <Calendar className="w-3.5 h-3.5" />}
                          <span>{chip.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                              active ? 'bg-white/25 text-white' : 'bg-[#E0F2FE] text-[#0369A1]'
                            }`}
                          >
                            {chip.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-3 py-1.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono font-bold text-[#15803D]">
                    Today Total: Rs{' '}
                    {todayDeposits
                      .reduce((sum, d) => sum + (d.amount || 0), 0)
                      .toLocaleString()}
                  </div>
                </div>
              </div>

              {filteredDeposits.length === 0 ? (
                <div className="p-8 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white text-center space-y-2 shadow-[0_8px_20px_rgba(2,132,199,0.08)]">
                  <ArrowDownLeft className="w-8 h-8 text-[#15803D] mx-auto opacity-70" />
                  <p className="text-sm font-bold text-[#0F172A]">
                    {depositFilter === 'TODAY'
                      ? 'No deposits submitted today'
                      : 'No matching deposits found'}
                  </p>
                  <p className="text-xs text-[#64748B]">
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
                        className="p-4 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_20px_rgba(2,132,199,0.1)] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-bold text-[#0F172A] text-sm block">
                              {dep.username || dep.userId}
                            </span>
                            <span className="text-[10px] text-[#64748B] font-mono">{dep.id}</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              dep.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                : dep.status === 'rejected'
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {dep.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs bg-white p-3 rounded-xl border border-[#BAE6FD]">
                          <div>
                            <span className="text-[10px] text-[#64748B] block">Amount</span>
                            <span className="font-mono font-bold tabular-nums text-[#15803D]">
                              Rs {dep.amount.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#64748B] block">Gateway / TxID</span>
                            <span className="font-mono text-[11px] font-bold text-[#0284C7] truncate block">
                              {dep.gateway} &bull; {dep.transactionId}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                          {dep.screenshotUrl ? (
                            <button
                              onClick={() => setSelectedProofImg(dep.screenshotUrl || null)}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] flex items-center gap-1.5 text-xs font-bold"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Proof</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-[#64748B] italic">No receipt</span>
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
                            <span className="text-[11px] text-[#64748B] font-mono">
                              {dep.createdAt?.substring(0, 10)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-[#475569]">
                        <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-jakarta font-bold text-[10px] border-b border-[#BAE6FD]">
                          <tr>
                            <th className="px-4 py-3">Investor</th>
                            <th className="px-4 py-3">Gateway &amp; TxID</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Screenshot Proof</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Created</th>
                            <th className="px-4 py-3 text-right">Verification</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E0F2FE]">
                          {filteredDeposits.map((dep) => (
                            <tr key={dep.id} className="hover:bg-[#F0F9FF] transition">
                              <td className="px-4 py-3.5">
                                <span className="font-bold text-[#0F172A] block">
                                  {dep.username || dep.userId}
                                </span>
                                <span className="text-[10px] text-[#64748B] font-mono">{dep.id}</span>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="font-bold text-[#0F172A] block">{dep.gateway}</span>
                                <span className="text-[10px] text-[#0284C7] font-mono font-semibold">
                                  {dep.transactionId}
                                </span>
                                {dep.planId && (
                                  <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] text-[9px] font-bold">
                                    Plan:{' '}
                                    {plans.find((p) => p.id === dep.planId)?.name || 'Subscription'}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-xs">
                                Rs {dep.amount.toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5">
                                {dep.screenshotUrl ? (
                                  <button
                                    onClick={() => setSelectedProofImg(dep.screenshotUrl || null)}
                                    className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] flex items-center gap-1.5 font-bold transition"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Receipt</span>
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-[#64748B] italic">No receipt</span>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    dep.status === 'approved'
                                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                      : dep.status === 'rejected'
                                      ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {dep.status}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-[#64748B] font-mono text-[10px]">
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
                                  <span className="text-[10px] text-[#64748B]">Done</span>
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
              <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#D97706] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <ArrowUpRight className="w-5 sm:w-6 h-5 sm:h-6" />
                    </div>
                    <div>
                      <h2 className="font-jakarta text-base sm:text-lg font-bold text-[#0F172A]">
                        Withdrawals Approvals Queue
                      </h2>
                      <p className="text-xs text-[#475569]">
                        Direct payout transfers to investor Easypaisa, JazzCash, or bank accounts.
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#0284C7] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search username, account, gateway..."
                      value={searchWithdraw}
                      onChange={(e) => setSearchWithdraw(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                </div>

                {/* Withdraw Filter Chips + Today Summary */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#BAE6FD]/60">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'ALL' as const, label: 'All Withdrawals', count: withdrawals.length },
                      {
                        id: 'TODAY' as const,
                        label: 'Today Withdraw',
                        count: todayWithdrawals.length,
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
                              ? chip.id === 'TODAY'
                                ? 'bg-gradient-to-b from-[#6366F1] to-[#4338CA] text-white shadow-sm'
                                : 'bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white shadow-sm'
                              : 'bg-white text-[#0369A1] border border-[#BAE6FD] hover:bg-[#F0F9FF]'
                          }`}
                        >
                          {chip.id === 'TODAY' && <Calendar className="w-3.5 h-3.5" />}
                          <span>{chip.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                              active ? 'bg-white/25 text-white' : 'bg-[#E0F2FE] text-[#0369A1]'
                            }`}
                          >
                            {chip.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-3 py-1.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono font-bold text-amber-700">
                    Today Total: Rs{' '}
                    {todayWithdrawals
                      .reduce((sum, w) => sum + (w.amount || 0), 0)
                      .toLocaleString()}
                  </div>
                </div>
              </div>

              {filteredWithdrawals.length === 0 ? (
                <div className="p-8 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white text-center space-y-2 shadow-[0_8px_20px_rgba(2,132,199,0.08)]">
                  <ArrowUpRight className="w-8 h-8 text-amber-600 mx-auto opacity-70" />
                  <p className="text-sm font-bold text-[#0F172A]">
                    {withdrawFilter === 'TODAY'
                      ? 'No withdrawals requested today'
                      : 'No matching withdrawals found'}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Try switching to All Withdrawals or clearing your search query.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile Cards View (< md) */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {filteredWithdrawals.map((wd) => (
                      <div
                        key={wd.id}
                        className="p-4 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_20px_rgba(2,132,199,0.1)] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-bold text-[#0F172A] text-sm block">
                              {wd.username || wd.userId}
                            </span>
                            <span className="text-[10px] text-[#64748B] font-mono">{wd.id}</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              wd.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                : wd.status === 'rejected'
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {wd.status}
                          </span>
                        </div>

                        <div className="bg-white p-3 rounded-xl border border-[#BAE6FD] space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-[#64748B]">Beneficiary:</span>
                            <span className="font-bold text-[#0F172A]">{wd.accountName}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#64748B]">Gateway &amp; No:</span>
                            <span className="font-mono font-bold text-[#0284C7]">
                              {wd.gateway} &bull; {wd.accountNumber}
                            </span>
                          </div>
                          <div className="flex items-center justify-between pt-1.5 border-t border-[#E0F2FE]">
                            <span className="text-[#64748B]">Net Payout:</span>
                            <span className="font-mono font-bold tabular-nums text-[#15803D] text-sm">
                              Rs {wd.amount.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {wd.status === 'pending' ? (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => adminApproveWithdraw(wd.id)}
                              className="flex-1 min-h-[40px] py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs shadow-sm active:scale-95 text-center"
                            >
                              Disburse
                            </button>
                            <button
                              onClick={() => adminRejectWithdraw(wd.id, 'Account detail mismatch')}
                              className="flex-1 min-h-[40px] py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs active:scale-95 text-center"
                            >
                              Reject &amp; Refund
                            </button>
                          </div>
                        ) : (
                          <div className="text-right text-[10px] text-[#64748B] font-mono">
                            Settled on {wd.createdAt?.substring(0, 10)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-[#475569]">
                        <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-jakarta font-bold text-[10px] border-b border-[#BAE6FD]">
                          <tr>
                            <th className="px-4 py-3">Investor</th>
                            <th className="px-4 py-3">Receiving Account</th>
                            <th className="px-4 py-3">Gross Amount</th>
                            <th className="px-4 py-3">Net Payout</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Requested</th>
                            <th className="px-4 py-3 text-right">Approval Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E0F2FE]">
                          {filteredWithdrawals.map((wd) => (
                            <tr key={wd.id} className="hover:bg-[#F0F9FF] transition">
                              <td className="px-4 py-3.5">
                                <span className="font-bold text-[#0F172A] block">
                                  {wd.username || wd.userId}
                                </span>
                                <span className="text-[10px] text-[#64748B] font-mono">{wd.id}</span>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="font-bold text-[#0F172A] block">{wd.accountName}</span>
                                <span className="text-[10px] text-[#0284C7] font-mono font-semibold">
                                  {wd.gateway} &bull; {wd.accountNumber}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-rose-600 text-xs">
                                Rs {wd.amount.toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-xs">
                                Rs {wd.amount.toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    wd.status === 'approved'
                                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                      : wd.status === 'rejected'
                                      ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {wd.status}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-[#64748B] font-mono text-[10px]">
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
                                  <span className="text-[10px] text-[#64748B]">Settled</span>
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
          {/* TAB 18: INVESTOR ACCOUNTS (PROFILE, BALANCE, PASSWORD, BLOCK, WD LOCK)    */}
          {/* ========================================================================= */}
          {currentTab === 'USERS' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Users className="w-5 sm:w-6 h-5 sm:h-6" />
                    </div>
                    <div>
                      <h2 className="font-jakarta text-base sm:text-lg font-bold text-[#0F172A]">
                        Investor Member Registry
                      </h2>
                      <p className="text-xs text-[#475569]">
                        View full profiles, manage balances, change passwords, lock withdrawals, and block or unblock accounts.
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#0284C7] absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search username, name, or mobile..."
                      value={searchUser}
                      onChange={(e) => setSearchUser(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>
                </div>

                {/* Status Filter Bar */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#BAE6FD]/60">
                  {[
                    { id: 'ALL' as const, label: 'All Investors', count: users.length },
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
                  ].map((chip) => {
                    const active = userStatusFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setUserStatusFilter(chip.id)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white shadow-sm'
                            : 'bg-white text-[#0369A1] border border-[#BAE6FD] hover:bg-[#F0F9FF]'
                        }`}
                      >
                        <span>{chip.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                            active ? 'bg-white/25 text-white' : 'bg-[#E0F2FE] text-[#0369A1]'
                          }`}
                        >
                          {chip.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredRegistryUsers.length === 0 ? (
                <div className="p-8 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 border border-white text-center space-y-2 shadow-[0_8px_20px_rgba(2,132,199,0.08)]">
                  <Users className="w-8 h-8 text-[#0284C7] mx-auto opacity-70" />
                  <p className="text-sm font-bold text-[#0F172A]">No matching investors found</p>
                  <p className="text-xs text-[#64748B]">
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
                        className="p-4 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_20px_rgba(2,132,199,0.1)] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#0F172A] text-sm block">
                              @{usr.username}
                            </span>
                            <span className="text-[10px] text-[#64748B] font-mono">{usr.id}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                usr.withdrawLocked
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-sky-100 text-sky-700 border border-sky-200'
                              }`}
                            >
                              {usr.withdrawLocked ? 'Withdraw Locked' : 'Withdraw Open'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                usr.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {usr.status}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs bg-white p-3 rounded-xl border border-[#BAE6FD]">
                          <div>
                            <span className="text-[10px] text-[#64748B] block">Wallet Balance</span>
                            <span className="font-mono font-bold tabular-nums text-[#15803D]">
                              Rs {(usr.balance || 0).toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#64748B] block">Contact</span>
                            <span className="text-[#0F172A] font-semibold truncate block">
                              {usr.mobile || usr.email}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] text-[#0284C7] font-mono font-bold block">
                            Ref: {usr.referralBy || 'Direct'}
                          </span>

                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setProfileModalUser(usr)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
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
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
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
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#6366F1] to-[#4338CA] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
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
                                  : 'bg-gradient-to-b from-[#FB923C] to-[#D97706]'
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
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] text-xs font-bold active:scale-95"
                            >
                              Edit Sponsor
                            </button>
                            <button
                              type="button"
                              onClick={() => adminLoginAsUser(usr.id)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition shadow-xs"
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
                  <div className="hidden md:block bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-[#475569]">
                        <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-jakarta font-bold text-[10px] border-b border-[#BAE6FD]">
                          <tr>
                            <th className="px-4 py-3">Member</th>
                            <th className="px-4 py-3">Contact</th>
                            <th className="px-4 py-3">Wallet Balance</th>
                            <th className="px-4 py-3">Referral By</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Account Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E0F2FE]">
                          {filteredRegistryUsers.map((usr) => (
                            <tr key={usr.id} className="hover:bg-[#F0F9FF] transition">
                              <td className="px-4 py-3.5">
                                <div className="font-bold text-[#0F172A] text-xs">
                                  @{usr.username}
                                </div>
                                <span className="text-[10px] text-[#64748B] font-mono">
                                  {usr.firstName || usr.lastName
                                    ? `${usr.firstName} ${usr.lastName}`.trim()
                                    : usr.id}
                                </span>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="text-[#0F172A] font-medium block">
                                  {usr.mobile || usr.email}
                                </span>
                                {usr.email && usr.mobile && (
                                  <span className="text-[10px] text-[#64748B] font-mono">
                                    {usr.email}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-xs whitespace-nowrap">
                                Rs {(usr.balance || 0).toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5 font-mono font-bold text-xs text-[#0284C7]">
                                {usr.referralBy || 'Direct'}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                      usr.status === 'active'
                                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                        : 'bg-rose-100 text-rose-700 border border-rose-200'
                                    }`}
                                  >
                                    {usr.status}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                      usr.withdrawLocked
                                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                        : 'bg-sky-100 text-sky-700 border border-sky-200'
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
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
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
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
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
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#6366F1] to-[#4338CA] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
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
                                        : 'bg-gradient-to-b from-[#FB923C] to-[#D97706]'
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
                                    className="px-2.5 py-1.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] text-xs font-bold transition cursor-pointer"
                                    title="Edit Referral Sponsor"
                                  >
                                    Sponsor
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => adminLoginAsUser(usr.id)}
                                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-xs cursor-pointer"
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] text-white flex items-center justify-center shadow-md flex-shrink-0">
                    <History className="w-5 sm:w-6 h-5 sm:h-6" />
                  </div>
                  <div>
                    <h2 className="font-jakarta text-base sm:text-lg font-bold text-[#0F172A]">
                      Platform Audit Ledger
                    </h2>
                    <p className="text-xs text-[#475569]">
                      Immutable financial logs covering all ROI distributions, deposits, and payouts.
                    </p>
                  </div>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#0284C7] absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search logs..."
                    value={searchTx}
                    onChange={(e) => setSearchTx(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              {/* Mobile Cards View (< md) */}
              <div className="grid grid-cols-1 gap-2.5 md:hidden">
                {transactions
                  .filter(
                    (tx) =>
                      tx.id.toLowerCase().includes(searchTx.toLowerCase()) ||
                      tx.description.toLowerCase().includes(searchTx.toLowerCase()) ||
                      tx.type.toLowerCase().includes(searchTx.toLowerCase())
                  )
                  .slice(0, 30)
                  .map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3.5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_6px_16px_rgba(2,132,199,0.08)] space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-[#0284C7]">
                          {tx.id}
                        </span>
                        <span className="font-mono text-[10px] font-bold uppercase text-[#0369A1] bg-[#E0F2FE] px-2 py-0.5 rounded-full border border-[#BAE6FD]">
                          {tx.type}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {tx.username || tx.userId}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#15803D] text-xs">
                          Rs {tx.amount.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#475569] leading-relaxed">{tx.description}</p>
                      <div className="text-[10px] text-[#64748B] font-mono text-right">
                        {tx.createdAt?.replace('T', ' ').substring(0, 16)}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Desktop Table View (>= md) */}
              <div className="hidden md:block bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#475569]">
                    <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-jakarta font-bold text-[10px] border-b border-[#BAE6FD]">
                      <tr>
                        <th className="px-4 py-3">TxID</th>
                        <th className="px-4 py-3">Account</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E0F2FE]">
                      {transactions
                        .filter(
                          (tx) =>
                            tx.id.toLowerCase().includes(searchTx.toLowerCase()) ||
                            tx.description.toLowerCase().includes(searchTx.toLowerCase()) ||
                            tx.type.toLowerCase().includes(searchTx.toLowerCase())
                        )
                        .slice(0, 50)
                        .map((tx) => (
                          <tr key={tx.id} className="hover:bg-[#F0F9FF] transition">
                            <td className="px-4 py-3 font-mono text-[10px] font-bold text-[#0284C7]">
                              {tx.id}
                            </td>
                            <td className="px-4 py-3 font-bold text-[#0F172A]">
                              {tx.username || tx.userId}
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-mono text-[10px] font-bold uppercase text-[#0369A1] bg-[#E0F2FE] px-2 py-0.5 rounded-full border border-[#BAE6FD]">
                                {tx.type}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-[#475569]">{tx.description}</td>
                            <td className="px-4 py-3 font-mono font-bold tabular-nums text-[#15803D]">
                              Rs {tx.amount.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-[#64748B] font-mono text-[10px]">
                              {tx.createdAt?.replace('T', ' ').substring(0, 16)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Floating Back to Top Button */}
          {showScrollTop && (
            <button
              id="btn-admin-scroll-top"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white font-bold shadow-[0_10px_25px_rgba(2,132,199,0.35)] hover:from-[#0284C7] hover:to-[#0369A1] active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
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
      {selectedProofImg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-sm">
          <div className="relative max-w-lg w-full bg-white rounded-2xl p-5 border border-[#BAE6FD] shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              onClick={() => setSelectedProofImg(null)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-jakarta text-sm font-bold text-[#0F172A] mb-3">
              Deposit Payment Receipt
            </h3>
            <div className="rounded-xl overflow-hidden bg-[#F0F9FF] border border-[#BAE6FD] max-h-[70vh] flex items-center justify-center">
              <img
                src={selectedProofImg}
                alt="Deposit Proof"
                className="w-full object-contain max-h-[70vh]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectDepositId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              onClick={() => setRejectDepositId(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
              Reject Deposit Request
            </h3>
            <p className="text-xs text-[#475569] mb-4">
              State the specific reason provided to the investor.
            </p>

            <div className="space-y-3">
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Transaction ID already claimed or payment screenshot unreadable..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectDepositId(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              type="button"
              onClick={() => setBalanceModalUser(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center shadow-sm">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-jakarta text-base font-bold text-[#0F172A]">
                  Manage Balance: @{activeBalanceUser.username}
                </h3>
                <p className="text-xs text-[#475569]">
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
                      : 'bg-[#F0F9FF] text-[#475569] border-[#BAE6FD]'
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
                      : 'bg-[#F0F9FF] text-[#475569] border-[#BAE6FD]'
                  }`}
                >
                  - Deduct
                </button>
                <button
                  type="button"
                  onClick={() => setBalanceType('set')}
                  className={`min-h-[40px] py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    balanceType === 'set'
                      ? 'bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white border-transparent shadow-sm'
                      : 'bg-[#F0F9FF] text-[#475569] border-[#BAE6FD]'
                  }`}
                >
                  = Set Exact
                </button>
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              {balanceAmount !== '' && !isNaN(parseFloat(balanceAmount)) && (
                <div className="p-3 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-center justify-between text-xs">
                  <span className="text-[#475569] font-semibold">Resulting Balance</span>
                  <span className="font-mono font-bold tabular-nums text-[#0369A1]">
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
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Audit Log Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g. Leader referral incentive adjustment"
                  value={balanceNote}
                  onChange={(e) => setBalanceNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBalanceModalUser(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white font-bold text-xs shadow-md cursor-pointer"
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F172A]/55 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#BAE6FD] p-5 sm:p-6 text-[#0F172A] relative shadow-[0_24px_60px_rgba(2,132,199,0.28)] space-y-5">
              <button
                type="button"
                onClick={() => setProfileModalUser(null)}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pr-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0EA5E9] to-[#0369A1] text-white flex items-center justify-center shadow-md flex-shrink-0">
                  <UserIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-jakarta text-lg font-bold text-[#0F172A] truncate">
                      {fullName}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        inspectedUser.status === 'active'
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-100 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {inspectedUser.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        inspectedUser.withdrawLocked
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-sky-100 text-sky-700 border border-sky-200'
                      }`}
                    >
                      {inspectedUser.withdrawLocked ? 'Withdraw Locked' : 'Withdraw Open'}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] font-mono mt-0.5">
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
                    accent: 'text-[#0284C7]',
                  },
                  {
                    label: 'Total Withdrawals',
                    value: `Rs ${(inspectedUser.totalWithdraw || 0).toLocaleString()}`,
                    accent: 'text-[#D97706]',
                  },
                  {
                    label: 'Total Invested',
                    value: `Rs ${(inspectedUser.totalInvested || 0).toLocaleString()}`,
                    accent: 'text-[#0F172A]',
                  },
                  {
                    label: 'Team Members',
                    value: `${inspectedUser.teamCount || 0} Users`,
                    accent: 'text-[#4338CA]',
                  },
                  {
                    label: 'Team Commission',
                    value: `Rs ${(inspectedUser.teamCommission || 0).toLocaleString()}`,
                    accent: 'text-[#0369A1]',
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="p-3 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD]"
                  >
                    <span className="text-[10px] font-bold uppercase text-[#64748B] block">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#0284C7] flex-shrink-0" />
                  <span className="text-[#64748B]">Mobile:</span>
                  <span className="font-mono font-bold text-[#0F172A] truncate">
                    {inspectedUser.mobile || 'Not provided'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#0284C7] flex-shrink-0" />
                  <span className="text-[#64748B]">Email:</span>
                  <span className="font-mono text-[#0F172A] truncate">
                    {inspectedUser.email || 'Not provided'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#0284C7] flex-shrink-0" />
                  <span className="text-[#64748B]">Country / Sponsor:</span>
                  <span className="font-semibold text-[#0F172A] truncate">
                    {inspectedUser.country || 'Pakistan'} &bull;{' '}
                    <span className="text-[#0284C7] font-mono">
                      {inspectedUser.referralBy || 'Direct'}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#0284C7] flex-shrink-0" />
                  <span className="text-[#64748B]">Joined:</span>
                  <span className="font-mono text-[#0F172A]">
                    {inspectedUser.createdAt?.replace('T', ' ').substring(0, 16) || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Quick Admin Controls */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#0369A1] tracking-wider block">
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
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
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
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#6366F1] to-[#4338CA] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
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
                        : 'bg-gradient-to-b from-[#FB923C] to-[#D97706]'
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
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] text-xs font-bold cursor-pointer"
                  >
                    Edit Sponsor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileModalUser(null);
                      adminLoginAsUser(inspectedUser.id);
                    }}
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Login As</span>
                  </button>
                </div>
              </div>

              {/* Active / Completed Investment Plans */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-[#0369A1] tracking-wider">
                    Investment Plans ({userOwnedPlans.length})
                  </span>
                </div>
                {userOwnedPlans.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
                    No active or completed plans for this investor yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {userOwnedPlans.map((pl) => (
                      <div
                        key={pl.id}
                        className="p-3 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#0F172A] truncate">{pl.planName}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              pl.status === 'active'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {pl.status}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#475569] font-mono">
                          <span>Rs {pl.price.toLocaleString()}</span>
                          <span>+Rs {pl.dailyEarning.toLocaleString()}/day</span>
                        </div>
                        <div className="text-[10px] text-[#0369A1] font-mono">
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
                <span className="text-[11px] font-bold uppercase text-[#0369A1] tracking-wider block">
                  Recent Transactions ({userRecentTx.length})
                </span>
                {userRecentTx.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
                    No transaction logs recorded for this investor.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] overflow-hidden">
                    {userRecentTx.map((tx) => (
                      <div
                        key={tx.id}
                        className="p-2.5 bg-white flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-[#0F172A] block truncate">
                            {tx.description}
                          </span>
                          <span className="text-[10px] text-[#64748B] font-mono uppercase">
                            {tx.type} &bull; {tx.createdAt?.replace('T', ' ').substring(0, 16)}
                          </span>
                        </div>
                        <span className="font-mono font-bold tabular-nums text-[#0369A1] whitespace-nowrap">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/55 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-5 sm:p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)] space-y-4">
            <button
              type="button"
              onClick={() => setPasswordModalUser(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#4338CA] text-white flex items-center justify-center shadow-sm flex-shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-jakarta text-base font-bold text-[#0F172A]">
                  Change User Password
                </h3>
                <p className="text-xs text-[#475569]">
                  Account: <span className="font-mono font-bold text-[#0284C7]">@{activePasswordUser.username}</span>{' '}
                  {activePasswordUser.mobile ? `(${activePasswordUser.mobile})` : ''}
                </p>
              </div>
            </div>

            <form onSubmit={handleChangeUserPassword} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-[#475569] font-bold">
                    New Login Password (min 6 characters)
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateUserPassword}
                    className="text-[11px] font-bold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                  >
                    Generate Strong
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showNewUserPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Enter new password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewUserPwd(!showNewUserPwd)}
                    className="absolute right-3 top-2.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                    aria-label="Toggle new password visibility"
                  >
                    {showNewUserPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showNewUserPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalUser(null)}
                  disabled={savingPassword}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1] cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#6366F1] to-[#4338CA] text-white font-bold text-xs shadow-md cursor-pointer disabled:opacity-50"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              onClick={() => setShowSearchModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-3">
              Admin Quick Navigation
            </h3>
            <div className="relative mb-4">
              <Search className="w-4 h-4 text-[#0284C7] absolute left-3 top-3" />
              <input
                type="text"
                autoFocus
                placeholder="Filter quick tabs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            <div className="text-[11px] text-[#475569] space-y-2">
              <span className="font-bold text-[#0369A1]">Quick Navigation:</span>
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
                      className="px-3 py-1.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#BAE6FD] text-[#0369A1] font-bold cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              onClick={() => setEditingPlan(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-3">
              Edit Plan: {editingPlan.name}
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                adminUpdatePlan(editingPlan);
                setEditingPlan(null);
              }}
              className="space-y-3"
            >
              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Plan Title
                </label>
                <input
                  type="text"
                  required
                  value={editingPlan.name}
                  onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={editingPlan.price}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, price: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Daily ROI (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={editingPlan.dailyEarning}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, dailyEarning: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Total Target (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={editingPlan.totalEarning}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, totalEarning: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    required
                    value={editingPlan.durationDays}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, durationDays: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white font-bold text-xs shadow-md"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              onClick={() => setShowAddPlanModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-3">
              Create New Investment Plan
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPlan.name) return;
                adminAddPlan({
                  name: newPlan.name,
                  price: Number(newPlan.price),
                  dailyEarning: Number(newPlan.dailyEarning),
                  totalEarning: Number(newPlan.totalEarning),
                  durationDays: Number(newPlan.durationDays),
                  features: newPlan.features.split(',').map((s) => s.trim()),
                  badge: newPlan.badge,
                  popular: newPlan.popular,
                  color: newPlan.color,
                  icon: newPlan.icon,
                });
                setShowAddPlanModal(false);
              }}
              className="space-y-3"
            >
              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Plan Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Ultra Yield"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Price (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPlan.price}
                    onChange={(e) => setNewPlan({ ...newPlan, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Daily Yield (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPlan.dailyEarning}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, dailyEarning: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Total Target (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPlan.totalEarning}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, totalEarning: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPlan.durationDays}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, durationDays: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddPlanModal(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs shadow-md"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-5 sm:p-6 shadow-[0_20px_50px_rgba(2,132,199,0.22)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
                    Assign / Edit Sponsor
                  </h3>
                  <p className="text-xs text-[#475569]">Investor: @{editRefUser.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditRefUser(null)}
                className="p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs space-y-1">
              <span className="text-[10px] text-[#64748B] uppercase font-bold block">
                Current Sponsor Upliner
              </span>
              <span className="font-mono text-[#0284C7] font-bold text-sm block">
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
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                  New Sponsor Username or &lsquo;Direct User&rsquo;
                </label>
                <input
                  type="text"
                  placeholder="e.g. adnansanghri41 or Direct User"
                  value={newRefInput}
                  onChange={(e) => setNewRefInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-[#0F172A] text-xs font-mono focus:outline-none focus:border-[#0284C7]"
                  required
                />
                <p className="text-[10px] text-[#64748B]">
                  Entering a valid username links this user under that sponsor, updating network volume and team counts.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditRefUser(null)}
                  className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs text-[#0369A1] font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRef}
                  className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white text-xs font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-rose-200 p-6 text-[#0F172A] shadow-2xl relative space-y-4">
            <button
              onClick={() => !isResetting && setShowResetModal(false)}
              disabled={isResetting}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A] transition disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-jakarta text-base font-bold text-[#0F172A]">
                Confirm Factory Reset &amp; Data Wipe
              </h3>
              <p className="text-xs text-[#475569] mt-1">
                You are about to execute a complete data purge on the live database.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1.5">
              <span className="font-bold block">The following data will be permanently deleted:</span>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-rose-700">
                <li>All registered user &amp; investor profiles</li>
                <li>All deposit records and transaction slips</li>
                <li>All withdrawal requests and financial history</li>
                <li>All active user investment plans</li>
                <li>All logs, expenses, salary claims, and security audits</li>
              </ul>
              <span className="text-[10px] text-rose-600 italic block pt-1">
                Note: Plan definitions, categories, and site settings will be preserved.
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#0F172A] block">
                Type <span className="font-mono font-bold text-rose-600">RESET</span> to confirm:
              </label>
              <input
                type="text"
                placeholder="RESET"
                value={resetConfirmText}
                disabled={isResetting}
                onChange={(e) => setResetConfirmText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs font-mono font-bold text-[#0F172A] focus:outline-none focus:border-rose-500 uppercase tracking-widest disabled:opacity-50"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                disabled={isResetting}
                className="flex-1 min-h-[40px] py-2.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs text-[#0369A1] font-bold transition disabled:opacity-50"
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
