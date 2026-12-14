import { useState, FormEvent } from 'react';
import {
  Globe,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { ThemeToggle } from '../components/ThemeToggle';
import { resolveWhatsAppUrl } from '../utils/whatsapp';

export function ProfileView() {
  const { currentUser, userLogout, settings, showToast, linkUserReferral, theme } = useApp();
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [sponsorInput, setSponsorInput] = useState('');
  const [linking, setLinking] = useState(false);

  const isDark = theme === 'dark' || theme === 'apple-dark';

  const isDirect =
    !currentUser?.referralBy ||
    currentUser.referralBy === 'Direct User' ||
    currentUser.referralBy === 'Direct Registration' ||
    currentUser.referralBy === 'Direct';

  const handleLinkSponsor = async (e: FormEvent) => {
    e.preventDefault();
    if (!sponsorInput.trim()) {
      showToast('Please enter sponsor username.', 'error');
      return;
    }
    setLinking(true);
    const success = await linkUserReferral(sponsorInput.trim());
    setLinking(false);
    if (success) {
      setShowLinkModal(false);
      setSponsorInput('');
    }
  };

  const handleOpenSupport = () => {
    const targetUrl = resolveWhatsAppUrl(settings?.adminWhatsApp || settings?.helplineNumber);
    if (!targetUrl) {
      showToast('Support WhatsApp number is not configured yet.', 'info');
      return;
    }
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#111827] dark:text-[#FAF7F2] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'System Invest'}
        subtitle="My Profile"
        showBack
      />

      <main className="w-full max-w-xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* User Card */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-6 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#9A3412] border-2 border-[#FEF08A] flex items-center justify-center mb-3 shadow-[0_6px_18px_rgba(234,88,12,0.3)]">
            <span className="font-jakarta text-2xl font-bold text-white">
              {currentUser?.firstName?.charAt(0).toUpperCase() || currentUser?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>

          <h2 className="font-jakarta text-lg font-bold text-[#111827] dark:text-[#FAF7F2]">
            {currentUser?.firstName || currentUser?.username} {currentUser?.lastName}
          </h2>
          <p className="text-xs text-[#C2410C] dark:text-[#FB923C] font-mono font-bold">
            @{currentUser?.username} · Verified Investor
          </p>

          <div className="w-full grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-[#EFE2D1] dark:border-[#2D2019] text-left">
            <div className="p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
              <span className="text-[11px] text-[#57534E] dark:text-[#D6CFC7] block font-bold">
                Available Balance
              </span>
              <span className="text-sm font-bold font-mono tabular-nums text-[#15803D] dark:text-emerald-400">
                Rs{' '}
                {currentUser?.balance?.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                }) || '0.00'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019]">
              <span className="text-[11px] text-[#57534E] dark:text-[#D6CFC7] block font-bold">
                Total Withdrawn
              </span>
              <span className="text-sm font-bold font-mono tabular-nums text-[#D97706] dark:text-amber-400">
                Rs{' '}
                {currentUser?.totalWithdraw?.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                }) || '0.00'}
              </span>
            </div>
          </div>
        </div>

        {/* Appearance & Theme Settings */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FFF3E6] dark:bg-[#241610] border border-[#F7D9B9] dark:border-[#422B1E] text-[#C2410C] dark:text-amber-400 flex items-center justify-center shrink-0">
                {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#EA580C]" />}
              </div>
              <div className="min-w-0">
                <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider">
                  Appearance
                </h3>
                <p className="text-xs text-[#57534E] dark:text-[#D6CFC7] truncate">
                  {isDark ? 'Dark mode active' : 'Light mode active'}
                </p>
              </div>
            </div>
          </div>

          <ThemeToggle variant="segmented" id="profile-theme-toggle" />
        </div>

        {/* Profile Details List */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-2.5">
          <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider mb-2">
            Account Information
          </h3>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs">
            <span className="text-[#374151] dark:text-[#D6CFC7] flex items-center gap-2 font-semibold">
              <User className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" /> Username
            </span>
            <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">@{currentUser?.username || 'Not set'}</span>
          </div>

          {currentUser?.email ? (
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs">
              <span className="text-[#374151] dark:text-[#D6CFC7] flex items-center gap-2 font-semibold">
                <Mail className="w-4 h-4 text-[#C2410C] dark:text-[#FB923C]" /> Email
              </span>
              <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">{currentUser.email}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs">
            <span className="text-[#374151] dark:text-[#D6CFC7] flex items-center gap-2 font-semibold">
              <Phone className="w-4 h-4 text-[#15803D] dark:text-emerald-400" /> Phone
            </span>
            <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">{currentUser?.mobile || 'Not set'}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs">
            <span className="text-[#374151] dark:text-[#D6CFC7] flex items-center gap-2 font-semibold">
              <Globe className="w-4 h-4 text-[#D97706] dark:text-amber-400" /> Country
            </span>
            <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">{currentUser?.country}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs">
            <span className="text-[#374151] dark:text-[#D6CFC7] flex items-center gap-2 font-semibold">
              <User className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" /> Sponsor / Upliner
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#111827] dark:text-[#FAF7F2]">
                {currentUser?.referralBy || 'Direct'}
              </span>
              {isDirect && (
                <button
                  type="button"
                  onClick={() => setShowLinkModal(true)}
                  className="text-xs font-bold text-[#C2410C] dark:text-[#FB923C] hover:underline cursor-pointer"
                >
                  Link Sponsor
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Account Security & Session Protection */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-5 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" /> Session Security Safeguard
            </h3>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#BDE7D1] dark:border-emerald-800/50 text-[11px] font-bold text-[#15803D] dark:text-emerald-400">
              Protected
            </span>
          </div>

          <p className="text-xs text-[#374151] dark:text-[#D6CFC7] leading-relaxed">
            Your financial account is secured with auto-inactivity timeout protection. If inactive for 15 minutes, you will receive an alert giving you the option to extend your session or log out.
          </p>

          <button
            id="btn-test-session-warning"
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('trigger-session-warning-test'))}
            className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#F97316] text-white text-xs font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-[0_6px_16px_rgba(234,88,12,0.28)]"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Test Session Timeout Alert</span>
          </button>
        </div>

        {/* Quick Links & Actions */}
        <div className="rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-4 shadow-[0_8px_24px_rgba(234,88,12,0.08)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] space-y-2.5">
          <button
            type="button"
            onClick={handleOpenSupport}
            className="w-full min-h-[48px] flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#15803D] text-xs text-white transition-transform active:scale-95 cursor-pointer shadow-xs"
          >
            <span className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              <span className="font-bold">Official WhatsApp Support</span>
            </span>
            <span className="text-xs text-emerald-50 font-bold">
              {settings?.supportHours || '24/7 Online'}
            </span>
          </button>

          <button
            type="button"
            onClick={userLogout}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 p-3.5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-xs font-bold text-white transition-transform active:scale-95 cursor-pointer shadow-xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </main>

      {/* Link Sponsor Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 dark:bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] p-6 shadow-[0_20px_50px_rgba(234,88,12,0.22)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EA580C] text-white flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-jakarta text-xs font-bold text-[#111827] dark:text-[#FAF7F2] uppercase tracking-wider">
                    Link Sponsor / Upliner
                  </h3>
                  <p className="text-xs text-[#57534E] dark:text-[#D6CFC7]">
                    Connect your account to your inviter
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="text-[#57534E] dark:text-[#D6CFC7] hover:text-[#111827] dark:hover:text-white text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLinkSponsor} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#374151] dark:text-[#D6CFC7] block">
                  Sponsor Username
                </label>
                <input
                  type="text"
                  placeholder="e.g. adnansanghri41"
                  value={sponsorInput}
                  onChange={(e) => setSponsorInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#0B0807] border border-[#E3CCA9] dark:border-[#3D2A1F] text-[#111827] dark:text-[#FAF7F2] text-xs font-mono focus:outline-none focus:border-[#EA580C] dark:focus:border-[#FB923C]"
                  required
                />
                <p className="text-xs text-[#57534E] dark:text-[#D6CFC7]">
                  Enter your inviter&apos;s registered username to connect to their affiliate team.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="flex-1 min-h-[42px] py-2.5 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-xs text-[#111827] dark:text-[#FAF7F2] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={linking}
                  className="flex-1 min-h-[42px] py-2.5 rounded-xl bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#F97316] text-white text-xs font-bold disabled:opacity-50 cursor-pointer shadow-[0_4px_14px_rgba(234,88,12,0.28)]"
                >
                  {linking ? 'Linking...' : 'Confirm Sponsor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
