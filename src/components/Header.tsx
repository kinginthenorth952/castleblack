import { useState } from 'react';
import { ArrowLeft, Bell, Clock, Menu, User as UserIcon, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrimeInvestLogo } from './PrimeInvestLogo';
import { ThemeToggle } from './ThemeToggle';

export function Header({
  title,
  subtitle,
  showBack = false,
  rightAction,
}: {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: 'history' | 'profile' | 'add' | 'notifications';
}) {
  const { currentView, setCurrentView, currentUser, settings } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // Dashboard fallback header
  if (currentView === 'dashboard') {
    return (
      <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#F97316] text-white border-b border-orange-300/25 shadow-[0_8px_28px_rgba(234,88,12,0.28)] transition-all duration-300">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
            <span className="font-jakarta font-bold text-base sm:text-lg tracking-tight text-white">
              {settings?.siteName || 'System Invest'}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle variant="header" id="header-theme-toggle" />

            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-[#FEF08A]" />
            </button>

            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label="Navigation Menu"
            >
              {showMenu ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
            </button>
          </div>
        </div>

        {showNotifications && (
          <div className="absolute right-3 top-16 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl border border-[#EFE2D1] dark:border-[#2D2019] bg-white dark:bg-[#140F0D] shadow-[0_16px_40px_rgba(234,88,12,0.18)] dark:shadow-[0_18px_44px_rgba(0,0,0,0.6)] z-50 text-xs text-[#111827] dark:text-stone-100">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#F6ECDF] dark:border-[#2D2019] mb-2.5">
              <span className="font-jakarta font-bold flex items-center gap-1.5 text-[#111827] dark:text-stone-100">
                <Bell className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" /> Notifications
              </span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="p-1 text-[#57534E] dark:text-stone-400 hover:text-[#111827] dark:hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <div className="p-3 rounded-xl border border-orange-200 dark:border-orange-800/50 bg-[#FFF7ED] dark:bg-orange-950/35">
                <p className="font-semibold text-[#C2410C] dark:text-[#FB923C]">Official Notice</p>
                <p className="mt-1 leading-relaxed text-xs text-[#374151] dark:text-stone-300">{settings.noticeBanner}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#BDE7D1] dark:border-emerald-800/50 bg-[#ECFDF5] dark:bg-emerald-950/35">
                <p className="font-semibold text-[#15803D] dark:text-emerald-300">Payment Gateway Active</p>
                <p className="mt-1 leading-relaxed text-xs text-[#374151] dark:text-stone-300">
                  Easypaisa deposits to {settings.easypaisaTitle} ({settings.easypaisaAccount}) are active.
                </p>
              </div>
            </div>
          </div>
        )}

        {showMenu && (
          <div className="absolute right-3 top-16 w-64 p-3 rounded-2xl border border-[#EFE2D1] dark:border-[#2D2019] bg-white dark:bg-[#140F0D] shadow-[0_16px_40px_rgba(234,88,12,0.18)] dark:shadow-[0_18px_44px_rgba(0,0,0,0.6)] z-50 text-[#111827] dark:text-stone-100">
            <div className="px-3 py-2 border-b border-[#F6ECDF] dark:border-[#2D2019] mb-1">
              <p className="text-xs font-bold text-[#111827] dark:text-stone-100">{currentUser?.username || 'Guest'}</p>
              <p className="text-xs text-[#57534E] dark:text-stone-400">{currentUser?.mobile || currentUser?.email || 'Not logged in'}</p>
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => { setCurrentView('plans'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#111827] dark:text-stone-100 hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] hover:text-[#C2410C] dark:hover:text-[#FB923C] cursor-pointer"
              >
                Investment Plans
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('invest-logs'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#111827] dark:text-stone-100 hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] hover:text-[#C2410C] dark:hover:text-[#FB923C] cursor-pointer"
              >
                My Plans
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('referrals'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#111827] dark:text-stone-100 hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] hover:text-[#C2410C] dark:hover:text-[#FB923C] cursor-pointer"
              >
                Referral Network
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('deposit-history'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#111827] dark:text-stone-100 hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] hover:text-[#C2410C] dark:hover:text-[#FB923C] cursor-pointer"
              >
                Deposit History
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('withdraw-history'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#111827] dark:text-stone-100 hover:bg-[#FFF3E6] dark:hover:bg-[#1E1511] hover:text-[#C2410C] dark:hover:text-[#FB923C] cursor-pointer"
              >
                Withdraw History
              </button>
            </div>
          </div>
        )}
      </header>
    );
  }

  // Inner Views Header
  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#F97316] text-white border-b border-orange-300/25 shadow-[0_8px_28px_rgba(234,88,12,0.28)] transition-all duration-300">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        {showBack ? (
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0"
            aria-label="Go Back"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
        ) : (
          <div className="w-11 shrink-0" />
        )}

        <div className="flex items-center gap-2.5 min-w-0">
          <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
          <div className="text-left min-w-0">
            <h1 className="font-jakarta text-sm sm:text-base font-bold leading-tight text-white truncate">
              {title || settings?.siteName || 'System Invest'}
            </h1>
            {subtitle && (
              <p className="text-xs font-medium leading-none text-orange-100/95 mt-1 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle variant="header" id="inner-header-theme-toggle" />

          {rightAction === 'history' && (
            <button
              type="button"
              onClick={() => setCurrentView('deposit-history')}
              className="w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              title="Payment History"
            >
              <Clock className="w-5 h-5 text-[#FEF08A]" />
            </button>
          )}
          {rightAction === 'profile' && (
            <button
              type="button"
              onClick={() => setCurrentView('profile')}
              className="w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              title="My Profile"
            >
              <UserIcon className="w-5 h-5 text-white" />
            </button>
          )}
          {rightAction === 'add' && (
            <button
              type="button"
              onClick={() => setCurrentView('plans')}
              className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#EA580C] border border-white/30 flex items-center justify-center text-white transition-transform active:scale-95 font-bold text-xl cursor-pointer shadow-sm"
              title="Buy Plan"
            >
              +
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
