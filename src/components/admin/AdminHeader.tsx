import React, { useState } from 'react';
import {
  Menu,
  Search,
  LogOut,
  ExternalLink,
  Coins,
  UserCheck,
  Bell,
  ChevronDown,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LoginAsUserModal } from './LoginAsUserModal';
import { PrimeInvestLogo } from '../PrimeInvestLogo';

interface AdminHeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (val: boolean | ((prev: boolean) => boolean)) => void;
  onOpenDistributeProfit: () => void;
  onOpenSearch: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  sidebarOpen,
  setSidebarOpen,
  onOpenDistributeProfit,
  onOpenSearch,
}) => {
  const {
    adminLogout,
    settings,
    setCurrentView,
    deposits,
    withdrawals,
    currentAdminUser,
    refreshCloudData,
    isSyncingCloud,
  } = useApp();
  const [showLoginAsModal, setShowLoginAsModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const pendingDepositsCount = deposits.filter((d) => d.status === 'pending').length;
  const pendingWithdrawsCount = withdrawals.filter((w) => w.status === 'pending').length;
  const totalNotifications = pendingDepositsCount + pendingWithdrawsCount;

  const adminHandle = currentAdminUser?.username || currentAdminUser?.email || 'admin';
  const adminRole = currentAdminUser?.role || 'Super Admin';
  const siteName = settings?.siteName || 'System Invest';

  return (
    <header className="sticky top-0 z-40 w-full h-16 sm:h-[68px] bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] text-white border-b border-orange-200/20 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 shadow-[0_8px_28px_rgba(234,88,12,0.28)]">
      {/* Left section: Sidebar Toggle & Brand Breadcrumb */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          id="btn-admin-sidebar-toggle"
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
          title="Toggle Navigation Sidebar"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-3 whitespace-nowrap shrink-0">
          <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
          <div className="leading-tight">
            <span className="font-jakarta text-base sm:text-[17px] font-bold text-white tracking-tight block">
              {siteName} Admin
            </span>
            <span className="text-xs text-[#FED7AA] font-semibold block">
              Control Center
            </span>
          </div>
        </div>
      </div>

      {/* Center / Search Quick Launcher */}
      <div className="flex items-center flex-1 max-w-xs sm:max-w-md mx-1 sm:mx-3">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full min-h-[42px] flex items-center justify-between px-4 py-2 rounded-xl border border-white/25 bg-white/15 hover:bg-white/22 text-[13px] font-medium text-white transition cursor-pointer"
        >
          <span className="truncate">Search users, logs, gateways...</span>
          <Search className="w-4 h-4 text-[#FEF08A] shrink-0 ml-2" />
        </button>
      </div>

      {/* Right section: Action Tools & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Login as User Quick Launcher */}
        <button
          id="btn-header-login-as-user"
          type="button"
          onClick={() => setShowLoginAsModal(true)}
          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] hover:from-[#F97316] hover:to-[#B45309] border border-white/25 text-white text-[13px] font-bold hidden md:flex items-center gap-1.5 transition active:scale-95 shadow-sm cursor-pointer whitespace-nowrap"
          title="Login as any investor to manage their account"
        >
          <UserCheck className="w-4 h-4" />
          <span>Login As User</span>
        </button>

        {/* Sync Data Quick Action */}
        <button
          id="btn-header-sync-cloud"
          type="button"
          onClick={() => void refreshCloudData()}
          disabled={isSyncingCloud}
          className="min-h-[42px] px-3.5 py-2 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white text-[13px] font-bold flex items-center gap-1.5 transition active:scale-95 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          title="Refresh latest records from database"
          aria-label="Sync database records"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncingCloud ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isSyncingCloud ? 'Syncing...' : 'Sync'}</span>
        </button>

        {/* Distribute Profit Quick Action */}
        <button
          id="btn-header-distribute-profit"
          type="button"
          onClick={onOpenDistributeProfit}
          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] border border-white/25 text-white text-[13px] font-bold hidden sm:flex items-center gap-1.5 transition active:scale-95 shadow-sm cursor-pointer whitespace-nowrap"
          title="Distribute 24h Daily ROI Yield"
        >
          <Coins className="w-4 h-4 text-white" />
          <span>ROI Cron</span>
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserDropdown(false);
            }}
            className="relative w-11 h-11 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
            title="System Alerts & Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-[18px] h-[18px] text-[#FEF08A]" />
            {totalNotifications > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-gradient-to-b from-[#EF4444] to-[#B91C1C] border border-white text-white text-[11px] font-bold font-mono tabular-nums leading-none">
                {totalNotifications}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-13 w-80 max-w-[calc(100vw-1.5rem)] p-4 rounded-2xl border border-[#EFE2D1] bg-white text-[#111827] shadow-[0_16px_40px_rgba(234,88,12,0.18)] z-50 text-[13px]">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#EFE2D1] mb-3">
                <span className="font-jakarta font-bold flex items-center gap-1.5 text-sm text-[#111827]">
                  <Bell className="w-4 h-4 text-[#EA580C]" />
                  <span>Pending Queues ({totalNotifications})</span>
                </span>
                <span className="text-xs text-[#15803D] font-mono font-bold">Live Sync</span>
              </div>

              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                <div
                  className={`p-3 rounded-xl border ${
                    pendingDepositsCount > 0
                      ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                      : 'bg-[#FFF9F2] border-[#EFE2D1]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#15803D]">Pending Deposits</span>
                    <span className="font-mono tabular-nums font-bold text-[#15803D]">
                      {pendingDepositsCount} pending
                    </span>
                  </div>
                  <p className="text-xs text-[#374151] mt-1">
                    {pendingDepositsCount > 0
                      ? 'Investors have submitted deposit slips waiting for verification.'
                      : 'All deposit receipts are verified and up to date.'}
                  </p>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    pendingWithdrawsCount > 0
                      ? 'bg-[#FFF3E6] border-[#F7D9B9]'
                      : 'bg-[#FFF9F2] border-[#EFE2D1]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#C2410C]">Pending Withdrawals</span>
                    <span className="font-mono tabular-nums font-bold text-[#C2410C]">
                      {pendingWithdrawsCount} pending
                    </span>
                  </div>
                  <p className="text-xs text-[#374151] mt-1">
                    {pendingWithdrawsCount > 0
                      ? 'Payout requests waiting for bank or mobile wallet dispatch.'
                      : 'All investor withdrawal requests have been dispatched.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Client Website Preview Link */}
        <button
          id="btn-admin-view-site"
          type="button"
          onClick={() => setCurrentView('landing')}
          className="min-h-[42px] px-3.5 py-2 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white text-[13px] transition hidden xl:flex items-center gap-1.5 font-bold cursor-pointer whitespace-nowrap"
          title="Preview Investor Website"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Live Site</span>
        </button>

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowUserDropdown(!showUserDropdown);
              setShowNotifications(false);
            }}
            className="min-h-[42px] flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 text-white transition shadow-xs cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white flex items-center justify-center font-bold text-xs shrink-0">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="text-[13px] font-bold font-mono hidden sm:inline max-w-[125px] truncate">
              {adminHandle}
            </span>
            <ChevronDown className="w-4 h-4 text-white/90" />
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 top-13 w-64 p-2.5 rounded-2xl border border-[#EFE2D1] bg-white text-[#111827] shadow-[0_16px_40px_rgba(234,88,12,0.18)] z-50 text-[13px]">
              <div className="p-2.5 border-b border-[#EFE2D1] mb-1.5">
                <p className="font-jakarta font-bold text-sm text-[#111827] truncate">
                  {currentAdminUser?.name || adminHandle}
                </p>
                <p className="text-xs text-[#C2410C] font-mono font-semibold mt-0.5">
                  @{adminHandle} · {adminRole}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowLoginAsModal(true);
                  setShowUserDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#FFF3E6] flex items-center gap-2 transition font-semibold text-[#111827] cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Impersonate Investor</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenDistributeProfit();
                  setShowUserDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#FFF3E6] flex items-center gap-2 transition font-semibold text-[#111827] cursor-pointer"
              >
                <Coins className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Trigger ROI Yield</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentView('landing');
                  setShowUserDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#FFF3E6] flex items-center gap-2 transition font-semibold text-[#111827] cursor-pointer xl:hidden"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#C2410C]" />
                <span>View Live Website</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  adminLogout();
                  setShowUserDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-[#B91C1C] hover:bg-rose-50 flex items-center gap-2 transition mt-1 border-t border-[#EFE2D1] pt-2.5 font-bold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {showLoginAsModal && (
        <LoginAsUserModal onClose={() => setShowLoginAsModal(false)} />
      )}
    </header>
  );
};
