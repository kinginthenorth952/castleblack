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
import { ThemeToggle } from '../components/ThemeToggle';
import { resolveWhatsAppUrl } from '../utils/whatsapp';

export function LandingPageView() {
  const { setCurrentView, settings, plans } = useApp();
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showPlansModal, setShowPlansModal] = useState(false);

  const siteName = settings?.siteName || 'System Invest';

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
    <div className="min-h-screen bg-transparent text-[#111827] dark:text-[#FAF7F2] flex flex-col justify-between font-sans antialiased selection:bg-[#EA580C] selection:text-white transition-colors duration-300">
      {/* Glowing Molten Orange Header */}
      <header className="sticky top-0 z-30 w-full bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#F97316] dark:from-[#7C2D12] dark:via-[#9A3412] dark:to-[#EA580C] text-white border-b border-orange-300/25 shadow-[0_8px_28px_rgba(234,88,12,0.28)] transition-all duration-300">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
            <span className="font-jakarta text-lg font-bold tracking-tight text-white whitespace-nowrap">
              {siteName}
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-orange-50">
            <a
              href="#overview"
              className="hover:text-[#FEF08A] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <button
              type="button"
              onClick={() => setShowPlansModal(true)}
              className="hover:text-[#FEF08A] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Investment Plans
            </button>
            <a
              href="#support"
              className="hover:text-[#FEF08A] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Support
            </a>
            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="hover:text-[#FEF08A] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle variant="header" id="landing-header-theme-toggle" />
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="min-h-[42px] px-4 sm:px-5 py-2 rounded-xl bg-white hover:bg-[#FFF7ED] text-[#9A3412] text-xs sm:text-sm font-bold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.16)]"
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
          <div className="relative overflow-hidden w-full bg-white dark:bg-[#140F0D] rounded-3xl p-6 sm:p-12 border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_16px_44px_rgba(234,88,12,0.12)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.55)] text-center transition-colors duration-300">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[28rem] h-48 rounded-full bg-gradient-to-b from-[#F97316]/15 to-transparent blur-3xl"
            />
            <div className="relative z-10 flex justify-center mb-4">
              <PrimeInvestLogo size="lg" customLogoUrl={settings?.logoUrl} />
            </div>

            <p className="relative z-10 text-xs font-bold uppercase tracking-[0.14em] text-[#C2410C] dark:text-[#FB923C] mb-2">
              {settings?.siteSubtitle || 'Online Investment Platform'}
            </p>

            <h1 className="relative z-10 font-jakarta text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#111827] dark:text-[#FAF7F2] tracking-tight leading-[1.15] max-w-2xl mx-auto text-balance">
              {settings?.heroHeadline || 'Build Your Financial Future With Confidence'}
            </h1>

            <p className="relative z-10 text-sm sm:text-base text-[#374151] dark:text-[#D6CFC7] max-w-xl mx-auto mt-3 leading-relaxed">
              {settings?.heroSubheadline ||
                'System Invest gives you a simple, modern and professional way to explore investment opportunities, access your account and stay connected with support.'}
            </p>

            <div className="relative z-10 grid grid-cols-2 gap-3 max-w-md mx-auto mt-7 w-full">
              <button
                type="button"
                onClick={() => setCurrentView('login')}
                className="min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-110 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer whitespace-nowrap shadow-[0_8px_24px_rgba(234,88,12,0.34)]"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('register')}
                className="min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#EA580C] hover:brightness-110 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer whitespace-nowrap shadow-[0_8px_24px_rgba(249,115,22,0.32)]"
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
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C2410C] dark:text-[#FB923C]">
                Direct Channels
              </p>
              <h2 className="font-jakarta text-lg sm:text-2xl font-bold text-[#111827] dark:text-[#FAF7F2] tracking-tight mt-0.5">
                Community &amp; Plan Access
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C2410C] dark:text-[#FB923C] hover:underline self-start sm:self-auto cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Platform Information</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => handleOpenLink(whatsappGroupUrl)}
              className="min-h-[114px] bg-gradient-to-br from-[#EA580C] via-[#C2410C] to-[#9A3412] rounded-2xl p-4 sm:p-5 border border-orange-300/30 shadow-[0_10px_26px_rgba(234,88,12,0.28)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-[#FEF08A]" />
              </div>
              <div>
                <span className="block text-sm font-bold">WhatsApp Group</span>
                <span className="block text-xs text-orange-100/95 mt-0.5">Member community</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenLink(whatsappAdminUrl)}
              className="min-h-[114px] bg-gradient-to-br from-[#16A34A] to-[#15803D] rounded-2xl p-4 sm:p-5 border border-[#15803D]/30 shadow-[0_8px_22px_rgba(21,128,61,0.22)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold">WhatsApp Admin</span>
                <span className="block text-xs text-emerald-50 mt-0.5">Direct desk support</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenLink(whatsappChannelUrl)}
              className="min-h-[114px] bg-gradient-to-br from-[#292524] via-[#1C1917] to-[#0C0A09] rounded-2xl p-4 sm:p-5 border border-orange-400/25 shadow-[0_8px_22px_rgba(12,10,9,0.28)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-[#FB923C] flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold">WhatsApp Channel</span>
                <span className="block text-xs text-stone-300 mt-0.5">Official updates</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowPlansModal(true)}
              className="min-h-[114px] bg-gradient-to-br from-[#FB923C] via-[#F97316] to-[#D97706] rounded-2xl p-4 sm:p-5 border border-orange-200/40 shadow-[0_10px_26px_rgba(249,115,22,0.3)] flex flex-col items-start justify-between gap-3 transition-transform active:scale-95 cursor-pointer text-left text-white"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold">View Plans</span>
                <span className="block text-xs text-orange-50 mt-0.5">Explore active tiers</span>
              </div>
            </button>
          </div>
        </section>

        {/* Why Choose Us */}
        <section>
          <div className="bg-white dark:bg-[#140F0D] rounded-3xl p-6 sm:p-10 border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_14px_38px_rgba(234,88,12,0.08)] dark:shadow-none transition-colors duration-300">
            <div className="max-w-xl mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C2410C] dark:text-[#FB923C]">
                Platform Standards
              </p>
              <h2 className="font-jakarta text-xl sm:text-3xl font-bold text-[#111827] dark:text-[#FAF7F2] tracking-tight mt-1">
                Why Choose Us
              </h2>
              <p className="text-sm text-[#374151] dark:text-[#D6CFC7] mt-1.5 leading-relaxed">
                Simple access, clear plan presentation and automated daily payouts.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] rounded-2xl p-5 transition-colors duration-300">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#C2410C] dark:text-[#FB923C]">01</span>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(234,88,12,0.28)]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-jakarta text-base font-bold text-[#111827] dark:text-[#FAF7F2]">Secure Access</h3>
                <p className="text-xs sm:text-sm text-[#374151] dark:text-[#D6CFC7] leading-relaxed mt-1">
                  Simple account login and structured payment flow designed for clarity.
                </p>
              </div>

              <div className="bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] rounded-2xl p-5 transition-colors duration-300">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#15803D] dark:text-emerald-400">02</span>
                  <div className="w-9 h-9 rounded-xl bg-[#15803D] text-white flex items-center justify-center shadow-xs">
                    <Zap className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-jakarta text-base font-bold text-[#111827] dark:text-[#FAF7F2]">Fast Process</h3>
                <p className="text-xs sm:text-sm text-[#374151] dark:text-[#D6CFC7] leading-relaxed mt-1">
                  Quick navigation between plans, automated daily payouts, and payment methods.
                </p>
              </div>

              <div className="bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] rounded-2xl p-5 transition-colors duration-300">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#EA580C] dark:text-[#FB923C]">03</span>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(249,115,22,0.28)]">
                    <Headphones className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-jakarta text-base font-bold text-[#111827] dark:text-[#FAF7F2]">Live Support</h3>
                <p className="text-xs sm:text-sm text-[#374151] dark:text-[#D6CFC7] leading-relaxed mt-1">
                  Contact and support options are always easy to find whenever you need assistance.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#EFE2D1] dark:border-[#2D2019] bg-white/85 dark:bg-[#100B09]/90 backdrop-blur-xs transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#374151] dark:text-[#A89F96]">
          <p className="font-medium">© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setShowPlansModal(true)}
              className="hover:text-[#C2410C] dark:hover:text-[#FB923C] font-bold transition-colors cursor-pointer"
            >
              Plans
            </button>
            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="hover:text-[#C2410C] dark:hover:text-[#FB923C] font-bold transition-colors cursor-pointer"
            >
              Platform Overview
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="hover:text-[#C2410C] dark:hover:text-[#FB923C] font-bold transition-colors cursor-pointer"
            >
              Member Login
            </button>
          </div>
        </div>
      </footer>

      {/* View Plans Modal */}
      {showPlansModal && (
        <div className="fixed inset-0 z-50 bg-[#111827]/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#140F0D] rounded-2xl border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_20px_54px_rgba(234,88,12,0.22)] dark:shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#F97316] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
                <div>
                  <h3 className="font-jakarta text-base sm:text-lg font-bold text-white">
                    Investment Schemes &amp; Certificates
                  </h3>
                  <p className="text-xs text-orange-100">
                    Select a plan to start earning verified daily returns.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPlansModal(false)}
                className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 text-white hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-3 bg-[#FFF9F2] dark:bg-[#0B0807]">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white dark:bg-[#140F0D] border border-[#EFE2D1] dark:border-[#2D2019] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs dark:shadow-none"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-[#FAF7F2]">
                      <span>{plan.name}</span>
                      <span className="text-[#C2410C] dark:text-[#FB923C]" aria-hidden="true">·</span>
                      <span className="text-xs font-bold text-[#EA580C] dark:text-[#FB923C]">{plan.durationDays} Days</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#374151] dark:text-[#D6CFC7] tabular-nums">
                      <div>
                        Investment: <strong className="text-[#111827] dark:text-[#FAF7F2] font-mono">Rs {plan.price.toLocaleString()}</strong>
                      </div>
                      <div>
                        Daily Profit: <strong className="text-[#C2410C] dark:text-[#FB923C] font-mono">Rs {plan.dailyEarning.toLocaleString()}</strong>
                      </div>
                      <div>
                        Total Return: <strong className="text-[#15803D] dark:text-emerald-400 font-mono">Rs {plan.totalEarning.toLocaleString()}</strong>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowPlansModal(false);
                      setCurrentView('register');
                    }}
                    className="min-h-[42px] py-2 px-4 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs font-bold transition-transform active:scale-95 self-end sm:self-center whitespace-nowrap cursor-pointer shadow-[0_4px_14px_rgba(234,88,12,0.26)]"
                  >
                    Subscribe Now
                  </button>
                </div>
              ))}
            </div>

            <div className="p-4 px-5 border-t border-[#EFE2D1] dark:border-[#2D2019] bg-white dark:bg-[#140F0D] flex items-center justify-between gap-2">
              <span className="text-xs text-[#374151] dark:text-[#D6CFC7]">
                Need help choosing? Reach out on WhatsApp.
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowPlansModal(false);
                  setCurrentView('login');
                }}
                className="text-xs font-bold text-[#C2410C] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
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
        <div className="fixed inset-0 z-50 bg-[#111827]/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#140F0D] rounded-2xl border border-[#EFE2D1] dark:border-[#2D2019] shadow-[0_20px_54px_rgba(234,88,12,0.22)] dark:shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
                <h3 className="font-jakarta text-base font-bold text-[#111827] dark:text-[#FAF7F2]">About {siteName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className="w-9 h-9 rounded-xl bg-[#FFF9F2] dark:bg-[#19120F] border border-[#EFE2D1] dark:border-[#2D2019] text-[#57534E] dark:text-stone-300 hover:text-[#111827] dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#374151] dark:text-[#D6CFC7] leading-relaxed">
              {siteName} provides a fast, clear platform for savings schemes, automated daily yield allocations, and swift withdrawals.
            </p>

            <div className="space-y-2.5 bg-[#FFF9F2] dark:bg-[#19120F] p-4 rounded-xl border border-[#EFE2D1] dark:border-[#2D2019] text-xs font-medium">
              <div className="flex items-center gap-2.5 text-[#111827] dark:text-[#FAF7F2]">
                <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
                <span>Encrypted &amp; Protected Transactions</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#111827] dark:text-[#FAF7F2]">
                <Clock className="w-4 h-4 text-[#C2410C] dark:text-[#FB923C] shrink-0" />
                <span>Automated Daily Payouts Every 24h</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#111827] dark:text-[#FAF7F2]">
                <Headphones className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] shrink-0" />
                <span>24/7 Dedicated Investor Helpline</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInfoModal(false)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold text-xs transition-transform active:scale-95 cursor-pointer shadow-[0_6px_20px_rgba(234,88,12,0.3)]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
