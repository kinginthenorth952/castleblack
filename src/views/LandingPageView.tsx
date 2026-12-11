import { useState } from 'react';
import {
  LogIn,
  UserPlus,
  Info,
  ShieldCheck,
  Zap,
  Headphones,
  X,
  Clock,
  MessageCircle,
  Send,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrimeInvestLogo } from '../components/PrimeInvestLogo';
import { resolveWhatsAppUrl } from '../utils/whatsapp';

export function LandingPageView() {
  const { setCurrentView, settings, plans } = useApp();
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showPlansModal, setShowPlansModal] = useState(false);

  const siteName = settings?.siteName || 'Systems Hub Pay';

  const whatsappGroupUrl =
    resolveWhatsAppUrl(settings?.whatsappGroup) || 'https://chat.whatsapp.com';
  const whatsappAdminUrl =
    resolveWhatsAppUrl(settings?.adminWhatsApp) || 'https://wa.me';
  const whatsappChannelUrl =
    resolveWhatsAppUrl(settings?.whatsappChannel) || 'https://whatsapp.com/channel';

  const handleOpenLink = (url: string) => {
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#0F172A] flex flex-col justify-between font-sans antialiased selection:bg-[#0284C7] selection:text-white">
      {/* Glossy Ocean-Blue Top Header */}
      <header className="sticky top-0 z-30 w-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0369A1] text-white border-b border-white/25 shadow-[0_4px_18px_rgba(2,132,199,0.28)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
            <span className="font-jakarta text-lg font-bold tracking-tight text-white whitespace-nowrap drop-shadow-xs">
              {siteName}
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-sky-50">
            <a
              href="#overview"
              className="hover:text-[#FDE047] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <button
              type="button"
              onClick={() => setShowPlansModal(true)}
              className="hover:text-[#FDE047] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Investment Plans
            </button>
            <a
              href="#support"
              className="hover:text-[#FDE047] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Support
            </a>
            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="hover:text-[#FDE047] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="min-h-[42px] px-4 sm:px-5 py-2 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#D97706] text-[#0F172A] text-xs sm:text-sm font-bold transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-5xl mx-auto px-3 sm:px-6 space-y-8 sm:space-y-12 py-6 sm:py-12">
        {/* Hero Card */}
        <section id="overview">
          <div className="w-full bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-3xl p-6 sm:p-12 border border-white shadow-[0_14px_36px_rgba(2,132,199,0.16)] text-center">
            <div className="flex justify-center mb-4">
              <PrimeInvestLogo size="lg" customLogoUrl={settings?.logoUrl} />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0284C7] mb-2">
              {settings?.siteSubtitle || 'Secure Your Future, Grow Your Wealth'}
            </p>

            <h1 className="font-jakarta text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#0F172A] tracking-tight leading-[1.15] max-w-2xl mx-auto text-balance">
              {settings?.heroHeadline || 'Build Your Financial Future With Confidence'}
            </h1>

            <p className="text-xs sm:text-base text-[#475569] max-w-xl mx-auto mt-3 leading-relaxed">
              {settings?.heroSubheadline ||
                'Systems Hub Pay gives you a simple, modern and professional way to explore investment opportunities, access your account and stay connected with support.'}
            </p>

            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto mt-7 w-full">
              <button
                type="button"
                onClick={() => setCurrentView('login')}
                className="min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer whitespace-nowrap shadow-[0_6px_16px_rgba(29,78,216,0.28)]"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('register')}
                className="min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer whitespace-nowrap shadow-[0_6px_16px_rgba(21,128,61,0.28)]"
              >
                <UserPlus className="w-4 h-4" />
                <span>Registration</span>
              </button>
            </div>
          </div>
        </section>

        {/* Quick Connect & Plans Access */}
        <section id="support">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 px-1">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0284C7]">
                Direct Channels
              </p>
              <h2 className="text-lg sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-0.5">
                Community &amp; Plan Access
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline self-start sm:self-auto cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Platform Information</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => handleOpenLink(whatsappGroupUrl)}
              className="min-h-[112px] bg-gradient-to-b from-[#F43F5E] to-[#BE123C] rounded-2xl p-4 sm:p-5 border border-white/50 shadow-[0_8px_22px_rgba(190,18,60,0.25)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold">WhatsApp Group</span>
                <span className="block text-xs text-rose-100 mt-0.5">Member community</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenLink(whatsappAdminUrl)}
              className="min-h-[112px] bg-gradient-to-b from-[#10B981] to-[#047857] rounded-2xl p-4 sm:p-5 border border-white/50 shadow-[0_8px_22px_rgba(4,120,87,0.25)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold">WhatsApp Admin</span>
                <span className="block text-xs text-emerald-100 mt-0.5">Direct desk support</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenLink(whatsappChannelUrl)}
              className="min-h-[112px] bg-gradient-to-b from-[#06B6D4] to-[#0E7490] rounded-2xl p-4 sm:p-5 border border-white/50 shadow-[0_8px_22px_rgba(14,116,144,0.25)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold">WhatsApp Channel</span>
                <span className="block text-xs text-cyan-100 mt-0.5">Official updates</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowPlansModal(true)}
              className="min-h-[112px] bg-gradient-to-b from-[#FB923C] to-[#D97706] rounded-2xl p-4 sm:p-5 border border-white/50 shadow-[0_8px_22px_rgba(217,119,6,0.25)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold">View Plans</span>
                <span className="block text-xs text-amber-100 mt-0.5">Explore active tiers</span>
              </div>
            </button>
          </div>
        </section>

        {/* Why Choose Us */}
        <section>
          <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-3xl p-6 sm:p-10 border border-white shadow-[0_12px_32px_rgba(2,132,199,0.14)]">
            <div className="max-w-xl mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0284C7]">
                Platform Standards
              </p>
              <h2 className="font-jakarta text-xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1">
                Why Choose Us
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed">
                Simple access, clear plan presentation and automated daily payouts.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/90 border border-[#BAE6FD] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#0284C7]">01</span>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Secure Access</h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mt-1">
                  Simple account login and structured payment flow designed for clarity.
                </p>
              </div>

              <div className="bg-white/90 border border-[#BAE6FD] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#15803D]">02</span>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white flex items-center justify-center">
                    <Zap className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Fast Process</h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mt-1">
                  Quick navigation between plans, automated daily payouts, and payment methods.
                </p>
              </div>

              <div className="bg-white/90 border border-[#BAE6FD] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#D97706]">03</span>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white flex items-center justify-center">
                    <Headphones className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Live Support</h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mt-1">
                  Contact and support options are always easy to find whenever you need assistance.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/60 bg-white/50 backdrop-blur-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#475569]">
          <p>© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setShowPlansModal(true)}
              className="hover:text-[#0284C7] font-semibold transition-colors cursor-pointer"
            >
              Plans
            </button>
            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="hover:text-[#0284C7] font-semibold transition-colors cursor-pointer"
            >
              Platform Overview
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="hover:text-[#0284C7] font-semibold transition-colors cursor-pointer"
            >
              Member Login
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('admin')}
              className="hover:text-[#0284C7] font-semibold transition-colors cursor-pointer"
            >
              Admin Login
            </button>
          </div>
        </div>
      </footer>

      {/* View Plans Modal */}
      {showPlansModal && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-gradient-to-b from-white to-[#EAF6FF] rounded-2xl border border-white shadow-[0_20px_50px_rgba(2,132,199,0.22)] max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
                <div>
                  <h3 className="text-base sm:text-lg font-bold">
                    Investment Schemes &amp; Certificates
                  </h3>
                  <p className="text-xs text-sky-100">
                    Select a plan to start earning verified daily returns.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPlansModal(false)}
                className="w-9 h-9 rounded-xl bg-white/20 border border-white/30 text-white hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white/95 border border-[#BAE6FD] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                      <span>{plan.name}</span>
                      <span className="text-[#0284C7]" aria-hidden="true">·</span>
                      <span className="text-xs font-bold text-[#D97706]">{plan.durationDays} Days</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#475569] tabular-nums">
                      <div>
                        Investment: <strong className="text-[#0F172A]">Rs {plan.price.toLocaleString()}</strong>
                      </div>
                      <div>
                        Daily Profit: <strong className="text-[#0284C7]">Rs {plan.dailyEarning.toLocaleString()}</strong>
                      </div>
                      <div>
                        Total Return: <strong className="text-[#15803D]">Rs {plan.totalEarning.toLocaleString()}</strong>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowPlansModal(false);
                      setCurrentView('register');
                    }}
                    className="min-h-[42px] py-2 px-4 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white text-xs font-bold transition-transform active:scale-95 self-end sm:self-center whitespace-nowrap cursor-pointer shadow-xs"
                  >
                    Subscribe Now
                  </button>
                </div>
              ))}
            </div>

            <div className="p-4 px-5 border-t border-[#BAE6FD] bg-white/80 flex items-center justify-between gap-2">
              <span className="text-xs text-[#475569]">
                Need help choosing? Reach out on WhatsApp.
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowPlansModal(false);
                  setCurrentView('login');
                }}
                className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <span>Sign in</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Info Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-white to-[#EAF6FF] rounded-2xl border border-white shadow-[0_20px_50px_rgba(2,132,199,0.22)] max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
                <h3 className="text-base font-bold text-[#0F172A]">About {siteName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className="w-9 h-9 rounded-xl bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {siteName} provides a fast, clear platform for savings schemes, automated daily yield allocations, and swift withdrawals.
            </p>

            <div className="space-y-2.5 bg-white/90 p-4 rounded-xl border border-[#BAE6FD] text-xs">
              <div className="flex items-center gap-2.5 text-[#0F172A]">
                <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>Encrypted &amp; Protected Transactions</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#0F172A]">
                <Clock className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span>Automated Daily Payouts Every 24h</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#0F172A]">
                <Headphones className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>24/7 Dedicated Investor Helpline</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInfoModal(false)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white font-bold text-xs transition-transform active:scale-95 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
