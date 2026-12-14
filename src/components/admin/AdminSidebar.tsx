import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Settings,
  CreditCard,
  Package,
  FolderTree,
  Receipt,
  Layers,
  DollarSign,
  KeyRound,
  ShieldAlert,
  ArrowDownLeft,
  ArrowUpRight,
  LogOut,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Briefcase,
  Coins,
  FileText,
  TrendingUp,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PrimeInvestLogo } from '../PrimeInvestLogo';
import { UserSegmentFilter, computeUserSegmentSets } from '../../utils/adminAnalytics';

export type AdminTab =
  | 'DASHBOARD'
  | 'MEMBERS'
  | 'SETTINGS'
  | 'CURRENCY_ACCOUNTS'
  | 'PACKAGES'
  | 'CATEGORIES'
  | 'EXPENSES'
  | 'WITHDRAW_SLABS'
  | 'WEAK_PASSWORDS'
  | 'BLOCKED_DEVICES'
  | 'DEPOSITS'
  | 'WITHDRAWALS'
  | 'USERS'
  | 'TRANSACTIONS'
  | 'WEEKLY_SALARY'
  | 'SALARY_CLAIMS'
  | 'GAMING_SETTINGS'
  | 'SPINNER';

interface AdminSidebarProps {
  currentTab: AdminTab;
  setCurrentTab: (tab: AdminTab) => void;
  activeUserSegment?: UserSegmentFilter;
  onSelectUsersSegment?: (segment: UserSegmentFilter) => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  onOpenDistributeProfit: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentTab,
  setCurrentTab,
  activeUserSegment = 'ALL',
  onSelectUsersSegment,
  isOpen,
  setIsOpen,
  onOpenDistributeProfit,
}) => {
  const {
    users,
    deposits,
    withdrawals,
    userPlans,
    transactions,
    adminLogout,
    currentAdminUser,
    settings,
  } = useApp();

  const pendingDepositsCount = deposits.filter((d) => d.status === 'pending').length;
  const pendingWithdrawsCount = withdrawals.filter((w) => w.status === 'pending').length;
  const paidUsersCount = computeUserSegmentSets(
    users,
    deposits,
    withdrawals,
    userPlans,
    transactions
  ).paidUserIds.size;

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    manage_plan: true,
    manage_user: true,
    all_transaction: true,
    deposits: true,
    withdrawals: true,
    reports: false,
    settings: true,
  });

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const siteName = settings?.siteName || 'System Invest';

  const menuSections = [
    {
      type: 'single',
      id: 'DASHBOARD' as AdminTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: 'Live',
      badgeColor: 'bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]',
    },
    {
      type: 'single',
      id: 'PACKAGES' as AdminTab,
      label: 'Plans Activity',
      icon: TrendingUp,
      badge: null,
    },
    {
      type: 'single',
      id: 'TRANSACTIONS' as AdminTab,
      label: 'Finance & Profit',
      icon: DollarSign,
      badge: null,
    },
    {
      type: 'group',
      key: 'manage_plan',
      title: 'Manage Plans',
      icon: Package,
      items: [
        {
          id: 'PACKAGES' as AdminTab,
          label: 'Plan List',
          icon: Package,
          badge: null,
        },
        {
          id: 'CATEGORIES' as AdminTab,
          label: 'Plan Categories',
          icon: FolderTree,
          badge: null,
        },
      ],
    },
    {
      type: 'group',
      key: 'manage_user',
      title: 'Manage Users',
      icon: Users,
      items: [
        {
          id: 'USERS' as AdminTab,
          userSegment: 'ALL' as UserSegmentFilter,
          label: 'All Users',
          icon: Users,
          badge: users.length,
          badgeColor: 'bg-[#FFF3E6] text-[#C2410C]',
        },
        {
          id: 'USERS' as AdminTab,
          userSegment: 'PAID_USERS' as UserSegmentFilter,
          label: 'Paid Users',
          icon: CheckCircle2,
          badge: paidUsersCount,
          badgeColor: 'bg-[#ECFDF5] text-[#15803D]',
        },
        {
          id: 'MEMBERS' as AdminTab,
          label: 'Admin Accounts',
          icon: ShieldCheck,
          badge: null,
        },
      ],
    },
    {
      type: 'group',
      key: 'all_transaction',
      title: 'Ledger & Plans',
      icon: Receipt,
      items: [
        {
          id: 'TRANSACTIONS' as AdminTab,
          label: 'Transactions',
          icon: Receipt,
          badge: null,
        },
        {
          id: 'PACKAGES' as AdminTab,
          label: 'Investments',
          icon: Briefcase,
          badge: null,
        },
      ],
    },
    {
      type: 'group',
      key: 'deposits',
      title: 'Manage Deposits',
      icon: ArrowDownLeft,
      items: [
        {
          id: 'DEPOSITS' as AdminTab,
          label: 'Pending Deposits',
          icon: ArrowDownLeft,
          badge: pendingDepositsCount > 0 ? pendingDepositsCount : null,
          badgeColor: 'bg-[#DC2626] text-white font-bold',
        },
        {
          id: 'DEPOSITS' as AdminTab,
          label: 'Approved Deposits',
          icon: CheckCircle2,
          badge: null,
        },
      ],
    },
    {
      type: 'group',
      key: 'withdrawals',
      title: 'Manage Withdrawals',
      icon: ArrowUpRight,
      items: [
        {
          id: 'WITHDRAWALS' as AdminTab,
          label: 'Pending Withdrawals',
          icon: ArrowUpRight,
          badge: pendingWithdrawsCount > 0 ? pendingWithdrawsCount : null,
          badgeColor: 'bg-[#D97706] text-white font-bold',
        },
        {
          id: 'WITHDRAWALS' as AdminTab,
          label: 'Approved Withdrawals',
          icon: CheckCircle2,
          badge: null,
        },
        {
          id: 'WITHDRAW_SLABS' as AdminTab,
          label: 'Withdraw Slabs',
          icon: Layers,
          badge: null,
        },
      ],
    },
    {
      type: 'group',
      key: 'reports',
      title: 'Reports & Security',
      icon: FileText,
      items: [
        {
          id: 'EXPENSES' as AdminTab,
          label: 'Platform Expenses',
          icon: DollarSign,
          badge: null,
        },
        {
          id: 'WEEKLY_SALARY' as AdminTab,
          label: 'Weekly Salary',
          icon: Briefcase,
          badge: null,
        },
        {
          id: 'WEAK_PASSWORDS' as AdminTab,
          label: 'Security & Audit',
          icon: KeyRound,
          badge: 'Audit',
          badgeColor: 'bg-[#FFF3E6] text-[#C2410C]',
        },
        {
          id: 'BLOCKED_DEVICES' as AdminTab,
          label: 'Blocked Devices',
          icon: ShieldAlert,
          badge: null,
        },
      ],
    },
    {
      type: 'group',
      key: 'settings',
      title: 'General Settings',
      icon: Settings,
      items: [
        {
          id: 'SETTINGS' as AdminTab,
          label: 'System Settings',
          icon: Settings,
          badge: null,
        },
        {
          id: 'CURRENCY_ACCOUNTS' as AdminTab,
          label: 'Payment Gateways',
          icon: CreditCard,
          badge: null,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#110B07]/45 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Clean White Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 lg:w-[296px] bg-white border-r border-[#EFE2D1] text-[#111827] flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 shadow-[0_8px_24px_rgba(234,88,12,0.08)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header (Mobile Drawer) */}
        <div className="p-4 border-b border-orange-200/20 bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] text-white flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-3">
            <PrimeInvestLogo size="sm" customLogoUrl={settings?.logoUrl} />
            <div>
              <span className="font-jakarta text-base font-bold tracking-tight text-white block">
                {siteName}
              </span>
              <span className="text-xs text-[#FED7AA] font-semibold block">Admin Console</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            aria-label="Close Sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Distribute Profit Action Button pinned at top of sidebar */}
        <div className="p-3.5 border-b border-[#EFE2D1] bg-[#FFF9F2]">
          <button
            id="btn-sidebar-distribute-profit"
            type="button"
            onClick={() => {
              onOpenDistributeProfit();
              if (window.innerWidth < 1024) setIsOpen(false);
            }}
            className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] active:scale-[0.98] text-white font-jakarta font-bold text-[13.5px] shadow-[0_6px_14px_rgba(21,128,61,0.22)] flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Coins className="w-[18px] h-[18px] text-white" />
              <span>Distribute ROI Profit</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-lg bg-white/20 font-mono font-bold text-white">
              24h
            </span>
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <div className="flex-1 min-h-0 overflow-y-auto smooth-scroll touch-pan-y px-3.5 py-3.5 space-y-2.5">
          {menuSections.map((section, idx) => {
            if (section.type === 'single') {
              const Icon = section.icon;
              const isActive = currentTab === section.id;
              return (
                <button
                  key={idx}
                  id={`nav-item-${section.id.toLowerCase()}`}
                  type="button"
                  onClick={() => {
                    setCurrentTab(section.id as AdminTab);
                    if (window.innerWidth < 1024) setIsOpen(false);
                  }}
                  className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                      : 'text-[#374151] hover:bg-[#FFF3E6] hover:text-[#C2410C] font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-[#FEF08A]' : 'text-[#EA580C]'}`} />
                    <span>{section.label}</span>
                  </div>

                  {section.badge && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-md font-mono font-bold ${
                        isActive ? 'bg-white/20 text-white' : section.badgeColor
                      }`}
                    >
                      {section.badge}
                    </span>
                  )}
                </button>
              );
            }

            const isExpanded = openGroups[section.key as string] ?? true;
            const GroupIcon = section.icon;
            const hasActiveChild = section.items?.some((it) => it.id === currentTab);

            return (
              <div key={idx} className="space-y-1.5 pt-2">
                <button
                  type="button"
                  onClick={() => toggleGroup(section.key as string)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-jakarta font-bold uppercase tracking-wider transition cursor-pointer ${
                    hasActiveChild
                      ? 'text-[#C2410C]'
                      : 'text-[#57534E] hover:text-[#111827]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <GroupIcon className="w-4 h-4" />
                    <span>{section.title}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 opacity-80" />
                  ) : (
                    <ChevronRight className="w-4 h-4 opacity-80" />
                  )}
                </button>

                {isExpanded && section.items && (
                  <div className="space-y-1 pl-2.5 ml-2 border-l-2 border-[#F7D9B9]">
                    {section.items.map((subItem, subIdx) => {
                      const SubIcon = subItem.icon;
                      const itemSegment = (subItem as { userSegment?: UserSegmentFilter }).userSegment;
                      const isSubActive =
                        subItem.id === 'USERS' && itemSegment
                          ? currentTab === 'USERS' && activeUserSegment === itemSegment
                          : currentTab === subItem.id;
                      return (
                        <button
                          key={`${subItem.id}-${itemSegment || subIdx}`}
                          id={`nav-item-${subItem.id.toLowerCase()}${itemSegment ? `-${itemSegment.toLowerCase()}` : ''}`}
                          type="button"
                          onClick={() => {
                            if (subItem.id === 'USERS' && itemSegment && onSelectUsersSegment) {
                              onSelectUsersSegment(itemSegment);
                            } else {
                              setCurrentTab(subItem.id as AdminTab);
                            }
                            if (window.innerWidth < 1024) setIsOpen(false);
                          }}
                          className={`w-full min-h-[42px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                            isSubActive
                              ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold shadow-[0_4px_12px_rgba(234,88,12,0.24)]'
                              : 'text-[#374151] hover:bg-[#FFF3E6] hover:text-[#C2410C] font-semibold'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <SubIcon
                              className={`w-4 h-4 shrink-0 ${
                                isSubActive ? 'text-[#FEF08A]' : 'text-[#EA580C]'
                              }`}
                            />
                            <span className="truncate">{subItem.label}</span>
                          </div>

                          {subItem.badge !== null && subItem.badge !== undefined && (
                            <span
                              className={`text-xs px-2 py-0.5 rounded-md font-bold font-mono tabular-nums shrink-0 ${
                                isSubActive
                                  ? 'bg-white/20 text-white'
                                  : subItem.badgeColor || 'bg-[#FFF3E6] text-[#C2410C]'
                              }`}
                            >
                              {subItem.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Pinned Admin Quick Bar */}
        <div className="p-3.5 border-t border-[#EFE2D1] bg-[#FFF9F2] flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className="text-xs font-jakarta font-bold text-[#111827] truncate block">
              {siteName}
            </span>
            <span className="text-[11px] font-semibold text-[#C2410C] truncate block">
              {currentAdminUser?.role || 'Admin Console'}
            </span>
          </div>

          <button
            type="button"
            onClick={adminLogout}
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] hover:from-[#DC2626] hover:to-[#991B1B] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
