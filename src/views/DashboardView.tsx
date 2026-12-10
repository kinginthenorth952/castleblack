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
  Lock,
  LogOut,
  Menu,
  MessageCircle,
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
  const { currentUser, users, plans, settings, setCurrentView, showToast, userPlans, userLogout } = useApp();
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
      : `https://hilalrozgar.com?ref=${currentUser?.username || 'user'}`;

  const handleCopyReferral = () => {
    navigator.clipboard?.writeText(referralUrl);
    setCopied(true);
    showToast('Referral link copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = (urlOrPhone?: string) => {
    if (!urlOrPhone) {
      showToast('Support channel contact is currently being updated.', 'info');
      return;
    }
    if (urlOrPhone.startsWith('http://') || urlOrPhone.startsWith('https://')) {
      window.open(urlOrPhone, '_blank', 'noopener,noreferrer');
    } else {
      const cleanPhone = urlOrPhone.replace(/[^0-9]/g, '');
      if (cleanPhone) {
        window.open(`https://wa.me/${cleanPhone}`, '_blank', 'noopener,noreferrer');
      } else {
        showToast('Invalid WhatsApp contact link.', 'error');
      }
    }
  };

  const myActivePlans = useMemo(
    () => userPlans.filter((p) => p.userId === currentUser?.id && p.status === 'active'),
    [userPlans, currentUser?.id]
  );

  const activePlansCount = myActivePlans.length;
  const inactivePlansCount = userPlans.filter(
    (p) => p.userId === currentUser?.id && p.status === 'completed'
  ).length;
  const dailyAutomatedYield = myActivePlans.reduce((sum, p) => sum + (p.dailyEarning || 0), 0);

  const formattedBalance = (currentUser?.balance || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const siteName = settings?.siteName || 'HilalRozgar';

  return (
    <div className="w-full min-h-screen bg-transparent text-[#0F172A] flex flex-col relative font-sans antialiased">
      {/* Glossy Ocean-Blue Top Header */}
      <header className="sticky top-0 z-30 w-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0369A1] text-white border-b border-white/25 shadow-[0_4px_18px_rgba(2,132,199,0.28)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-11 h-11 rounded-xl bg-white/20 hover:bg-white/30 border border-white/35 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0"
            aria-label="Open Sidebar Menu"
          >
            <Menu className="w-5 h-5 text-white" />
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
            <span className="font-jakarta text-base sm:text-xl font-bold text-white tracking-tight truncate drop-shadow-xs">
              {siteName}
            </span>
          </button>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              className="relative w-11 h-11 rounded-xl bg-white/20 hover:bg-white/30 border border-white/35 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-[#FDE047]" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-14 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl border border-white bg-gradient-to-b from-white to-[#EAF6FF] shadow-[0_14px_36px_rgba(2,132,199,0.22)] z-50 text-xs text-[#0F172A]">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#BAE6FD] mb-2.5">
                  <span className="font-bold flex items-center gap-1.5 text-[#0F172A]">
                    <Bell className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Notifications</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white/80 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  <div className="p-3 rounded-xl border border-[#BAE6FD] bg-white/85">
                    <p className="font-semibold text-[#D97706]">Official Notice</p>
                    <p className="mt-1 leading-relaxed text-xs text-[#475569]">
                      {settings.noticeBanner || 'Welcome to HilalRozgar. All investment channels are active.'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-[#BAE6FD] bg-white/85">
                    <p className="font-semibold text-[#0284C7]">Automated Payouts</p>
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

          <aside className="relative w-72 max-w-[85vw] h-full bg-gradient-to-b from-white to-[#EAF6FF] shadow-[0_12px_36px_rgba(2,132,199,0.22)] flex flex-col justify-between animate-in slide-in-from-left duration-200 z-50 border-r border-white">
            <div>
              {/* Drawer Header */}
              <div className="p-4 bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
                  <div>
                    <h2 className="font-jakarta text-sm font-bold text-white">
                      {siteName}
                    </h2>
                    <span className="block text-[11px] font-medium text-[#FDE047]">
                      Member Console
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-white hover:bg-white/30 cursor-pointer"
                  aria-label="Close Sidebar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* User Badge Card */}
              <div className="p-4">
                <div className="w-full bg-gradient-to-r from-[#0EA5E9] to-[#0369A1] p-3.5 rounded-2xl text-white flex items-center gap-3 shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center font-bold text-sm text-white shrink-0">
                    {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] uppercase tracking-wider text-sky-100 font-medium">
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
                  <Home className="w-4 h-4 text-[#0284C7]" />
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
                  <Layers className="w-4 h-4 text-[#2563EB]" />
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
                  <History className="w-4 h-4 text-[#10B981]" />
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
                  <ArrowRightLeft className="w-4 h-4 text-[#06B6D4]" />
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
                  <Users className="w-4 h-4 text-[#8B5CF6]" />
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
                  <User className="w-4 h-4 text-[#0284C7]" />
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
                  <Lock className="w-4 h-4 text-[#EC4899]" />
                  <span>Password Change</span>
                </button>

                <div className="pt-2 mt-2 border-t border-[#BAE6FD]">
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

            <div className="p-4 border-t border-[#BAE6FD] bg-white/70 text-center text-[11px] text-[#475569]">
              © {new Date().getFullYear()} {siteName}
            </div>
          </aside>
        </div>
      )}

      {/* Main Smartphone-First Responsive Container */}
      <main className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3.5 sm:pt-5 pb-28 sm:pb-32 space-y-3.5 sm:space-y-5">
        {/* Live Plans Horizontal Ticker Strip */}
        <section className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-2 shadow-[0_6px_20px_rgba(2,132,199,0.12)] flex items-center gap-2 overflow-hidden">
          <button
            type="button"
            onClick={() => setCurrentView('plans')}
            className="shrink-0 px-3 py-2 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm cursor-pointer min-h-[40px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
            <span className="leading-tight text-left">
              Live
              <br className="sm:hidden" /> Plans
            </span>
          </button>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 pr-1">
            {plans.map((plan, idx) => {
              const badgeColors = [
                'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]',
                'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
                'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
                'bg-[#F3E8FF] text-[#7E22CE] border-[#D8B4FE]',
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

        {/* Smartphone-Friendly Dual Top Cards: Wallet Balance + Member Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
          {/* Wallet Balance Card — Strictly Deposit & Withdraw ONLY */}
          <section className="lg:col-span-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E6F5FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(2,132,199,0.14)] flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FDE047] via-[#F59E0B] to-[#D97706] border border-white text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Wallet className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                    <span>My Wallet</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#475569]">User Balance</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight text-[#0F172A] mt-0.5 truncate">
                    Rs {formattedBalance}
                  </h2>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#E0F2FE] text-[#0369A1] text-[10px] font-bold uppercase tracking-wider shrink-0">
                PKR
              </span>
            </div>

            {/* Strictly ONLY Deposit & Withdraw buttons in Wallet Card */}
            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => setCurrentView('plans')}
                className="min-h-[46px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] border border-white/50 text-white font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer shadow-[0_4px_12px_rgba(21,128,61,0.28)]"
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span>Deposit</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('withdraw')}
                className="min-h-[46px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#FB923C] via-[#F59E0B] to-[#D97706] hover:from-[#F97316] hover:to-[#B45309] border border-white/50 text-white font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer shadow-[0_4px_12px_rgba(217,119,6,0.28)]"
              >
                <ArrowDownCircle className="w-4 h-4 shrink-0" />
                <span>Withdraw</span>
              </button>
            </div>
          </section>

          {/* Member Profile & Referral Pill Card */}
          <section className="lg:col-span-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E6F5FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(2,132,199,0.14)] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0284C7] to-[#1D4ED8] border-2 border-[#FDE047] flex items-center justify-center font-bold text-white text-lg shrink-0 shadow-sm">
                  {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                    Username
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <h1 className="text-base sm:text-lg font-bold text-[#0F172A] truncate">
                      {currentUser?.username || 'Member'}
                    </h1>
                    <span
                      className="w-4 h-4 rounded-full bg-[#16A34A] flex items-center justify-center text-white shrink-0"
                      title="Verified Account"
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyReferral}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-white text-xs font-bold transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 shadow-sm border border-white/50 ${
                  copied
                    ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                    : 'bg-gradient-to-b from-[#6366F1] to-[#4338CA]'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : '+ Refer Link'}</span>
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-[#BAE6FD]/80 grid grid-cols-2 gap-2.5 text-xs">
              <div className="px-3 py-2 rounded-xl bg-white/80 border border-[#BAE6FD]">
                <span className="text-[10px] font-semibold text-[#475569] block">Referred By</span>
                <span className="font-bold text-[#0369A1] truncate block">
                  {currentUser?.referralBy || 'Direct'}
                </span>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/80 border border-[#BAE6FD]">
                <span className="text-[10px] font-semibold text-[#475569] block">Account Standing</span>
                <span className="font-bold text-[#15803D] truncate block">
                  {activePlansCount > 0 ? `${activePlansCount} Active Plan${activePlansCount > 1 ? 's' : ''}` : 'Verified Member'}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Colorful Support Hub & My Plan Action Strip (WhatsApp Admin + My Plan side-by-side) */}
        <section className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">
                Quick Actions &amp; Official Support
              </h2>
              <p className="text-[11px] text-[#475569]">
                Direct verified channels · {settings?.supportHours || '24/7 Assistance'}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold">
              Online
            </span>
          </div>

          {/* Primary Row: WhatsApp Admin right beside My Plan */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.adminWhatsApp)}
              className="min-h-[56px] p-3.5 rounded-2xl bg-gradient-to-r from-[#10B981] to-[#047857] hover:from-[#059669] hover:to-[#065F46] border border-white/50 text-white transition-transform active:scale-95 flex items-center justify-between gap-2 cursor-pointer shadow-[0_6px_16px_rgba(5,150,105,0.28)] text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs sm:text-sm font-bold truncate">WhatsApp Admin</span>
                  <span className="block text-[10px] text-emerald-100 truncate">Direct desk</span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-white/90" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('invest-logs')}
              className="min-h-[56px] p-3.5 rounded-2xl bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] border border-white/50 text-white transition-transform active:scale-95 flex items-center justify-between gap-2 cursor-pointer shadow-[0_6px_16px_rgba(29,78,216,0.28)] text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs sm:text-sm font-bold truncate">My Plan</span>
                  <span className="block text-[10px] text-blue-100 truncate">
                    {activePlansCount} active {activePlansCount === 1 ? 'plan' : 'plans'}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-white/90" />
            </button>
          </div>

          {/* Secondary Colorful Support Channels Row */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.adminWhatsApp)}
              className="min-h-[54px] p-2.5 sm:p-3 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] border border-white/50 text-white transition-transform active:scale-95 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 cursor-pointer shadow-[0_4px_12px_rgba(109,40,217,0.25)] text-center sm:text-left"
            >
              <Headphones className="w-4 h-4 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold leading-tight">Helpline Number</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.whatsappChannel)}
              className="min-h-[54px] p-2.5 sm:p-3 rounded-xl bg-gradient-to-b from-[#06B6D4] to-[#0E7490] border border-white/50 text-white transition-transform active:scale-95 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 cursor-pointer shadow-[0_4px_12px_rgba(14,116,144,0.25)] text-center sm:text-left"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold leading-tight">WhatsApp Channel</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWhatsApp(settings?.whatsappGroup)}
              className="min-h-[54px] p-2.5 sm:p-3 rounded-xl bg-gradient-to-b from-[#F43F5E] to-[#BE123C] border border-white/50 text-white transition-transform active:scale-95 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 cursor-pointer shadow-[0_4px_12px_rgba(190,18,60,0.25)] text-center sm:text-left"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold leading-tight">WhatsApp Group</span>
            </button>
          </div>
        </section>

        {/* Middle Row: Automated 24h Reward Dial + Refer & Earn More */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
          {/* Automated Daily Yield Timer Dial (Inspired by Screenshot Ring Card) */}
          <section className="lg:col-span-6 rounded-2xl bg-gradient-to-b from-white/95 to-[#E6F5FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col items-center text-center justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                <Clock className="w-4 h-4 text-[#F59E0B]" />
                <span>Automated 24h Payout Timer</span>
              </div>
              <p className="text-[11px] text-[#475569] mt-0.5 tabular-nums">
                {activePlansCount} Active {activePlansCount === 1 ? 'Plan' : 'Plans'} · +Rs{' '}
                {dailyAutomatedYield.toLocaleString()}/day
              </p>
            </div>

            {/* Golden Ring Countdown Centerpiece */}
            <div className="my-4 relative w-52 h-52 sm:w-56 sm:h-56 rounded-full border-4 border-[#F59E0B]/80 ring-4 ring-[#FDE68A]/55 bg-gradient-to-b from-[#E0F2FE] via-white to-[#BAE6FD]/60 flex items-center justify-center shadow-[0_10px_28px_rgba(245,158,11,0.18)]">
              <div className="w-[82%] px-3 py-4 rounded-2xl bg-white/95 border border-white shadow-[0_6px_18px_rgba(2,132,199,0.14)]">
                <span className="block text-[11px] font-semibold text-[#475569]">
                  Next automated credit in
                </span>
                <span className="block text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F172A] tracking-tight mt-0.5">
                  {countdown.formatted}
                </span>
                <span className="block text-[11px] font-bold text-[#15803D] mt-0.5 tabular-nums">
                  {activePlansCount > 0
                    ? `Rs ${dailyAutomatedYield.toLocaleString()} daily ROI`
                    : 'Subscribe a plan to start'}
                </span>
              </div>
            </div>

            <div className="w-full max-w-xs space-y-1.5">
              <div className="h-2 w-full bg-white rounded-full overflow-hidden border border-[#BAE6FD]">
                <div
                  className="h-full bg-gradient-to-r from-[#22C55E] via-[#0EA5E9] to-[#F59E0B] rounded-full transition-all duration-500"
                  style={{ width: `${countdown.progressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#475569]">
                Returns credit automatically when the daily timer completes
              </p>
            </div>
          </section>

          {/* Right Column Stack: Refer & Earn More + 8 Colorful Shortcuts */}
          <div className="lg:col-span-6 flex flex-col gap-3.5 sm:gap-5">
            {/* Refer & Earn More Card */}
            <section className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E6F5FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">
                    Refer &amp; Earn More
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Invite partners and earn up to 15% team bonus
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 p-1.5 border border-[#BAE6FD] rounded-xl bg-white/90">
                <input
                  type="text"
                  readOnly
                  value={referralUrl}
                  aria-label="Referral invite link"
                  className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-xs text-[#0F172A] font-mono focus:outline-none truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-bold shrink-0 whitespace-nowrap transition-transform active:scale-95 cursor-pointer flex items-center gap-1.5 text-white shadow-xs ${
                    copied
                      ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                      : 'bg-gradient-to-b from-[#0EA5E9] to-[#0284C7]'
                  }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#BAE6FD]/80 flex items-center justify-between text-xs">
                <span className="text-[#475569]">
                  Invited Partners: <strong className="text-[#0F172A] tabular-nums">{effectiveTeamCount}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentView('referrals')}
                  className="font-bold text-[#0284C7] hover:underline cursor-pointer whitespace-nowrap"
                >
                  View Network →
                </button>
              </div>
            </section>

            {/* 8 Colorful Quick Shortcuts */}
            <section className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E6F5FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex-1">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">
                  Quick Shortcuts
                </h2>
                <span className="text-[11px] font-semibold text-[#0284C7]">1-Tap Utilities</span>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setCurrentView('deposit-history')}
                  className="min-h-[76px] bg-white/85 hover:bg-white rounded-xl py-2.5 px-1.5 border border-[#BAE6FD] transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <History className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] leading-tight">
                    Deposit Logs
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentView('withdraw')}
                  className="min-h-[76px] bg-white/85 hover:bg-white rounded-xl py-2.5 px-1.5 border border-[#BAE6FD] transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <ArrowDownCircle className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] leading-tight">
                    Withdraw
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentView('deposit-history')}
                  className="min-h-[76px] bg-white/85 hover:bg-white rounded-xl py-2.5 px-1.5 border border-[#BAE6FD] transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <ArrowRightLeft className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] leading-tight">
                    Transactions
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPwaModal(true)}
                  className="min-h-[76px] bg-white/85 hover:bg-white rounded-xl py-2.5 px-1.5 border border-[#BAE6FD] transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#6366F1] to-[#4338CA] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <Download className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] leading-tight">
                    Get App
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentView('referrals')}
                  className="min-h-[76px] bg-white/85 hover:bg-white rounded-xl py-2.5 px-1.5 border border-[#BAE6FD] transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#A855F7] to-[#7E22CE] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <Users className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] leading-tight">
                    My Team
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => showToast('Your Account is Verified.', 'success')}
                  className="min-h-[76px] bg-white/85 hover:bg-white rounded-xl py-2.5 px-1.5 border border-[#BAE6FD] transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#14B8A6] to-[#0F766E] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] leading-tight">
                    Verified
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentView('profile')}
                  className="min-h-[76px] bg-white/85 hover:bg-white rounded-xl py-2.5 px-1.5 border border-[#BAE6FD] transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#EC4899] to-[#BE185D] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <Lock className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] leading-tight">
                    Security
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => userLogout()}
                  className="min-h-[76px] bg-white/85 hover:bg-red-50 rounded-xl py-2.5 px-1.5 border border-red-200 transition-transform active:scale-95 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] flex items-center justify-center text-white mb-1.5 shadow-xs">
                    <LogOut className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#B91C1C] leading-tight">
                    Logout
                  </span>
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* Account Statistics Matrix */}
        <section className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
          <div className="flex items-center justify-between pb-3 border-b border-[#BAE6FD]">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">
                Account Statistics
              </h2>
              <p className="text-[11px] text-[#475569]">
                Live portfolio, referral, and transaction totals
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#B45309] text-[11px] font-bold">
              PKR Summary
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 mt-4">
            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Safe Deposit</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#15803D] block truncate mt-1">
                Rs {currentUser?.totalDeposit?.toLocaleString() || '0'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Pending Deposit</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#D97706] block truncate mt-1">
                Rs {currentUser?.pendingDeposit?.toLocaleString() || '0'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Total Withdraw</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0F172A] block truncate mt-1">
                Rs {currentUser?.totalWithdraw?.toLocaleString() || '0'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Team Support</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0284C7] block truncate mt-1">
                {effectiveTeamCount}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Team Deposit</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0F172A] block truncate mt-1">
                Rs {effectiveTeamInvestment?.toLocaleString() || '0'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Team Withdraw</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0F172A] block truncate mt-1">
                Rs 0
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Active Plans</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#2563EB] block truncate mt-1">
                {activePlansCount}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[11px] font-medium text-[#475569] block">Inactive Plans</span>
              <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#475569] block truncate mt-1">
                {inactivePlansCount}
              </span>
            </div>
          </div>
        </section>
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
