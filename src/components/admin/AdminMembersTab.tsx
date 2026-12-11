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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminMember } from '../../types';

export const AdminMembersTab: React.FC = () => {
  const { adminMembers, adminAddMember, adminRemoveMember, adminToggleMemberStatus, showToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New admin account form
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !email.trim() || password.length < 6) {
      showToast('Enter full name, username, email, and a password of at least 6 characters.', 'error');
      return;
    }

    adminAddMember({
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

    setName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setPhone('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center shadow-sm shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">Admin Accounts &amp; Delegation</h2>
            <p className="text-xs text-[#475569]">
              Create admin login accounts, manage operator roles, and control access status.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#0284C7] absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search admin accounts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 min-h-[42px] pl-9 pr-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Admin Account</span>
          </button>
        </div>
      </div>

      {/* Members Table Card */}
      <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#475569]">
            <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-mono text-[10px] border-b border-[#BAE6FD]">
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
            <tbody className="divide-y divide-[#E0F2FE]">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-[#F0F9FF] transition">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {member.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-[#0F172A] text-xs flex items-center gap-1.5">
                          <span>{member.name}</span>
                          {member.role === 'Super Admin' && (
                            <span className="text-[10px] font-bold text-[#D97706] font-mono">
                              · ROOT
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#64748B] font-mono">{member.id}</span>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <span className="font-mono font-bold text-[#0284C7]">
                      @{member.username || member.email.split('@')[0]}
                    </span>
                  </td>

                  <td className="px-4 py-3.5">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {member.role}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#0F172A]">
                      <Mail className="w-3 h-3 text-[#0284C7]" />
                      <span>{member.email}</span>
                    </div>
                    {member.phone && (
                      <div className="flex items-center gap-1.5 text-[10px] text-[#64748B] font-mono">
                        <Phone className="w-3 h-3 text-[#64748B]" />
                        <span>{member.phone}</span>
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wide ${
                        member.status === 'active' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1 text-[11px] text-[#475569]">
                      <Clock className="w-3 h-3 text-[#0284C7]" />
                      <span>{member.lastActive || 'Today'}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => adminToggleMemberStatus(member.id)}
                      className="p-2 rounded-xl bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0284C7] transition cursor-pointer"
                      title="Toggle Active / Suspended"
                    >
                      {member.status === 'active' ? (
                        <ToggleRight className="w-4 h-4 text-[#15803D]" />
                      ) : (
                        <ToggleLeft className="w-4 h-4 text-[#B91C1C]" />
                      )}
                    </button>

                    {member.role !== 'Super Admin' && (
                      <button
                        type="button"
                        onClick={() => adminRemoveMember(member.id)}
                        className="p-2 rounded-xl bg-white border border-rose-200 text-[#B91C1C] hover:bg-rose-50 transition cursor-pointer"
                        title="Delete Admin Member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-white to-[#EAF6FF] border border-white p-6 text-[#0F172A] shadow-[0_20px_50px_rgba(2,132,199,0.25)] relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-white border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
              Create Admin Account
            </h3>
            <p className="text-xs text-[#475569] mb-4">
              Grant staff login credentials for /admin-login.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Asim Qureshi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#0F172A] font-bold block mb-1">
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-[#0284C7]" />
                      Login Username *
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. manager01"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#0F172A] font-bold block mb-1">
                    <span className="inline-flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#15803D]" />
                      Login Password *
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  placeholder="name@systemshubpay.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Official Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminMember['role'])}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                >
                  <option value="Finance Officer">Finance Officer (Deposits &amp; Withdrawals)</option>
                  <option value="Operations Lead">Operations Lead (Packages &amp; Categories)</option>
                  <option value="Compliance Auditor">Compliance Auditor (Security &amp; Risk)</option>
                  <option value="Support Lead">Support Lead (User Assistance)</option>
                  <option value="Super Admin">Super Admin (Full Root Access)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Phone Number (Optional)</label>
                <input
                  type="text"
                  placeholder="+92 3XX XXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#BAE6FD] text-xs font-bold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  Create Admin Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
