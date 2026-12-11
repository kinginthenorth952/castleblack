import { useState } from 'react';
import { ArrowLeft, Bell, Clock, Menu, User as UserIcon, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrimeInvestLogo } from './PrimeInvestLogo';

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
      <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0369A1] text-white border-b border-white/25 shadow-[0_4px_18px_rgba(2,132,199,0.28)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
            <span className="font-jakarta font-bold text-base sm:text-lg tracking-tight text-white drop-shadow-xs">
              {settings?.siteName || 'Systems Hub Pay'}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-11 h-11 rounded-xl border border-white/35 bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-[#FDE047]" />
            </button>

            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="w-11 h-11 rounded-xl border border-white/35 bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label="Navigation Menu"
            >
              {showMenu ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
            </button>
          </div>
        </div>

        {showNotifications && (
          <div className="absolute right-3 top-16 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl border border-white bg-gradient-to-b from-white to-[#EAF6FF] shadow-[0_14px_36px_rgba(2,132,199,0.22)] z-50 text-xs text-[#0F172A]">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#BAE6FD] mb-2.5">
              <span className="font-bold flex items-center gap-1.5 text-[#0F172A]">
                <Bell className="w-3.5 h-3.5 text-[#F59E0B]" /> Notifications
              </span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="p-1 text-[#475569] hover:text-[#0F172A] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <div className="p-3 rounded-xl border border-[#BAE6FD] bg-white/80">
                <p className="font-semibold text-[#D97706]">Official Notice</p>
                <p className="mt-1 leading-relaxed text-xs text-[#0F172A]">{settings.noticeBanner}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#BAE6FD] bg-white/80">
                <p className="font-semibold text-[#0284C7]">Payment Gateway Active</p>
                <p className="mt-1 leading-relaxed text-xs text-[#475569]">
                  Easypaisa deposits to {settings.easypaisaTitle} ({settings.easypaisaAccount}) are active.
                </p>
              </div>
            </div>
          </div>
        )}

        {showMenu && (
          <div className="absolute right-3 top-16 w-64 p-3 rounded-2xl border border-white bg-gradient-to-b from-white to-[#EAF6FF] shadow-[0_14px_36px_rgba(2,132,199,0.22)] z-50 text-[#0F172A]">
            <div className="px-3 py-2 border-b border-[#BAE6FD] mb-1">
              <p className="text-xs font-bold text-[#0F172A]">{currentUser?.username || 'Guest'}</p>
              <p className="text-[11px] text-[#475569]">{currentUser?.mobile || currentUser?.email || 'Not logged in'}</p>
            </div>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => { setCurrentView('plans'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#0F172A] hover:bg-[#E0F2FE] cursor-pointer"
              >
                Investment Plans
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('invest-logs'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#0F172A] hover:bg-[#E0F2FE] cursor-pointer"
              >
                My Plans
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('referrals'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#0F172A] hover:bg-[#E0F2FE] cursor-pointer"
              >
                Referral Network
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('deposit-history'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#0F172A] hover:bg-[#E0F2FE] cursor-pointer"
              >
                Deposit History
              </button>
              <button
                type="button"
                onClick={() => { setCurrentView('withdraw-history'); setShowMenu(false); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition text-[#0F172A] hover:bg-[#E0F2FE] cursor-pointer"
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
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#0369A1] text-white border-b border-white/25 shadow-[0_4px_18px_rgba(2,132,199,0.28)]">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        {showBack ? (
          <button
            type="button"
            onClick={() => setCurrentView('dashboard')}
            className="w-11 h-11 rounded-xl border border-white/35 bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0"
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
            <h1 className="font-jakarta text-sm sm:text-base font-bold leading-tight text-white truncate drop-shadow-xs">
              {title || settings?.siteName || 'Systems Hub Pay'}
            </h1>
            {subtitle && (
              <p className="text-[11px] font-medium leading-none text-sky-100 mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rightAction === 'history' && (
            <button
              type="button"
              onClick={() => setCurrentView('deposit-history')}
              className="w-11 h-11 rounded-xl border border-white/35 bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              title="Payment History"
            >
              <Clock className="w-5 h-5 text-[#FDE047]" />
            </button>
          )}
          {rightAction === 'profile' && (
            <button
              type="button"
              onClick={() => setCurrentView('profile')}
              className="w-11 h-11 rounded-xl border border-white/35 bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors duration-200 cursor-pointer"
              title="My Profile"
            >
              <UserIcon className="w-5 h-5 text-white" />
            </button>
          )}
          {rightAction === 'add' && (
            <button
              type="button"
              onClick={() => setCurrentView('plans')}
              className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] border border-white/40 flex items-center justify-center text-white transition-transform active:scale-95 font-bold text-xl cursor-pointer shadow-sm"
              title="Buy Plan"
            >
              +
            </button>
          )}
          {!rightAction && <div className="w-11" />}
        </div>
      </div>
    </header>
  );
}
