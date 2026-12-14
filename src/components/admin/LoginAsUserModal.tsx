import React, { useState } from 'react';
import {
  Search,
  X,
  UserCheck,
  Phone,
  ArrowRight,
  Shield,
  Users,
  Mail,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User } from '../../types';

interface LoginAsUserModalProps {
  onClose: () => void;
}

export const LoginAsUserModal: React.FC<LoginAsUserModalProps> = ({ onClose }) => {
  const { users = [], adminLoginAsUser, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'active' | 'with_balance'>('all');

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.mobile && u.mobile.includes(q)) ||
      u.id.toLowerCase().includes(q) ||
      (u.referralBy && u.referralBy.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (filterType === 'active') return u.status === 'active';
    if (filterType === 'with_balance') return (u.balance || 0) > 0;
    return true;
  });

  const handleSelectUser = (user: User) => {
    adminLoginAsUser(user.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#110B07]/50 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#EFE2D1] text-[#111827] shadow-[0_20px_50px_rgba(234,88,12,0.22)] overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#EA580C] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5 text-[#FEF08A]" />
            </div>
            <div>
              <h2 className="font-jakarta text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <span>Login As Investor</span>
                <span className="text-xs text-[#FED7AA] font-mono">
                  · {users.length} Users
                </span>
              </h2>
              <p className="text-[13px] text-white/85">
                Impersonate any investor account to inspect their dashboard, plans, or balance.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 border border-white/25 text-white hover:bg-white/25 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="p-4 border-b border-[#EFE2D1] bg-[#FFF9F2] space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#EA580C] absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by username, email, phone number, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white border border-[#E3CCA9] text-[13.5px] sm:text-sm text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold transition cursor-pointer ${
                filterType === 'all'
                  ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_12px_rgba(234,88,12,0.24)]'
                  : 'bg-white text-[#374151] hover:text-[#C2410C] border border-[#E3CCA9]'
              }`}
            >
              All Investors ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('active')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold transition cursor-pointer ${
                filterType === 'active'
                  ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-xs'
                  : 'bg-white text-[#374151] hover:text-[#111827] border border-[#E3CCA9]'
              }`}
            >
              Active ({users.filter((u) => u.status === 'active').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('with_balance')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold transition cursor-pointer ${
                filterType === 'with_balance'
                  ? 'bg-gradient-to-b from-[#FB923C] to-[#EA580C] text-white shadow-xs'
                  : 'bg-white text-[#374151] hover:text-[#111827] border border-[#E3CCA9]'
              }`}
            >
              With Balance ({users.filter((u) => (u.balance || 0) > 0).length})
            </button>
          </div>
        </div>

        {/* User List */}
        <div className="overflow-y-auto p-4 space-y-2.5 flex-1">
          {filteredUsers.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-[#57534E] space-y-2">
              <Users className="w-8 h-8 mx-auto text-[#EA580C] opacity-60" />
              <p>No investor accounts found matching &ldquo;{searchQuery}&rdquo;</p>
            </div>
          ) : (
            filteredUsers.map((u) => {
              const isCurrentSession = currentUser?.id === u.id;

              return (
                <div
                  key={u.id}
                  className={`p-3.5 rounded-2xl transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isCurrentSession
                      ? 'bg-[#FFF3E6] border border-[#EA580C]'
                      : 'bg-[#FFF9F2] hover:bg-white border border-[#EFE2D1]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[#111827]">{u.username}</span>
                      <span className="text-xs text-[#57534E] font-mono">({u.id})</span>
                      <span
                        className={`text-xs font-bold uppercase ${
                          u.status === 'active' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        · {u.status}
                      </span>
                      {isCurrentSession && (
                        <span className="text-xs font-bold text-[#C2410C]">
                          · Active Session
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-[13px] text-[#374151] flex-wrap">
                      {u.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-[#EA580C]" />
                          <span>{u.email}</span>
                        </span>
                      )}
                      {u.mobile && (
                        <span className="flex items-center gap-1 font-mono">
                          <Phone className="w-3.5 h-3.5 text-[#15803D]" />
                          <span>{u.mobile}</span>
                        </span>
                      )}
                      {u.referralBy && (
                        <span className="text-xs font-semibold text-[#C2410C]">
                          Ref: {u.referralBy}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EFE2D1]">
                    <div className="text-left sm:text-right">
                      <span className="text-xs text-[#57534E] font-medium block">Wallet Balance</span>
                      <span className="font-mono tabular-nums font-bold text-[#15803D] text-[13.5px]">
                        Rs {(u.balance || 0).toLocaleString()}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectUser(u)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-bold flex items-center gap-1.5 transition active:scale-95 shadow-xs cursor-pointer text-white ${
                        isCurrentSession
                          ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412]'
                          : 'bg-gradient-to-b from-[#F97316] to-[#C2410C] hover:brightness-105'
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>{isCurrentSession ? 'Switch to View' : 'Login as User'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#FFF9F2] border-t border-[#EFE2D1] flex items-center justify-between text-[13px] text-[#374151]">
          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#EA580C]" />
            <span>Admin session stays active while inspecting investor accounts.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white border border-[#E3CCA9] text-[#111827] text-[13px] font-bold hover:bg-[#FFF3E6] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
