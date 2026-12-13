import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowRightLeft,
  ArrowUpRight,
  Bell,
  Check,
  Clock,
  Copy,
  Download,
  Headphones,
  History,
  Home,
  Layers,
  Link2,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Radio,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrimeInvestLogo } from '../components/PrimeInvestLogo';
import { ProfitCalculatorModal } from '../components/ProfitCalculatorModal';
import { CommissionTransferModal } from '../components/CommissionTransferModal';
import { PwaInstallModal } from '../components/PwaInstallModal';
import { resolveWhatsAppUrl } from '../utils/whatsapp';

function getTimeUntilMidnight(): { formatted: string; progressPct: number } {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const elapsedSec = 86400 - diffSec;
  const progressPct = Math.min(100, Math.max(4, Math.round((elapsedSec / 86400) * 100)));
  return {
    formatted: `${pad(hrs)}:${pad(mins)}:${pad(secs)}`,
    progressPct,
  };
}

export function DashboardView() {
  const {
    currentUser,
    users,
    plans,
    settings,
    setCurrentView,
    showToast,
    userPlans,
    userLogout,
  } = useApp();
  const [copied, setCopied] = useState(false);
  const [showPwaModal, setShowPwaModal] = useState(false);
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [countdown, setCountdown] = useState(() => getTimeUntilMidnight());

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getTimeUntilMidnight());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Directly registered referral partners in Firestore
  const myReferrals = users.filter(
    (u) =>
      u.referralBy &&
      currentUser?.username &&
      u.referralBy.toLowerCase() === currentUser.username.toLowerCase() &&
      u.id !== currentUser.id
  );
  const effectiveTeamCount = Math.max(currentUser?.teamCount || 0, myReferrals.length);
  const computedTeamVolume = myReferrals.reduce((acc, u) => acc + (u.totalDeposit || 0), 0);
  const effectiveTeamInvestment = Math.max(currentUser?.teamInvestment || 0, computedTeamVolume);

  const referralUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}?ref=${currentUser?.username || 'user'}`
      : `https://systeminvest.com?ref=${currentUser?.username || 'user'}`;

  const handleCopyReferral = () => {
    navigator.clipboard?.writeText(referralUrl);
    setCopied(true);
    showToast('Referral link copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = (urlOrPhone?: string) => {
    const targetUrl = resolveWhatsAppUrl(urlOrPhone);
    if (!targetUrl) {
      showToast('Support channel contact is currently being updated.', 'info');
      return;
    }
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const myAllPlans = useMemo(
    () => userPlans.filter((p) => p.userId === currentUser?.id),
    [userPlans, currentUser?.id]
  );

  const myActivePlans = useMemo(
    () => myAllPlans.filter((p) => p.status === 'active'),
    [myAllPlans]
  );

  const activePlansCount = myActivePlans.length;
  const inactivePlansCount = myAllPlans.filter((p) => p.status === 'completed').length;
  const totalPlansCount = myAllPlans.length;
  const dailyAutomatedYield = myActivePlans.reduce((sum, p) => sum + (p.dailyEarning || 0), 0);

  const formattedBalance = (currentUser?.balance || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const siteName = settings?.siteName || 'System Invest';
  const siteSubtitle = settings?.siteSubtitle || 'Online Investment Platform';
  const referredByLabel =
    !currentUser?.referralBy ||
    currentUser.referralBy === 'Direct User' ||
    currentUser.referralBy === 'Direct Registration'
      ? 'Direct'
      : currentUser.referralBy;

  const isBlocked = currentUser?.status === 'blocked';

  return (
    <div className="w-full min-h-screen bg-[#FBF7EF] text-[#0F172A] flex flex-col relative font-sans antialiased">
      {/* Clean Top Header Bar matching Reference */}
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#EFE8DC] shadow-[0_2px_14px_rgba(10,77,78,0.06)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-[68px] flex items-center justify-between gap-3">
          {/* Left Deep-Teal Menu Button */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-11 h-11 rounded-xl bg-[#0A4D4E] hover:bg-[#073B3C] text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 shadow-xs"
            aria-label="Open Sidebar Menu"
          >
            <Menu className="w-5 h-5 text-white" />
          </button>

          {/* Center Brand Medallion & Wordmark */}
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <PrimeInvestLogo size="md" customLogoUrl={settings?.logoUrl} />
            <div className="text-left min-w-0">
              <span className="font-jakarta text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight leading-none block truncate">
                {siteName}
              </span>
              <span className="text-[11px] font-medium text-[#334155] leading-tight block truncate mt-0.5">
                {siteSubtitle}
              </span>
            </div>
          </button>

          {/* Right Orange Notification Bell */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className="relative w-11 h-11 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B]" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#EA580C] ring-2 ring-[#FFF7ED]" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-14 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl border border-[#EFE8DC] bg-white shadow-[0_14px_36px_rgba(10,77,78,0.16)] z-50 text-xs text-[#0F172A]">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#EFE8DC] mb-2.5">
                  <span className="font-bold flex items-center gap-1.5 text-[#0F172A]">
                    <Bell className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Notifications</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  <div className="p-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB]">
                    <p className="font-semibold text-[#D97706]">Official Notice</p>
                    <p className="mt-1 leading-relaxed text-xs text-[#475569]">
                      {settings.noticeBanner ||
                        'Welcome to System Invest. All investment channels are active.'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-[#BDE7D1] bg-[#E7F7EE]">
                    <p className="font-semibold text-[#0A4D4E]">Automated Payouts</p>
                    <p className="mt-1 leading-relaxed text-xs text-[#475569]">
                      Daily ROI returns are credited automatically every 24 hours.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Drawer Sidebar Menu */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs transition-opacity duration-200"
          />

          <aside className="relative w-72 max-w-[85vw] h-full bg-[#FBF7EF] shadow-[0_12px_36px_rgba(10,77,78,0.22)] flex flex-col justify-between animate-in slide-in-from-left duration-200 z-50 border-r border-[#EFE8DC]">
            <div>
              {/* Drawer Header */}
              <div className="p-4 bg-gradient-to-r from-[#0A4D4E] to-[#063839] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
                  <div>
                    <h2 className="font-jakarta text-sm font-bold text-white">{siteName}</h2>
                    <span className="block text-[11px] font-medium text-[#FCD34D]">
                      Member Console
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-white hover:bg-white/25 cursor-pointer"
                  aria-label="Close Sidebar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* User Badge Card */}
              <div className="p-4">
                <div className="w-full bg-gradient-to-r from-[#0B5A5B] to-[#063839] p-3.5 rounded-2xl text-white flex items-center gap-3 shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B] flex items-center justify-center font-bold text-sm text-[#FCD34D] shrink-0">
                    {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] uppercase tracking-wider text-emerald-100/90 font-semibold">
                      Signed in as
                    </span>
                    <h3 className="text-sm font-bold text-white truncate">
                      {currentUser?.username || 'Guest'}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Sidebar Nav Links */}
              <nav className="px-3 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('dashboard');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <Home className="w-4 h-4 text-[#0A4D4E]" />
                  <span>Dashboard</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('invest-logs');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-[#EA580C]" />
                  <span>My Plans</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('deposit-history');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <History className="w-4 h-4 text-[#15803D]" />
                  <span>Deposit History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('withdraw-history');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <ArrowDownCircle className="w-4 h-4 text-[#F59E0B]" />
                  <span>Withdraw History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('deposit-history');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4 text-[#0A4D4E]" />
                  <span>Transactions</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('referrals');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#7C3AED]" />
                  <span>My Team</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('profile');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#0A4D4E]" />
                  <span>Profile Setting</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('profile');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#0F172A] hover:bg-white cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-[#DB2777]" />
                  <span>Password Change</span>
                </button>

                <div className="pt-2 mt-2 border-t border-[#EFE8DC]">
                  <button
                    type="button"
                    onClick={() => {
                      userLogout();
                      setSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-red-600" />
                    <span>Logout</span>
                  </button>
                </div>
              </nav>
            </div>

            <div className="p-4 border-t border-[#EFE8DC] bg-white/70 text-center text-[11px] text-[#475569]">
              © {new Date().getFullYear()} {siteName}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Container */}
      <main className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3.5 sm:pt-5 pb-28 sm:pb-32 space-y-3.5 sm:space-y-4">
        {/* 1. Hero Welcome & Account Balance Card (Deep Emerald-Teal + Gold) */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0D5A5B] via-[#074445] to-[#042D2E] text-white p-4 sm:p-6 shadow-[0_12px_30px_rgba(7,68,69,0.22)]">
          {/* Subtle Decorative Chart Bars & Golden Curve SVG on Right */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 120"
            className="pointer-events-none absolute right-0 bottom-0 w-44 sm:w-56 h-28 sm:h-32 opacity-40"
          >
            <rect x="64" y="86" width="12" height="28" rx="3" fill="#147D7E" />
            <rect x="84" y="76" width="12" height="38" rx="3" fill="#147D7E" />
            <rect x="104" y="64" width="12" height="50" rx="3" fill="#178B8C" />
            <rect x="124" y="54" width="12" height="60" rx="3" fill="#178B8C" />
            <rect x="144" y="42" width="12" height="72" rx="3" fill="#1B9A9B" />
            <rect x="164" y="28" width="12" height="86" rx="3" fill="#20A8A9" />
            <path
              d="M54 68 L84 52 L112 60 L144 38 L174 22 L196 10"
              fill="none"
              stroke="#34D399"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M8 106 Q 60 88, 108 98 T 218 82"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeOpacity="0.65"
            />
          </svg>

          <div className="relative z-10 flex items-center justify-between gap-3">
            {/* Left Avatar + Greeting + Status */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="relative shrink-0">
                <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full border-2 border-dashed border-[#F59E0B] p-1 bg-[#094849] flex items-center justify-center shadow-inner">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#0A4D4E] flex items-center justify-center text-white font-jakarta text-xl sm:text-2xl font-extrabold shadow-sm">
                    {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                </div>
                <span
                  className="absolute -bottom-0.5 right-0 w-6 h-6 rounded-full bg-gradient-to-b from-[#FBBF24] to-[#D97706] border-2 border-[#074445] flex items-center justify-center text-white shadow-xs"
                  title="Verified Investor"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-emerald-100/90 flex items-center gap-1">
                  <span>Welcome Back</span>
                  <span aria-hidden="true">👋</span>
                </p>
                <h1 className="font-jakarta text-base sm:text-xl font-bold text-white tracking-tight truncate mt-0.5">
                  {currentUser?.username || 'Member'}
                </h1>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      isBlocked
                        ? 'Your account is currently restricted. Contact support.'
                        : 'Account Status: Verified & Active',
                      isBlocked ? 'error' : 'success'
                    )
                  }
                  className="mt-1.5 inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-[#FDE047] via-[#FBBF24] to-[#F59E0B] text-[#0F172A] text-[11px] font-bold shadow-xs cursor-pointer"
                >
                  {isBlocked ? 'Restricted' : 'Account Status'}
                </button>
              </div>
            </div>

            {/* Right Account Balance */}
            <div className="text-right shrink-0">
              <div className="inline-flex items-center justify-end gap-1.5 text-[11px] sm:text-xs text-emerald-100/85 font-medium">
                <span>Account Balance</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
              </div>
              <p className="font-mono tabular-nums text-xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                Rs {formattedBalance}
              </p>
            </div>
          </div>

          {/* Bottom Divider Row: Referred By | Total Plans */}
          <div className="relative z-10 mt-4 pt-3.5 border-t border-white/15 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#FBBF24] shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] text-emerald-100/90 font-medium">
                  Referred By
                </span>
                <span className="block text-xs sm:text-sm font-bold text-white truncate">
                  {referredByLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('invest-logs')}
              className="flex items-center gap-2.5 min-w-0 border-l border-white/15 pl-3 text-left cursor-pointer hover:opacity-90 transition"
            >
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#FBBF24] shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] text-emerald-100/90 font-medium">
                  Total Plans
                </span>
                <span className="block text-xs sm:text-sm font-bold text-white font-mono tabular-nums truncate">
                  {totalPlansCount} {totalPlansCount === 1 ? 'Plan' : 'Plans'}
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* 2. Three Glossy Orange Primary Action Buttons: Deposit | Withdraw | My Plans */}
        <section className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => setCurrentView('plans')}
            className="min-h-[52px] px-2 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-105 text-white border-2 border-white shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex items-center justify-center gap-1.5 sm:gap-2 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4 text-[#FEF08A]" />
            </span>
            <span className="truncate">Deposit</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('withdraw')}
            className="min-h-[52px] px-2 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-105 text-white border-2 border-white shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex items-center justify-center gap-1.5 sm:gap-2 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
              <ArrowDownCircle className="w-4 h-4 text-[#FEF08A]" />
            </span>
            <span className="truncate">Withdraw</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('invest-logs')}
            className="min-h-[52px] px-2 sm:px-4 py-2.5 rounded-2xl bg-gradient-to-b from-[#FB923C] via-[#F97316] to-[#C2410C] hover:brightness-105 text-white border-2 border-white shadow-[0_6px_16px_rgba(234,88,12,0.28)] flex items-center justify-center gap-1.5 sm:gap-2 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 text-[#FEF08A]" />
            </span>
            <span className="truncate">My Plans</span>
          </button>
        </section>

        {/* 3. Your Referral Link Card */}
        <section className="rounded-2xl bg-white border border-[#EFE8DC] p-3.5 sm:p-4 shadow-[0_6px_20px_rgba(10,77,78,0.06)] flex items-center gap-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center shrink-0 text-[#EA580C]">
            <Megaphone className="w-6 h-6" />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs sm:text-sm font-bold text-[#0F172A]">Your Referral Link</h2>
              <button
                type="button"
                onClick={() => setCurrentView('referrals')}
                className="text-[11px] font-bold text-[#0A4D4E] hover:underline cursor-pointer shrink-0"
              >
                Team ({effectiveTeamCount}) →
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]">
                <Link2 className="w-3.5 h-3.5 text-[#0A4D4E] shrink-0" />
                <input
                  type="text"
                  readOnly
                  value={referralUrl}
                  aria-label="Your Referral Link"
                  className="min-w-0 flex-1 bg-transparent text-[11px] sm:text-xs text-[#334155] font-mono focus:outline-none truncate"
                />
              </div>

              <button
                type="button"
                onClick={handleCopyReferral}
                className={`min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl text-white text-xs font-bold shrink-0 whitespace-nowrap flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 cursor-pointer ${
                  copied
                    ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                    : 'bg-gradient-to-b from-[#FB923C] to-[#EA580C]'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* 4. Help & Support Deep-Teal Card with White Pill Support Buttons */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0A4D4E] to-[#063A3B] p-4 sm:p-5 text-white shadow-[0_10px_24px_rgba(6,58,59,0.2)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5 text-[#FBBF24]" />
              <h2 className="text-sm sm:text-base font-bold text-white">Help &amp; Support</h2>
            </div>

            {settings?.helplineNumber && (
              <button
                type="button"
                onClick={() => handleOpenWhatsApp(settings.helplineNumber)}
                className="text-[11px] font-bold text-[#FCD34D] hover:underline cursor-pointer"
              >
                Helpline ({settings.supportHours || '24/7'})
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.adminWhatsApp)}
              className="min-h-[48px] px-2 sm:px-3 py-2 rounded-full bg-white hover:bg-[#FFFBEB] text-[#0F172A] border-b-[3px] border-[#F59E0B] shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                <MessageCircle className="w-3.5 h-3.5" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold leading-tight">
                WhatsApp Admin
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.whatsappGroup)}
              className="min-h-[48px] px-2 sm:px-3 py-2 rounded-full bg-white hover:bg-[#FFFBEB] text-[#0F172A] border-b-[3px] border-[#F59E0B] shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                <Users className="w-3.5 h-3.5" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold leading-tight">
                WhatsApp Group
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.whatsappChannel)}
              className="min-h-[48px] px-2 sm:px-3 py-2 rounded-full bg-white hover:bg-[#FFFBEB] text-[#0F172A] border-b-[3px] border-[#F59E0B] shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                <Radio className="w-3.5 h-3.5" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold leading-tight">
                WhatsApp Channel
              </span>
            </button>
          </div>
        </section>

        {/* 5. Six Pastel Quick-Utility Tiles + Full-Width Verified Row */}
        <section className="rounded-2xl bg-white border border-[#EFE8DC] p-3.5 sm:p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] space-y-2.5 sm:space-y-3">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {/* My Download */}
            <button
              type="button"
              onClick={() => setShowPwaModal(true)}
              className="min-h-[54px] px-2.5 py-2.5 rounded-xl bg-[#E7F7EE] border border-[#BDE7D1] hover:brightness-98 flex items-center justify-center sm:justify-start gap-2 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#16A34A] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Download className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#0F172A] leading-tight">
                My Download
              </span>
            </button>

            {/* My Team */}
            <button
              type="button"
              onClick={() => setCurrentView('referrals')}
              className="min-h-[54px] px-2.5 py-2.5 rounded-xl bg-[#FDF2E6] border border-[#F7D9B9] hover:brightness-98 flex items-center justify-center sm:justify-start gap-2 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Users className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#0F172A] leading-tight">
                My Team
              </span>
            </button>

            {/* Profile */}
            <button
              type="button"
              onClick={() => setCurrentView('profile')}
              className="min-h-[54px] px-2.5 py-2.5 rounded-xl bg-[#EAF4F3] border border-[#C8E1DF] hover:brightness-98 flex items-center justify-center sm:justify-start gap-2 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#0A4D4E] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Settings className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#0F172A] leading-tight">
                Profile
              </span>
            </button>

            {/* Change Password */}
            <button
              type="button"
              onClick={() => setCurrentView('profile')}
              className="min-h-[54px] px-2.5 py-2.5 rounded-xl bg-[#F1ECFD] border border-[#D8CCF9] hover:brightness-98 flex items-center justify-center sm:justify-start gap-2 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Lock className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#0F172A] leading-tight">
                Change Password
              </span>
            </button>

            {/* Transaction */}
            <button
              type="button"
              onClick={() => setCurrentView('deposit-history')}
              className="min-h-[54px] px-2.5 py-2.5 rounded-xl bg-[#FDF6E4] border border-[#F7E1AC] hover:brightness-98 flex items-center justify-center sm:justify-start gap-2 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0 shadow-xs">
                <ArrowRightLeft className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#0F172A] leading-tight">
                Transaction
              </span>
            </button>

            {/* Logout */}
            <button
              type="button"
              onClick={() => userLogout()}
              className="min-h-[54px] px-2.5 py-2.5 rounded-xl bg-[#FCEBEE] border border-[#F7C6CE] hover:brightness-98 flex items-center justify-center sm:justify-start gap-2 transition-transform active:scale-95 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#DC2626] text-white flex items-center justify-center shrink-0 shadow-xs">
                <LogOut className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#0F172A] leading-tight">
                Logout
              </span>
            </button>
          </div>

          {/* Full-Width Verified Bar */}
          <button
            type="button"
            onClick={() =>
              showToast(
                isBlocked
                  ? 'Account status is restricted. Reach out to support.'
                  : 'Your Account is Verified.',
                isBlocked ? 'error' : 'success'
              )
            }
            className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs sm:text-sm transition cursor-pointer ${
              isBlocked
                ? 'bg-[#FCEBEE] border-[#F7C6CE] text-[#B91C1C]'
                : 'bg-[#E6F7EE] border-[#BDE7D1] text-[#0F172A]'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-white ${
                isBlocked ? 'bg-[#DC2626]' : 'bg-[#15803D]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span>{isBlocked ? 'Account Restricted' : 'Verified'}</span>
          </button>
        </section>

        {/* 6. My Status | Your Investment Overview Section */}
        <section className="rounded-2xl overflow-hidden shadow-[0_10px_26px_rgba(10,77,78,0.08)] border border-[#EFE8DC] bg-white">
          {/* Deep-Teal Header Banner with Orange Wave */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#0A4D4E] to-[#063A3B] px-4 py-4 sm:px-6 sm:py-5 text-white flex items-center justify-between">
            <div className="relative z-10 flex items-center gap-2.5 flex-wrap">
              <span className="w-6 h-6 rounded-md bg-white/15 flex items-center justify-center text-[#FBBF24]">
                <Layers className="w-3.5 h-3.5" />
              </span>
              <h2 className="font-jakarta text-base sm:text-lg font-bold tracking-tight text-white">
                My Status
              </h2>
              <span className="text-white/40">|</span>
              <span className="text-xs sm:text-sm font-medium text-emerald-100/90">
                Your Investment Overview
              </span>
            </div>

            <svg
              aria-hidden="true"
              viewBox="0 0 180 64"
              className="pointer-events-none absolute right-0 bottom-0 w-36 sm:w-48 h-16"
            >
              <path
                d="M10 64 C 45 55, 65 25, 96 36 C 122 45, 145 12, 180 8 L 180 64 Z"
                fill="#EA580C"
              />
            </svg>
          </div>

          {/* 2-Column Mobile / 4-Column Desktop Status Cards */}
          <div className="p-3.5 sm:p-5 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            <div className="p-3.5 rounded-xl bg-[#EAF8F0] border border-[#C6EBD6] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#475569] block truncate">
                  Total Deposit
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0F172A] block truncate">
                  Rs {currentUser?.totalDeposit?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FDF2E8] border border-[#F8DAC0] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#475569] block truncate">
                  Total Withdraw
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0F172A] block truncate">
                  Rs {currentUser?.totalWithdraw?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FEF6E4] border border-[#F8E2B0] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#475569] block truncate">
                  Pending Deposit
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#D97706] block truncate">
                  Rs {currentUser?.pendingDeposit?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#EAF4F3] border border-[#C8E1DF] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#0A4D4E] text-white flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#334155] block truncate">
                  Team Support
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0A4D4E] block truncate">
                  {effectiveTeamCount}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#E7F7F5] border border-[#BCE8E2] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#0D9488] text-white flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#475569] block truncate">
                  Team Deposit
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0F172A] block truncate">
                  Rs {effectiveTeamInvestment?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FCEEEF] border border-[#F6CBD0] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#E11D48] text-white flex items-center justify-center shrink-0">
                <ArrowDownCircle className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#475569] block truncate">
                  Team Withdraw
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0F172A] block truncate">
                  Rs 0
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F1ECFD] border border-[#D9CDF8] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#475569] block truncate">
                  Active Plans
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#6D28D9] block truncate">
                  {activePlansCount}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F1F5F9] border border-[#CBD5E1] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#475569] text-white flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#475569] block truncate">
                  Inactive Plans
                </span>
                <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#475569] block truncate">
                  {inactivePlansCount}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Automated 24h Payout Timer & Active Plans Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
          <section className="lg:col-span-5 rounded-2xl bg-white border border-[#EFE8DC] p-4 sm:p-5 shadow-[0_6px_20px_rgba(10,77,78,0.06)] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A4D4E]">
                <Clock className="w-4 h-4 text-[#EA580C]" />
                <span>Automated 24h Payout Timer</span>
              </div>
              <p className="font-mono tabular-nums text-2xl font-extrabold text-[#0F172A] mt-1">
                {countdown.formatted}
              </p>
              <p className="text-[11px] font-semibold text-[#15803D] mt-0.5 tabular-nums">
                {activePlansCount > 0
                  ? `${activePlansCount} Active · +Rs ${dailyAutomatedYield.toLocaleString()}/day`
                  : 'Subscribe a plan to start daily ROI'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCalcModal(true)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#E7F7EE] hover:bg-[#D1F2DF] border border-[#BDE7D1] text-[#0A4D4E] text-xs font-bold shrink-0 cursor-pointer"
            >
              ROI Calculator
            </button>
          </section>

          <section className="lg:col-span-7 rounded-2xl bg-white border border-[#EFE8DC] p-3.5 sm:p-4 shadow-[0_6px_20px_rgba(10,77,78,0.06)] flex items-center gap-2.5 overflow-hidden">
            <button
              type="button"
              onClick={() => setCurrentView('plans')}
              className="shrink-0 px-3.5 py-2.5 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063A3B] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer min-h-[44px]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FCD34D]" />
              <span>Plans</span>
            </button>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 pr-1">
              {plans.map((plan, idx) => {
                const badgeColors = [
                  'bg-[#E7F7EE] text-[#15803D] border-[#BDE7D1]',
                  'bg-[#FDF2E6] text-[#C2410C] border-[#F7D9B9]',
                  'bg-[#EAF4F3] text-[#0A4D4E] border-[#C8E1DF]',
                  'bg-[#FEF7E6] text-[#B45309] border-[#F7E1AC]',
                ];
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setCurrentView('plans')}
                    className={`shrink-0 px-3 py-1.5 rounded-xl border text-left transition-transform active:scale-95 cursor-pointer ${
                      badgeColors[idx % badgeColors.length]
                    }`}
                  >
                    <span className="block text-[11px] font-bold leading-tight whitespace-nowrap">
                      {plan.name}
                    </span>
                    <span className="block text-[11px] font-mono font-bold tabular-nums whitespace-nowrap">
                      Rs {plan.price.toLocaleString()} · +Rs {plan.dailyEarning}/d
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Modals */}
      <ProfitCalculatorModal
        isOpen={showCalcModal}
        onClose={() => setShowCalcModal(false)}
      />

      <CommissionTransferModal
        isOpen={showTransferModal}
        onClose={() => setShowTransferModal(false)}
      />

      <PwaInstallModal
        isOpen={showPwaModal}
        onClose={() => setShowPwaModal(false)}
        siteName={siteName}
        logoUrl={settings?.logoUrl}
      />
    </div>
  );
}
