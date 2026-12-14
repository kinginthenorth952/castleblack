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
import { ThemeToggle } from '../components/ThemeToggle';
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
    <div className="w-full min-h-screen bg-[#FDF8F1] dark:bg-[#0B0807] text-[#111827] dark:text-[#FAF7F2] flex flex-col relative font-sans antialiased transition-colors duration-300">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 w-full bg-[#FDF8F1]/92 dark:bg-[#140F0D]/92 backdrop-blur-md border-b border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_4px_18px_rgba(234,88,12,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.45)] transition-colors duration-300">
        <div className="max-w-5xl mx-auto pr-3 sm:pr-6 h-[68px] flex items-center justify-between gap-2.5">
          {/* Left Flush Molten-Orange Curved Menu Tab + Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="w-[58px] sm:w-[64px] h-[56px] rounded-r-2xl bg-gradient-to-b from-[#FB923C] via-[#EA580C] to-[#9A3412] hover:brightness-110 text-white flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 shadow-[0_4px_16px_rgba(234,88,12,0.35)]"
              aria-label="Open Sidebar Menu"
            >
              <Menu className="w-6 h-6 text-white stroke-[2.4]" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            >
              <PrimeInvestLogo size="md" customLogoUrl={settings?.logoUrl} />
              <div className="text-left min-w-0">
                <span className="font-jakarta text-lg sm:text-xl font-extrabold text-[#111827] dark:text-[#FAF7F2] tracking-tight leading-tight block truncate">
                  {siteName}
                </span>
                <span className="text-[11px] font-semibold text-[#57534E] dark:text-[#D6CFC7] leading-tight block truncate">
                  {siteSubtitle}
                </span>
              </div>
            </button>
          </div>

          {/* Right Theme Toggle + 3D Amber Notification Bell */}
          <div className="relative flex items-center gap-2 shrink-0">
            <ThemeToggle variant="header-ivory" id="dashboard-header-theme-toggle" />

            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className="relative w-11 h-11 rounded-xl hover:bg-[#FFF3E6] dark:hover:bg-[#1F1510] flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label="Notifications"
            >
              <svg
                viewBox="0 0 36 36"
                className="w-7 h-7 drop-shadow-[0_3px_6px_rgba(234,88,12,0.3)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="bellGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FCD34D" />
                    <stop offset="55%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                </defs>
                <circle cx="18" cy="5.5" r="2.2" fill="#D97706" />
                <path
                  d="M18 6.5C12.8 6.5 9.5 10.2 9.5 15.2V21.5L7 25.5C6.6 26.2 7.1 27 7.9 27H28.1C28.9 27 29.4 26.2 29 25.5L26.5 21.5V15.2C26.5 10.2 23.2 6.5 18 6.5Z"
                  fill="url(#bellGrad)"
                />
                <path d="M14.5 27.5C15 29.6 16.4 31 18 31C19.6 31 21 29.6 21.5 27.5H14.5Z" fill="#B45309" />
                <circle cx="27" cy="9" r="4" fill="#F97316" stroke="#FAF6EE" strokeWidth="1.5" />
              </svg>
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-13 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl border border-[#EFE2D1] dark:border-[#2D2019] bg-white dark:bg-[#140F0D] shadow-[0_14px_36px_rgba(234,88,12,0.16)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.6)] z-50 text-xs text-[#111827] dark:text-[#FAF7F2]">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#EFE2D1] dark:border-[#2D2019] mb-2.5">
                  <span className="font-bold flex items-center gap-1.5 text-[#111827] dark:text-[#FAF7F2]">
                    <Bell className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                    <span>Notifications</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-lg text-[#57534E] dark:text-[#D6CFC7] hover:text-[#111827] dark:hover:text-white hover:bg-[#FFF3E6] dark:hover:bg-[#1F1510] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  <div className="p-3 rounded-xl border border-[#FDBA74]/60 dark:border-orange-800/50 bg-[#FFF7ED] dark:bg-orange-950/35">
                    <p className="font-semibold text-[#C2410C] dark:text-[#FB923C]">Official Notice</p>
                    <p className="mt-1 leading-relaxed text-xs text-[#374151] dark:text-[#D6CFC7]">
                      {settings.noticeBanner ||
                        'Welcome to System Invest. All investment channels are active.'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-[#BDE7D1] dark:border-emerald-800/50 bg-[#ECFDF5] dark:bg-emerald-950/35">
                    <p className="font-semibold text-[#15803D] dark:text-emerald-400">Automated Payouts</p>
                    <p className="mt-1 leading-relaxed text-xs text-[#374151] dark:text-[#D6CFC7]">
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
            className="fixed inset-0 bg-[#111827]/45 dark:bg-black/70 backdrop-blur-xs transition-opacity duration-200"
          />

          <aside className="relative w-72 max-w-[85vw] h-full bg-[#FDF8F1] dark:bg-[#0E0A08] shadow-[0_14px_40px_rgba(234,88,12,0.22)] dark:shadow-[0_16px_44px_rgba(0,0,0,0.7)] flex flex-col justify-between animate-in slide-in-from-left duration-200 z-50 border-r border-[#EFE2D1] dark:border-[#2D2019]">
            <div>
              {/* Drawer Header */}
              <div className="p-4 bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#F97316] text-white flex items-center justify-between shadow-[0_4px_16px_rgba(234,88,12,0.24)]">
                <div className="flex items-center gap-2.5">
                  <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
                  <div>
                    <h2 className="font-jakarta text-sm font-bold text-white">{siteName}</h2>
                    <span className="block text-[11px] font-medium text-[#FEF08A]">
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
                <div className="w-full bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#C2410C] p-3.5 rounded-2xl text-white flex items-center gap-3 shadow-[0_6px_18px_rgba(234,88,12,0.24)]">
                  <div className="w-10 h-10 rounded-full bg-[#F59E0B]/25 border border-[#FBBF24] flex items-center justify-center font-bold text-sm text-[#FEF08A] shrink-0">
                    {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] uppercase tracking-wider text-orange-100/90 font-semibold">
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
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <Home className="w-4 h-4 text-[#C2410C] dark:text-[#FB923C]" />
                  <span>Dashboard</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('invest-logs');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
                  <span>My Plans</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('deposit-history');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <History className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                  <span>Deposit History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('withdraw-history');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <ArrowDownCircle className="w-4 h-4 text-[#D97706] dark:text-amber-400" />
                  <span>Withdraw History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('deposit-history');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4 text-[#C2410C] dark:text-[#FB923C]" />
                  <span>Transactions</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('referrals');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#D97706] dark:text-amber-400" />
                  <span>My Team</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('profile');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
                  <span>Profile Setting</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('profile');
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-[#111827] dark:text-[#FAF7F2] hover:bg-[#FFF3E6] dark:hover:bg-[#19120F] cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-[#B45309] dark:text-amber-400" />
                  <span>Password Change</span>
                </button>

                <div className="pt-2 mt-2 border-t border-[#EFE2D1] dark:border-[#2D2019]">
                  <button
                    type="button"
                    onClick={() => {
                      userLogout();
                      setSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors duration-200 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <span>Logout</span>
                  </button>
                </div>
              </nav>
            </div>

            <div className="p-4 border-t border-[#EFE2D1] dark:border-[#2D2019] bg-white/75 dark:bg-[#140F0D]/85 text-center text-[11px] text-[#57534E] dark:text-[#D6CFC7]">
              © {new Date().getFullYear()} {siteName}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Container */}
      <main className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3.5 sm:pt-5 pb-28 sm:pb-32 space-y-3.5 sm:space-y-4">
        {/* 1. Hero Profile & Account Balance Card */}
        <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#7C2D12] via-[#C2410C] to-[#EA580C] text-white pt-4 px-4 sm:pt-6 sm:px-6 pb-0 border border-[#FED7AA]/30 shadow-[0_14px_36px_rgba(234,88,12,0.34)]">
          {/* Subtle Top Specular Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/15 to-transparent"
          />

          {/* Decorative Ascending Chart Bars & Golden Curve SVG on Right */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 130"
            className="pointer-events-none absolute right-0 bottom-4 w-48 sm:w-64 h-32 sm:h-36 opacity-55"
          >
            <rect x="78" y="88" width="12" height="32" rx="2" fill="#9A3412" />
            <rect x="96" y="76" width="12" height="44" rx="2" fill="#C2410C" />
            <rect x="114" y="64" width="12" height="56" rx="2" fill="#EA580C" />
            <rect x="132" y="52" width="12" height="68" rx="2" fill="#F97316" />
            <rect x="150" y="38" width="12" height="82" rx="2" fill="#FB923C" />
            <rect x="168" y="24" width="12" height="96" rx="2" fill="#FDBA74" />
            <path
              d="M62 72 L96 54 L120 62 L152 38 L178 20 L196 10"
              fill="none"
              stroke="#FEF08A"
              strokeOpacity="0.65"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <polygon points="198,8 190,10 195,16" fill="#FEF08A" fillOpacity="0.8" />
            <path
              d="M0 112 Q 52 94, 96 108 T 184 96 T 240 68"
              fill="none"
              stroke="#FDE047"
              strokeWidth="1.8"
              strokeOpacity="0.7"
            />
          </svg>

          {/* Top Row: Avatar + Greeting + Account Balance */}
          <div className="relative z-10 flex items-center justify-between gap-2.5 sm:gap-5 pb-4">
            {/* Left Avatar + Greeting + Account Status */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="relative shrink-0">
                <div className="w-[70px] h-[70px] sm:w-[82px] sm:h-[82px] rounded-full border-2 border-dashed border-[#FEF08A] p-1 bg-[#7C2D12] shadow-[0_4px_14px_rgba(0,0,0,0.3)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-b from-[#E2E8F0] via-[#CBD5E1] to-[#94A3B8] border-2 border-[#0F172A]/20 flex items-center justify-center relative">
                    {/* Stylized Executive Investor Portrait SVG */}
                    <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
                      <defs>
                        <linearGradient id="suitGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#1E293B" />
                          <stop offset="100%" stopColor="#0F172A" />
                        </linearGradient>
                      </defs>
                      <circle cx="32" cy="32" r="32" fill="#E2E8F0" />
                      {/* Shoulders / Suit */}
                      <path d="M10 64 C10 47, 21 42, 32 42 C43 42, 54 47, 54 64 Z" fill="url(#suitGrad)" />
                      {/* Shirt V-neck & Tie */}
                      <polygon points="26,43 32,57 38,43" fill="#FFFFFF" />
                      <polygon points="30.5,45 33.5,45 34,55 32,58 30,55" fill="#EA580C" />
                      {/* Neck & Head */}
                      <rect x="27.5" y="34" width="9" height="10" rx="4" fill="#E8B89A" />
                      <ellipse cx="32" cy="26" rx="10.5" ry="12" fill="#F2C8AC" />
                      {/* Hair */}
                      <path
                        d="M21 25 C21 15, 27 11, 33 11 C40 11, 43.5 16, 43 24 C41.5 20, 38 18, 32 18.5 C26.5 19, 23 21, 21 25 Z"
                        fill="#1E293B"
                      />
                      {/* Subtle Beard / Jaw */}
                      <path
                        d="M22.5 29 C23 35.5, 27 38.5, 32 38.5 C37 38.5, 41 35.5, 41.5 29 C40 32.5, 36.5 34.5, 32 34.5 C27.5 34.5, 24 32.5, 22.5 29 Z"
                        fill="#334155"
                        fillOpacity="0.65"
                      />
                      {/* Eyes & Friendly Smile */}
                      <circle cx="28" cy="25.5" r="1.2" fill="#0F172A" />
                      <circle cx="36" cy="25.5" r="1.2" fill="#0F172A" />
                      <path d="M29 31.5 Q32 33.5 35 31.5" fill="none" stroke="#9A3412" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
                {/* Bottom-Right VIP Crown Badge */}
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#C2410C] border-2 border-[#7C2D12] flex items-center justify-center text-white shadow-md"
                  title={isBlocked ? 'Restricted Account' : 'Verified Member'}
                >
                  <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 fill-white" aria-hidden="true">
                    <path d="M3 14.5L2 6.5L6.5 9.5L10 4.5L13.5 9.5L18 6.5L17 14.5H3ZM3.5 16H16.5V17.5H3.5V16Z" />
                  </svg>
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-orange-100/95 flex items-center gap-1">
                  <span>Welcome Back</span>
                  <span aria-hidden="true">👋</span>
                </p>
                <h1 className="font-jakarta text-base sm:text-xl font-extrabold text-white tracking-tight truncate mt-0.5">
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
                  className={`mt-1.5 inline-flex items-center px-3.5 py-1 rounded-xl text-[11px] font-extrabold border transition-transform active:scale-95 cursor-pointer ${
                    isBlocked
                      ? 'bg-gradient-to-b from-[#FCA5A5] to-[#DC2626] text-white border-white/50 shadow-[0_2px_0_#991B1B]'
                      : 'bg-gradient-to-b from-[#FEF08A] via-[#FBBF24] to-[#D97706] text-[#111827] border-[#FEF3C7]/80 shadow-[0_2px_0_#92400E,0_4px_10px_rgba(0,0,0,0.2)]'
                  }`}
                >
                  {isBlocked ? 'Restricted' : 'Account Status'}
                </button>
              </div>
            </div>

            {/* Right Account Balance */}
            <div className="text-right shrink-0 border-l border-white/20 pl-3 sm:pl-6 py-1">
              <div className="inline-flex items-center justify-end gap-1.5 text-[11px] sm:text-xs text-orange-100/95 font-medium">
                <span className="w-2.5 h-2.5 rounded-[2px] border border-orange-200/80 flex items-center justify-center">
                  <span className="w-1 h-1 bg-orange-200/90 rounded-[1px]" />
                </span>
                <span>Account Balance</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
              </div>
              <p className="font-jakarta tabular-nums text-xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                Rs {formattedBalance}
              </p>
            </div>
          </div>

          {/* Bottom Inset Bar: Referred By | Total Plans */}
          <div className="relative z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-black/20 border-t border-white/15 grid grid-cols-2 divide-x divide-white/15">
            <div className="flex items-center gap-2.5 sm:gap-3 pr-2 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/12 border border-white/15 flex items-center justify-center text-[#FEF08A] shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] text-orange-100/90 font-medium">
                  Referred By
                </span>
                <span className="block text-xs sm:text-sm font-extrabold text-white truncate">
                  {referredByLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('invest-logs')}
              className="flex items-center gap-2.5 sm:gap-3 pl-3.5 sm:pl-5 text-left min-w-0 cursor-pointer hover:opacity-90 transition"
            >
              <div className="w-9 h-9 rounded-xl bg-white/12 border border-white/15 flex items-center justify-center text-[#FEF08A] shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] text-orange-100/90 font-medium">
                  Total Plans
                </span>
                <span className="block text-xs sm:text-sm font-extrabold text-white tabular-nums truncate">
                  {totalPlansCount} {totalPlansCount === 1 ? 'Plan' : 'Plans'}
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* 2. Three Tactile 3D Orange Primary Buttons: Deposit | Withdraw | My Plans */}
        <section className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => setCurrentView('plans')}
            className="relative overflow-hidden min-h-[54px] px-2 sm:px-4 py-2.5 rounded-[18px] bg-gradient-to-b from-[#FDBA74] via-[#F97316] to-[#C2410C] hover:brightness-105 text-white border-[2.5px] border-white dark:border-[#2D2019] shadow-[0_4px_0_#9A3412,0_10px_24px_rgba(234,88,12,0.32)] flex items-center justify-center gap-1.5 sm:gap-2.5 font-extrabold text-xs sm:text-sm transition-transform active:translate-y-0.5 cursor-pointer"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0.5 h-2.5 rounded-full bg-white/30 blur-[1px]" />
            <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-xs" aria-hidden="true">
              <rect x="2" y="6" width="20" height="15" rx="3.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.2" />
              <rect x="14" y="10.5" width="9" height="6" rx="2" fill="#FEF3C7" stroke="#92400E" strokeWidth="1" />
              <circle cx="17" cy="13.5" r="1.1" fill="#92400E" />
              <circle cx="22" cy="21" r="5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="1.4" />
              <path d="M22 18.8V23.2M19.8 21H24.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="truncate relative z-10">Deposit</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('withdraw')}
            className="relative overflow-hidden min-h-[54px] px-2 sm:px-4 py-2.5 rounded-[18px] bg-gradient-to-b from-[#FDBA74] via-[#F97316] to-[#C2410C] hover:brightness-105 text-white border-[2.5px] border-white dark:border-[#2D2019] shadow-[0_4px_0_#9A3412,0_10px_24px_rgba(234,88,12,0.32)] flex items-center justify-center gap-1.5 sm:gap-2.5 font-extrabold text-xs sm:text-sm transition-transform active:translate-y-0.5 cursor-pointer"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0.5 h-2.5 rounded-full bg-white/30 blur-[1px]" />
            <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-xs" aria-hidden="true">
              <rect x="2" y="6" width="20" height="15" rx="3.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.2" />
              <rect x="14" y="10.5" width="9" height="6" rx="2" fill="#FEF3C7" stroke="#92400E" strokeWidth="1" />
              <circle cx="17" cy="13.5" r="1.1" fill="#92400E" />
              <circle cx="22" cy="21" r="5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="1.4" />
              <path d="M22 23.2V18.8M20 20.8L22 18.8L24 20.8" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="truncate relative z-10">Withdraw</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('invest-logs')}
            className="relative overflow-hidden min-h-[54px] px-2 sm:px-4 py-2.5 rounded-[18px] bg-gradient-to-b from-[#FDBA74] via-[#F97316] to-[#C2410C] hover:brightness-105 text-white border-[2.5px] border-white dark:border-[#2D2019] shadow-[0_4px_0_#9A3412,0_10px_24px_rgba(234,88,12,0.32)] flex items-center justify-center gap-1.5 sm:gap-2.5 font-extrabold text-xs sm:text-sm transition-transform active:translate-y-0.5 cursor-pointer"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0.5 h-2.5 rounded-full bg-white/30 blur-[1px]" />
            <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-xs" aria-hidden="true">
              <path d="M14 4L24 9.5L14 15L4 9.5L14 4Z" fill="#FEF08A" stroke="#92400E" strokeWidth="1.1" strokeLinejoin="round" />
              <path d="M4 14L14 19.5L24 14" fill="none" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 18.5L14 24L24 18.5" fill="none" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="truncate relative z-10">My Plans</span>
          </button>
        </section>

        {/* 3. Your Referral Link Card */}
        <section className="rounded-[20px] bg-gradient-to-b from-white to-[#FFF9F2] dark:from-[#140F0D] dark:to-[#19120F] border-2 border-[#EFE2D1] dark:border-[#2D2019] p-3.5 sm:p-4 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex items-center gap-3 sm:gap-4">
          {/* Colorful 3D Loudspeaker / Megaphone Graphic */}
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#FFF3E6] dark:bg-[#1F1510] border border-[#EFE2D1] dark:border-[#2D2019] shadow-inner flex items-center justify-center shrink-0">
            <svg viewBox="0 0 48 48" className="w-11 h-11 sm:w-12 sm:h-12" aria-hidden="true">
              <path d="M11 21L30 12V34L11 25V21Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
              <path d="M26 13.8L31 11.5V34.5L26 32.2V13.8Z" fill="#EA580C" />
              <rect x="7" y="20" width="6" height="6" rx="2" fill="#F97316" />
              <path d="M14 26L17.5 34.5C18 35.7 19.8 35.8 20.5 34.6L21.5 32.5L18.5 26" fill="#C2410C" />
              <path d="M35 17L40 14" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M36 23H42" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M35 29L40 32" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-jakarta text-sm sm:text-base font-extrabold text-[#111827] dark:text-[#FAF7F2]">
                Your Referral Link
              </h2>
              <button
                type="button"
                onClick={() => setCurrentView('referrals')}
                className="text-[11px] font-bold text-[#C2410C] dark:text-[#FB923C] hover:underline cursor-pointer shrink-0"
              >
                Team ({effectiveTeamCount}) →
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#E3CCA9] dark:border-[#3D2A1F] bg-white dark:bg-[#0B0807] shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)]">
                <Link2 className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] shrink-0" />
                <input
                  type="text"
                  readOnly
                  value={referralUrl}
                  aria-label="Your Referral Link"
                  className="min-w-0 flex-1 bg-transparent text-[11px] sm:text-xs text-[#374151] dark:text-[#FAF7F2] font-mono focus:outline-none truncate"
                />
              </div>

              <button
                type="button"
                onClick={handleCopyReferral}
                className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl border-2 border-white dark:border-[#2D2019] text-white text-xs font-extrabold shrink-0 whitespace-nowrap flex items-center gap-1.5 transition-transform active:translate-y-0.5 cursor-pointer ${
                  copied
                    ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D] shadow-[0_3px_0_#166534,0_5px_12px_rgba(21,128,61,0.25)]'
                    : 'bg-gradient-to-b from-[#FDBA74] via-[#F97316] to-[#C2410C] shadow-[0_3px_0_#9A3412,0_6px_16px_rgba(234,88,12,0.3)]'
                }`}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-white" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#FEF08A]" />
                )}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* 4. Help & Support Glowing Orange Card */}
        <section className="rounded-[22px] bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] p-4 sm:p-5 text-white shadow-[0_12px_28px_rgba(234,88,12,0.28)] border border-[#FDBA74]/35 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center text-[#FEF08A]">
                <Headphones className="w-4 h-4" />
              </span>
              <h2 className="font-jakarta text-sm sm:text-base font-extrabold text-white">
                Help &amp; Support
              </h2>
            </div>

            {settings?.helplineNumber && (
              <button
                type="button"
                onClick={() => handleOpenWhatsApp(settings.helplineNumber)}
                className="text-[11px] font-bold text-[#FEF08A] hover:underline cursor-pointer"
              >
                Helpline ({settings.supportHours || '24/7'})
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.adminWhatsApp)}
              className="min-h-[50px] px-2 sm:px-4 py-2 rounded-2xl bg-gradient-to-b from-white to-[#FFF9F2] dark:from-[#19120F] dark:to-[#140F0D] hover:to-[#FFF3E6] dark:hover:to-[#241914] text-[#111827] dark:text-[#FAF7F2] border-b-[4px] border-[#F59E0B] shadow-[0_6px_14px_rgba(0,0,0,0.22)] flex items-center justify-center gap-1.5 sm:gap-2 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-7 h-7 rounded-xl bg-[#22C55E] text-white flex items-center justify-center shrink-0 shadow-xs">
                <MessageCircle className="w-4 h-4 fill-white/20" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold leading-tight text-[#111827] dark:text-[#FAF7F2]">
                WhatsApp
                <span className="block sm:inline sm:ml-1">Admin</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.whatsappGroup)}
              className="min-h-[50px] px-2 sm:px-4 py-2 rounded-2xl bg-gradient-to-b from-white to-[#FFF9F2] dark:from-[#19120F] dark:to-[#140F0D] hover:to-[#FFF3E6] dark:hover:to-[#241914] text-[#111827] dark:text-[#FAF7F2] border-b-[4px] border-[#F59E0B] shadow-[0_6px_14px_rgba(0,0,0,0.22)] flex items-center justify-center gap-1.5 sm:gap-2 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-7 h-7 rounded-xl bg-[#22C55E] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Users className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold leading-tight text-[#111827] dark:text-[#FAF7F2]">
                WhatsApp
                <span className="block sm:inline sm:ml-1">Group</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.whatsappChannel)}
              className="min-h-[50px] px-2 sm:px-4 py-2 rounded-2xl bg-gradient-to-b from-white to-[#FFF9F2] dark:from-[#19120F] dark:to-[#140F0D] hover:to-[#FFF3E6] dark:hover:to-[#241914] text-[#111827] dark:text-[#FAF7F2] border-b-[4px] border-[#F59E0B] shadow-[0_6px_14px_rgba(0,0,0,0.22)] flex items-center justify-center gap-1.5 sm:gap-2 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-7 h-7 rounded-xl bg-[#22C55E] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Megaphone className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold leading-tight text-[#111827] dark:text-[#FAF7F2]">
                WhatsApp
                <span className="block sm:inline sm:ml-1">Channel</span>
              </span>
            </button>
          </div>
        </section>

        {/* 5. Six Tactile Utility Tiles + Full-Width Verified Bar */}
        <section className="rounded-[22px] bg-[#FFFDF9] dark:bg-[#140F0D] border-2 border-[#EFE2D1] dark:border-[#2D2019] p-3.5 sm:p-4 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] space-y-3">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {/* My Download */}
            <button
              type="button"
              onClick={() => setShowPwaModal(true)}
              className="min-h-[56px] px-2 sm:px-3 py-2.5 rounded-xl bg-gradient-to-b from-[#DCFCE7] to-[#D1FAE5] dark:from-emerald-950/75 dark:to-emerald-900/45 border border-white dark:border-emerald-800/50 shadow-[0_3px_0_#A7F3D0,0_4px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_3px_0_rgba(16,185,129,0.28)] hover:brightness-98 dark:hover:brightness-110 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#16A34A] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Download className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-[#111827] dark:text-[#FAF7F2] leading-tight">
                My Download
              </span>
            </button>

            {/* My Team */}
            <button
              type="button"
              onClick={() => setCurrentView('referrals')}
              className="min-h-[56px] px-2 sm:px-3 py-2.5 rounded-xl bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] dark:from-orange-950/70 dark:to-orange-900/40 border border-white dark:border-orange-800/50 shadow-[0_3px_0_#FED7AA,0_4px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_3px_0_rgba(249,115,22,0.28)] hover:brightness-98 dark:hover:brightness-110 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Users className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-[#111827] dark:text-[#FAF7F2] leading-tight">
                My Team
              </span>
            </button>

            {/* Profile */}
            <button
              type="button"
              onClick={() => setCurrentView('profile')}
              className="min-h-[56px] px-2 sm:px-3 py-2.5 rounded-xl bg-gradient-to-b from-[#FFF3E6] to-[#FFE4C7] dark:from-orange-950/75 dark:to-orange-900/45 border border-white dark:border-orange-800/50 shadow-[0_3px_0_#FDBA74,0_4px_10px_rgba(234,88,12,0.08)] dark:shadow-[0_3px_0_rgba(234,88,12,0.28)] hover:brightness-98 dark:hover:brightness-110 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#C2410C] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Settings className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-[#111827] dark:text-[#FAF7F2] leading-tight">
                Profile
              </span>
            </button>

            {/* Change Password */}
            <button
              type="button"
              onClick={() => setCurrentView('profile')}
              className="min-h-[56px] px-2 sm:px-3 py-2.5 rounded-xl bg-gradient-to-b from-[#EDE9FE] to-[#E2DCFD] dark:from-violet-950/70 dark:to-violet-900/40 border border-white dark:border-violet-800/50 shadow-[0_3px_0_#C4B5FD,0_4px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_3px_0_rgba(139,92,246,0.28)] hover:brightness-98 dark:hover:brightness-110 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Lock className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-[#111827] dark:text-[#FAF7F2] leading-tight">
                Change Password
              </span>
            </button>

            {/* Transaction */}
            <button
              type="button"
              onClick={() => setCurrentView('deposit-history')}
              className="min-h-[56px] px-2 sm:px-3 py-2.5 rounded-xl bg-gradient-to-b from-[#FEF9C3] to-[#FDE68A]/75 dark:from-amber-950/70 dark:to-amber-900/40 border border-white dark:border-amber-800/50 shadow-[0_3px_0_#FCD34D,0_4px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_3px_0_rgba(245,158,11,0.28)] hover:brightness-98 dark:hover:brightness-110 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0 shadow-xs">
                <ArrowRightLeft className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-[#111827] dark:text-[#FAF7F2] leading-tight">
                Transaction
              </span>
            </button>

            {/* Logout */}
            <button
              type="button"
              onClick={() => userLogout()}
              className="min-h-[56px] px-2 sm:px-3 py-2.5 rounded-xl bg-gradient-to-b from-[#FCE7F3] to-[#FBCFE8]/80 dark:from-rose-950/70 dark:to-rose-900/40 border border-white dark:border-rose-800/50 shadow-[0_3px_0_#F9A8D4,0_4px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_3px_0_rgba(244,63,94,0.28)] hover:brightness-98 dark:hover:brightness-110 flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-transform active:translate-y-0.5 cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#DC2626] text-white flex items-center justify-center shrink-0 shadow-xs">
                <LogOut className="w-4 h-4" />
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-[#111827] dark:text-[#FAF7F2] leading-tight">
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
            className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2.5 font-extrabold text-xs sm:text-sm transition-transform active:translate-y-0.5 cursor-pointer ${
              isBlocked
                ? 'bg-gradient-to-b from-[#FCE7F3] to-[#FECDD3] dark:from-rose-950/75 dark:to-rose-900/45 border-white dark:border-rose-800/50 text-[#B91C1C] dark:text-rose-300 shadow-[0_3px_0_#FDA4AF,0_4px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_3px_0_rgba(244,63,94,0.28)]'
                : 'bg-gradient-to-b from-[#DCFCE7] to-[#D1FAE5] dark:from-emerald-950/75 dark:to-emerald-900/45 border-white dark:border-emerald-800/50 text-[#111827] dark:text-emerald-200 shadow-[0_3px_0_#A7F3D0,0_4px_10px_rgba(15,23,42,0.05)] dark:shadow-[0_3px_0_rgba(16,185,129,0.28)]'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-xs ${
                isBlocked ? 'bg-[#DC2626]' : 'bg-[#15803D]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span>{isBlocked ? 'Account Restricted' : 'Verified'}</span>
          </button>
        </section>

        {/* 6. My Status | Your Investment Overview Section */}
        <section className="rounded-[22px] overflow-hidden shadow-[0_10px_28px_rgba(234,88,12,0.1)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] border-2 border-[#EFE2D1] dark:border-[#2D2019] bg-[#FFFDF9] dark:bg-[#140F0D]">
          {/* Glowing Molten-Orange Header Banner with Warm Amber Rising Wave */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#7C2D12] via-[#C2410C] to-[#EA580C] px-4 py-4 sm:px-6 sm:py-5 text-white flex items-center justify-between">
            <div className="relative z-10 flex items-center gap-2.5 flex-wrap">
              <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center text-[#FEF08A]">
                <Layers className="w-4 h-4" />
              </span>
              <h2 className="font-jakarta text-base sm:text-lg font-extrabold tracking-tight text-white">
                My Status
              </h2>
              <span className="text-white/45">|</span>
              <span className="text-xs sm:text-sm font-medium text-orange-100/95">
                Your Investment Overview
              </span>
            </div>

            <svg
              aria-hidden="true"
              viewBox="0 0 200 68"
              className="pointer-events-none absolute right-0 bottom-0 w-40 sm:w-56 h-16 sm:h-[68px]"
            >
              <path
                d="M12 68 C 52 58, 72 22, 108 38 C 136 50, 160 12, 200 4 L 200 68 Z"
                fill="#FBBF24"
                fillOpacity="0.35"
              />
            </svg>
          </div>

          {/* 2-Column Mobile / 4-Column Desktop Tactile Status Cards */}
          <div className="p-3.5 sm:p-5 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#DCFCE7] to-[#D1FAE5] dark:from-emerald-950/75 dark:to-emerald-900/45 border border-white dark:border-emerald-800/50 shadow-[0_3px_0_#A7F3D0,0_4px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_3px_0_rgba(16,185,129,0.24)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#16A34A] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Wallet className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Total Deposit
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] block truncate">
                  Rs {currentUser?.totalDeposit?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] dark:from-orange-950/70 dark:to-orange-900/40 border border-white dark:border-orange-800/50 shadow-[0_3px_0_#FED7AA,0_4px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_3px_0_rgba(249,115,22,0.24)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0 shadow-xs">
                <ArrowUpRight className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Total Withdraw
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] block truncate">
                  Rs {currentUser?.totalWithdraw?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#FEF9C3] to-[#FDE68A]/70 dark:from-amber-950/70 dark:to-amber-900/40 border border-white dark:border-amber-800/50 shadow-[0_3px_0_#FCD34D,0_4px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_3px_0_rgba(245,158,11,0.24)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Clock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Pending Deposit
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#B45309] dark:text-amber-300 block truncate">
                  Rs {currentUser?.pendingDeposit?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#FFF3E6] to-[#FFE4C7] dark:from-orange-950/75 dark:to-orange-900/45 border border-white dark:border-orange-800/50 shadow-[0_3px_0_#FDBA74,0_4px_10px_rgba(234,88,12,0.06)] dark:shadow-[0_3px_0_rgba(234,88,12,0.24)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#C2410C] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Users className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Team Support
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#C2410C] dark:text-[#FB923C] block truncate">
                  {effectiveTeamCount}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#FFF7ED] to-[#FED7AA]/75 dark:from-amber-950/70 dark:to-orange-950/45 border border-white dark:border-orange-800/50 shadow-[0_3px_0_#FDBA74,0_4px_10px_rgba(234,88,12,0.05)] dark:shadow-[0_3px_0_rgba(249,115,22,0.24)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#F97316] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Wallet className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Team Deposit
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] block truncate">
                  Rs {effectiveTeamInvestment?.toLocaleString() || '0'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#FCE7F3] to-[#FBCFE8]/75 dark:from-rose-950/70 dark:to-rose-900/40 border border-white dark:border-rose-800/50 shadow-[0_3px_0_#F9A8D4,0_4px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_3px_0_rgba(244,63,94,0.24)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#E11D48] text-white flex items-center justify-center shrink-0 shadow-xs">
                <ArrowDownCircle className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Team Withdraw
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#111827] dark:text-[#FAF7F2] block truncate">
                  Rs 0
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#EDE9FE] to-[#E2DCFD] dark:from-violet-950/70 dark:to-violet-900/40 border border-white dark:border-violet-800/50 shadow-[0_3px_0_#C4B5FD,0_4px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_3px_0_rgba(139,92,246,0.24)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Layers className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Active Plans
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#6D28D9] dark:text-violet-300 block truncate">
                  {activePlansCount}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-b from-[#F5F5F4] to-[#E7E5E4] dark:from-stone-800/90 dark:to-stone-900/80 border border-white dark:border-stone-700/60 shadow-[0_3px_0_#D6D3D1,0_4px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_3px_0_rgba(120,113,108,0.28)] flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#57534E] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Check className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#374151] dark:text-[#D6CFC7] block truncate">
                  Inactive Plans
                </span>
                <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-[#374151] dark:text-stone-200 block truncate">
                  {inactivePlansCount}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Automated 24h Payout Timer & Active Plans Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
          <section className="lg:col-span-5 rounded-[20px] bg-white dark:bg-[#140F0D] border-2 border-[#EFE2D1] dark:border-[#2D2019] p-4 sm:p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C2410C] dark:text-[#FB923C]">
                <Clock className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
                <span>Automated 24h Payout Timer</span>
              </div>
              <p className="font-mono tabular-nums text-2xl font-extrabold text-[#111827] dark:text-[#FAF7F2] mt-1">
                {countdown.formatted}
              </p>
              <p className="text-[11px] font-semibold text-[#15803D] dark:text-emerald-400 mt-0.5 tabular-nums">
                {activePlansCount > 0
                  ? `${activePlansCount} Active · +Rs ${dailyAutomatedYield.toLocaleString()}/day`
                  : 'Subscribe a plan to start daily ROI'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCalcModal(true)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF3E6] dark:bg-[#241610] hover:bg-[#FFE4C7] dark:hover:bg-[#2D1B13] border border-[#F7D9B9] dark:border-[#422B1E] text-[#C2410C] dark:text-[#FB923C] text-xs font-extrabold shrink-0 cursor-pointer shadow-xs transition-colors"
            >
              ROI Calculator
            </button>
          </section>

          <section className="lg:col-span-7 rounded-[20px] bg-white dark:bg-[#140F0D] border-2 border-[#EFE2D1] dark:border-[#2D2019] p-3.5 sm:p-4 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex items-center gap-2.5 overflow-hidden">
            <button
              type="button"
              onClick={() => setCurrentView('plans')}
              className="shrink-0 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#F97316] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(234,88,12,0.3)] cursor-pointer min-h-[44px]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FEF08A]" />
              <span>Plans</span>
            </button>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 pr-1">
              {plans.map((plan, idx) => {
                const badgeColors = [
                  'bg-[#ECFDF5] dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-300 border-[#BDE7D1] dark:border-emerald-800/50',
                  'bg-[#FFF3E6] dark:bg-orange-950/60 text-[#C2410C] dark:text-[#FB923C] border-[#F7D9B9] dark:border-orange-800/50',
                  'bg-[#FEF7E6] dark:bg-amber-950/60 text-[#B45309] dark:text-amber-300 border-[#F7E1AC] dark:border-amber-800/50',
                  'bg-[#FFF9F2] dark:bg-[#1F1510] text-[#9A3412] dark:text-orange-300 border-[#EFE2D1] dark:border-[#3D2A1F]',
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
