import { useState, FormEvent } from 'react';
import {
  Globe,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';

export function ProfileView() {
  const { currentUser, userLogout, settings, showToast, linkUserReferral } = useApp();
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [sponsorInput, setSponsorInput] = useState('');
  const [linking, setLinking] = useState(false);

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
    const contact = settings?.adminWhatsApp;
    if (!contact) {
      showToast('Support WhatsApp number is not configured yet.', 'info');
      return;
    }
    if (contact.startsWith('http://') || contact.startsWith('https://')) {
      window.open(contact, '_blank', 'noopener,noreferrer');
    } else {
      const clean = contact.replace(/[^0-9]/g, '');
      if (clean) {
        window.open(`https://wa.me/${clean}`, '_blank', 'noopener,noreferrer');
      } else {
        showToast('Invalid WhatsApp support number.', 'error');
      }
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent pb-28 text-[#0F172A] flex flex-col items-center">
      <Header
        title={settings?.siteName || 'HilalRozgar'}
        subtitle="My Profile"
        showBack
      />

      <main className="w-full max-w-xl px-3 sm:px-4 space-y-4 sm:space-y-5 mt-4 sm:mt-6">
        {/* User Card */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-6 shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0284C7] to-[#1D4ED8] border-2 border-[#FDE047] flex items-center justify-center mb-3 shadow-sm">
            <span className="font-jakarta text-2xl font-bold text-white">
              {currentUser?.firstName?.charAt(0).toUpperCase() || currentUser?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>

          <h2 className="text-lg font-bold text-[#0F172A]">
            {currentUser?.firstName || currentUser?.username} {currentUser?.lastName}
          </h2>
          <p className="text-xs text-[#0284C7] font-mono font-bold">
            @{currentUser?.username} · Verified Investor
          </p>

          <div className="w-full grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-[#BAE6FD] text-left">
            <div className="p-3 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[10px] text-[#475569] block font-bold">
                Available Balance
              </span>
              <span className="text-sm font-bold font-mono tabular-nums text-[#15803D]">
                Rs{' '}
                {currentUser?.balance?.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                }) || '0.00'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/90 border border-[#BAE6FD]">
              <span className="text-[10px] text-[#475569] block font-bold">
                Total Withdrawn
              </span>
              <span className="text-sm font-bold font-mono tabular-nums text-[#D97706]">
                Rs{' '}
                {currentUser?.totalWithdraw?.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                }) || '0.00'}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Details List */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-2.5">
          <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-2">
            Account Information
          </h3>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/90 border border-[#BAE6FD] text-xs">
            <span className="text-[#475569] flex items-center gap-2 font-semibold">
              <User className="w-4 h-4 text-[#0284C7]" /> Username
            </span>
            <span className="font-bold text-[#0F172A]">@{currentUser?.username || 'Not set'}</span>
          </div>

          {currentUser?.email ? (
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/90 border border-[#BAE6FD] text-xs">
              <span className="text-[#475569] flex items-center gap-2 font-semibold">
                <Mail className="w-4 h-4 text-[#8B5CF6]" /> Email
              </span>
              <span className="font-bold text-[#0F172A]">{currentUser.email}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/90 border border-[#BAE6FD] text-xs">
            <span className="text-[#475569] flex items-center gap-2 font-semibold">
              <Phone className="w-4 h-4 text-[#15803D]" /> Phone
            </span>
            <span className="font-bold text-[#0F172A]">{currentUser?.mobile || 'Not set'}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/90 border border-[#BAE6FD] text-xs">
            <span className="text-[#475569] flex items-center gap-2 font-semibold">
              <Globe className="w-4 h-4 text-[#D97706]" /> Country
            </span>
            <span className="font-bold text-[#0F172A]">{currentUser?.country}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/90 border border-[#BAE6FD] text-xs">
            <span className="text-[#475569] flex items-center gap-2 font-semibold">
              <User className="w-4 h-4 text-[#EC4899]" /> Sponsor / Upliner
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#0F172A]">
                {currentUser?.referralBy || 'Direct'}
              </span>
              {isDirect && (
                <button
                  type="button"
                  onClick={() => setShowLinkModal(true)}
                  className="text-[11px] font-bold text-[#0284C7] hover:underline cursor-pointer"
                >
                  Link Sponsor
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Account Security & Session Protection */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-5 shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0284C7]" /> Session Security Safeguard
            </h3>
            <span className="px-2 py-0.5 rounded-lg bg-[#DCFCE7] text-[11px] font-bold text-[#15803D]">
              Protected
            </span>
          </div>

          <p className="text-xs text-[#475569] leading-relaxed">
            Your financial account is secured with auto-inactivity timeout protection. If inactive for 15 minutes, you will receive an alert giving you the option to extend your session or log out.
          </p>

          <button
            id="btn-test-session-warning"
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('trigger-session-warning-test'))}
            className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white text-xs font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-xs"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Test Session Timeout Alert</span>
          </button>
        </div>

        {/* Quick Links & Actions */}
        <div className="rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-4 shadow-[0_8px_24px_rgba(2,132,199,0.12)] space-y-2.5">
          <button
            type="button"
            onClick={handleOpenSupport}
            className="w-full min-h-[48px] flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#047857] text-xs text-white transition-transform active:scale-95 cursor-pointer shadow-xs"
          >
            <span className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              <span className="font-bold">Official WhatsApp Support</span>
            </span>
            <span className="text-[11px] text-emerald-100 font-bold">24/7 Online</span>
          </button>

          <button
            type="button"
            onClick={userLogout}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 p-3.5 rounded-xl bg-gradient-to-r from-[#EF4444] to-[#B91C1C] text-xs font-bold text-white transition-transform active:scale-95 cursor-pointer shadow-xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </main>

      {/* Link Sponsor Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-gradient-to-b from-white to-[#EAF6FF] border border-white p-6 shadow-[0_20px_50px_rgba(2,132,199,0.22)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                    Link Sponsor / Upliner
                  </h3>
                  <p className="text-[11px] text-[#475569]">
                    Connect your account to your inviter
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="text-[#475569] hover:text-[#0F172A] text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLinkSponsor} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                  Sponsor Username
                </label>
                <input
                  type="text"
                  placeholder="e.g. adnansanghri41"
                  value={sponsorInput}
                  onChange={(e) => setSponsorInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-[#0F172A] text-xs font-mono focus:outline-none focus:border-[#0284C7]"
                  required
                />
                <p className="text-[11px] text-[#475569]">
                  Enter your inviter&apos;s registered username to connect to their affiliate team.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="flex-1 min-h-[42px] py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={linking}
                  className="flex-1 min-h-[42px] py-2.5 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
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
