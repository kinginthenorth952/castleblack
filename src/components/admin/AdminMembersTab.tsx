import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Mail,
  Phone,
  X,
  Search,
  Clock,
  KeyRound,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminMember } from '../../types';

export const AdminMembersTab: React.FC = () => {
  const { adminMembers, adminAddMember, adminRemoveMember, adminToggleMemberStatus, showToast } =
    useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminMember | null>(null);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminMember['role']>('Operations Lead');
  const [phone, setPhone] = useState('');

  const filteredMembers = adminMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.username && m.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !email.trim() || password.length < 8) {
      showToast(
        'Enter full name, username, email, and a password of at least 8 characters.',
        'error'
      );
      return;
    }

    setSubmitting(true);
    try {
      const ok = await adminAddMember({
        name: name.trim(),
        username: username.trim().toLowerCase().replace(/\s+/g, ''),
        email: email.trim(),
        password: password.trim(),
        role,
        phone: phone.trim() || '+92 300 0000000',
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0],
        lastActive: 'Just now',
      });

      if (ok) {
        setName('');
        setUsername('');
        setEmail('');
        setPassword('');
        setPhone('');
        setShowAddModal(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827]">
              Admin Accounts &amp; Delegation
            </h2>
            <p className="text-[13px] text-[#57534E] mt-0.5">
              Create admin login accounts, manage operator roles, and control access status.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#EA580C] absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search admin accounts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-60 min-h-[42px] pl-10 pr-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Admin Account</span>
          </button>
        </div>
      </div>

      {/* Members Table Card */}
      <div className="bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px] text-[#374151]">
            <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase font-jakarta font-bold text-xs tracking-wide border-b border-[#F7D9B9]">
              <tr>
                <th className="px-4 py-3.5">Admin Account</th>
                <th className="px-4 py-3.5">Login Username</th>
                <th className="px-4 py-3.5">Role &amp; Access</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Last Active</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE2D1]">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#57534E]">
                    No matching administrator accounts found.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-[#FFF9F2] transition">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#EA580C] to-[#9A3412] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                          {member.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-[#111827] text-sm flex items-center gap-1.5">
                            <span>{member.name}</span>
                            {member.role === 'Super Admin' && (
                              <span className="text-xs font-bold text-[#C2410C] font-mono">
                                · ROOT
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-[#57534E] font-mono">{member.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-mono font-bold text-[#C2410C]">
                        @{member.username || member.email.split('@')[0]}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="text-[13px] font-semibold text-[#111827]">
                        {member.role}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs text-[#111827]">
                        <Mail className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span>{member.email}</span>
                      </div>
                      {member.phone && (
                        <div className="flex items-center gap-1.5 text-xs text-[#57534E] font-mono">
                          <Phone className="w-3.5 h-3.5 text-[#57534E]" />
                          <span>{member.phone}</span>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`text-xs font-bold uppercase tracking-wide ${
                          member.status === 'active' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-xs text-[#374151]">
                        <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span>{member.lastActive || 'Today'}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                      {member.role !== 'Super Admin' && (
                        <button
                          type="button"
                          onClick={() => void adminToggleMemberStatus(member.id)}
                          className="p-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#C2410C] transition cursor-pointer"
                          title="Toggle Active / Suspended"
                        >
                          {member.status === 'active' ? (
                            <ToggleRight className="w-4 h-4 text-[#15803D]" />
                          ) : (
                            <ToggleLeft className="w-4 h-4 text-[#B91C1C]" />
                          )}
                        </button>
                      )}

                      {member.role !== 'Super Admin' && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(member)}
                          className="p-2 rounded-xl bg-white border border-rose-200 text-[#B91C1C] hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Admin Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-rose-200 p-6 text-[#111827] shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-jakarta text-base font-bold text-[#111827]">
                  Remove Admin Account
                </h3>
                <p className="text-xs text-[#57534E] font-mono">@{deleteTarget.username}</p>
              </div>
            </div>
            <p className="text-[13px] text-[#374151]">
              Are you sure you want to revoke access and remove <strong>{deleteTarget.name}</strong>?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void adminRemoveMember(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white text-[13px] font-bold shadow-sm cursor-pointer"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] shadow-[0_20px_50px_rgba(234,88,12,0.18)] relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#C2410C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
              Create Admin Account
            </h3>
            <p className="text-[13px] text-[#57534E] mb-4">
              Grant staff login credentials for administrative portal access.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Asim Qureshi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#111827] font-bold block mb-1">
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-[#EA580C]" />
                      Login Username *
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. manager01"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#111827] font-bold block mb-1">
                    <span className="inline-flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#15803D]" />
                      Login Password *
                    </span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Min 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  placeholder="name@systeminvest.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Official Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminMember['role'])}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="Finance Officer">Finance Officer (Deposits &amp; Withdrawals)</option>
                  <option value="Operations Lead">Operations Lead (Packages &amp; Categories)</option>
                  <option value="Compliance Auditor">Compliance Auditor (Security &amp; Risk)</option>
                  <option value="Support Lead">Support Lead (User Assistance)</option>
                  <option value="Super Admin">Super Admin (Full Root Access)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="+92 3XX XXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  disabled={submitting}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] hover:text-[#111827] cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Admin Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
