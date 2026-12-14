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
  Database,
  CheckCircle2,
  RefreshCw,
  ShieldPlus,
  Copy,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminMember } from '../../types';

interface BatchAccountDraft {
  name: string;
  username: string;
  email: string;
  role: AdminMember['role'];
  password: string;
  phone: string;
}

function generateUniqueAdminPassword(length = 14): string {
  const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => charset[b % charset.length]).join('');
}

export const AdminMembersTab: React.FC = () => {
  const {
    adminMembers,
    adminDbSyncStatus,
    currentAdminUser,
    connectAdminDatabaseWithGoogle,
    adminAddMember,
    adminAddMemberBatch,
    adminRemoveMember,
    adminToggleMemberStatus,
    adminUpdateMemberPassword,
    showToast,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [showBatchPasswords, setShowBatchPasswords] = useState(true);
  const [batchDrafts, setBatchDrafts] = useState<BatchAccountDraft[]>([
    {
      name: 'Super Admin',
      username: 'admin_super',
      email: 'kinginthenorth952@gmail.com',
      role: 'Super Admin',
      password: '',
      phone: '',
    },
    {
      name: 'Finance Lead',
      username: 'admin_finance',
      email: 'finance@systeminvest.com',
      role: 'Finance Lead',
      password: '',
      phone: '',
    },
    {
      name: 'Operations Lead',
      username: 'admin_ops',
      email: 'operations@systeminvest.com',
      role: 'Operations Lead',
      password: '',
      phone: '',
    },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [linkingDb, setLinkingDb] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminMember | null>(null);
  const [passwordTarget, setPasswordTarget] = useState<AdminMember | null>(null);
  const [newMemberPassword, setNewMemberPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminMember['role']>('Operations Lead');
  const [phone, setPhone] = useState('');

  const isSuperAdmin = currentAdminUser?.role === 'Super Admin';

  const filteredMembers = adminMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.username && m.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !email.trim()) {
      showToast('Enter full name, username, and work or Google email.', 'error');
      return;
    }
    if (password.trim() && password.trim().length < 8) {
      showToast('Password must be at least 8 characters long (or leave blank for Google-only sign-in).', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await adminAddMember({
        name: name.trim(),
        username: username.trim().toLowerCase().replace(/^@/, '').replace(/\s+/g, ''),
        email: email.trim().toLowerCase(),
        ...(password.trim() ? { password: password.trim() } : {}),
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

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTarget) return;
    if (newMemberPassword.trim().length < 8) {
      showToast('Password must be at least 8 characters long.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const ok = await adminUpdateMemberPassword(passwordTarget.id, newMemberPassword.trim());
      if (ok) {
        setNewMemberPassword('');
        setPasswordTarget(null);
      }
    } finally {
      setSavingPassword(false);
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
              Admin Accounts &amp; Database Sync
            </h2>
            <p className="text-[13px] text-[#57534E] mt-0.5">
              Create multiple administrator accounts, assign roles, and sync with Firestore database.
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

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => {
                setBatchDrafts([
                  {
                    name: 'Super Admin',
                    username: 'admin_super',
                    email: 'kinginthenorth952@gmail.com',
                    role: 'Super Admin',
                    password: generateUniqueAdminPassword(14),
                    phone: '',
                  },
                  {
                    name: 'Finance Lead',
                    username: 'admin_finance',
                    email: 'finance@systeminvest.com',
                    role: 'Finance Lead',
                    password: generateUniqueAdminPassword(14),
                    phone: '',
                  },
                  {
                    name: 'Operations Lead',
                    username: 'admin_ops',
                    email: 'operations@systeminvest.com',
                    role: 'Operations Lead',
                    password: generateUniqueAdminPassword(14),
                    phone: '',
                  },
                ]);
                setShowBatchPasswords(true);
                setShowBatchModal(true);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#C2410C] hover:brightness-105 text-white font-bold text-[13px] flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <ShieldPlus className="w-4 h-4" />
              <span>Provision 3 Admins</span>
            </button>
          )}

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] flex items-center gap-1.5 shadow-sm transition active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Admin Account</span>
            </button>
          )}
        </div>
      </div>

      {/* Database Synchronization Status Banner */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          adminDbSyncStatus === 'synced'
            ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
            : adminDbSyncStatus === 'rules_required'
              ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
              : 'bg-[#FFF3E6] border-[#F7D9B9] text-[#9A3412]'
        }`}
      >
        <div className="flex items-start gap-3">
          {adminDbSyncStatus === 'synced' ? (
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          ) : (
            <Database className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
          )}
          <div className="text-[13px]">
            <p className="font-jakarta font-bold">
              {adminDbSyncStatus === 'synced'
                ? 'Connected to Firestore Database'
                : adminDbSyncStatus === 'rules_required'
                  ? 'Firestore Rules Update Needed for Admin Collection'
                  : 'Connect Google Admin Session to Sync Database'}
            </p>
            <p className="text-xs opacity-90 mt-0.5">
              {adminDbSyncStatus === 'synced'
                ? 'All admin accounts and email permissions are synced with Cloud Firestore.'
                : adminDbSyncStatus === 'rules_required'
                  ? 'Publish the updated firestore.rules in Firebase Console to persist admin_accounts & admin_emails across devices.'
                  : 'Link your verified admin Google account once to load and persist multiple admin accounts in Firestore.'}
            </p>
          </div>
        </div>

        {adminDbSyncStatus !== 'synced' && (
          <button
            type="button"
            disabled={linkingDb}
            onClick={async () => {
              setLinkingDb(true);
              try {
                await connectAdminDatabaseWithGoogle();
              } finally {
                setLinkingDb(false);
              }
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${linkingDb ? 'animate-spin' : ''}`} />
            <span>{linkingDb ? 'Connecting...' : 'Sync Firestore Now'}</span>
          </button>
        )}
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
                    No administrator accounts synced yet. Click &ldquo;Create Admin Account&rdquo; to add staff.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const isRootEnv = member.id === 'adm-env-root';
                  const isOwnerRoot = member.id === 'adm-owner-root';
                  const canMutateStatus = isSuperAdmin && member.role !== 'Super Admin' && !isRootEnv && !isOwnerRoot;

                  return (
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
                        {isSuperAdmin && !isRootEnv && (
                          <button
                            type="button"
                            onClick={() => {
                              setPasswordTarget(member);
                              setNewMemberPassword('');
                            }}
                            className="p-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#C2410C] hover:bg-[#FFF3E6] transition cursor-pointer"
                            title="Set / Reset Login Password"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                        )}

                        {canMutateStatus && (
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

                        {canMutateStatus && (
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Password Update Modal */}
      {passwordTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-jakarta text-base font-bold text-[#111827]">
                  Set Admin Login Password
                </h3>
                <p className="text-xs text-[#57534E] font-mono">
                  @{passwordTarget.username || passwordTarget.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPasswordTarget(null)}
                className="p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordUpdate} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-[#111827] block mb-1">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Enter new login password"
                  value={newMemberPassword}
                  onChange={(e) => setNewMemberPassword(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPasswordTarget(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-[13px] font-bold shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {savingPassword ? 'Saving...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              Add a staff administrator saved to Firestore. They can sign in via their Google email and/or password.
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
                      Password (Optional)
                    </span>
                  </label>
                  <input
                    type="password"
                    minLength={8}
                    placeholder="Min 8 chars or Google only"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Google / Work Email *</label>
                <input
                  type="email"
                  required
                  placeholder="admin@gmail.com"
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
                  <option value="Finance Lead">Finance Lead (Treasury &amp; Approvals)</option>
                  <option value="Operations Lead">Operations Lead (Packages &amp; Categories)</option>
                  <option value="Audit Manager">Audit Manager (Financial Oversight)</option>
                  <option value="Compliance Auditor">Compliance Auditor (Security &amp; Risk)</option>
                  <option value="Support Lead">Support Lead (User Assistance)</option>
                  <option value="Customer Support">Customer Support (Investor Desk)</option>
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
      {/* Provision 3 Admin Accounts Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] shadow-[0_20px_50px_rgba(234,88,12,0.18)] relative max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowBatchModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#C2410C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
              Provision 3 Admin Accounts (Unique Passwords)
            </h3>
            <p className="text-[13px] text-[#57534E] mb-4">
              Create 3 separate administrator accounts with their own unique password each. Passwords are hashed on the server — copy them before saving.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <button
                type="button"
                onClick={() =>
                  setBatchDrafts((prev) =>
                    prev.map((d) => ({ ...d, password: generateUniqueAdminPassword(14) }))
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-[#FFF3E6] border border-[#F7D9B9] text-xs font-bold text-[#C2410C] cursor-pointer"
              >
                Regenerate All 3 Unique Passwords
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBatchPasswords((p) => !p)}
                  className="px-3 py-1.5 rounded-lg bg-[#FFF9F2] border border-[#E3CCA9] text-xs font-bold text-[#374151] flex items-center gap-1 cursor-pointer"
                >
                  {showBatchPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showBatchPasswords ? 'Hide' : 'Show'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const summary = batchDrafts
                      .map((d, i) => `Admin ${i + 1} (${d.role}): Username=${d.username} | Password=${d.password}`)
                      .join('\n');
                    try {
                      await navigator.clipboard.writeText(summary);
                      showToast('All 3 admin credentials copied to clipboard!', 'success');
                    } catch {
                      showToast('Clipboard copy blocked — please note the passwords manually.', 'info');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#15803D] flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Credentials</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const cleaned = batchDrafts.map((d) => ({
                  ...d,
                  name: d.name.trim(),
                  username: d.username.trim().toLowerCase().replace(/^@/, '').replace(/\s+/g, ''),
                  email: d.email.trim().toLowerCase(),
                  password: d.password.trim(),
                }));
                if (cleaned.some((d) => !d.name || !d.username || !d.email || d.password.length < 8)) {
                  showToast('Each account needs a name, username, email, and 8+ character password.', 'error');
                  return;
                }
                if (new Set(cleaned.map((d) => d.username)).size !== 3 || new Set(cleaned.map((d) => d.email)).size !== 3) {
                  showToast('Each of the 3 accounts must have a unique username and email.', 'error');
                  return;
                }
                if (new Set(cleaned.map((d) => d.password)).size !== 3) {
                  showToast('Each of the 3 accounts must have a different unique password.', 'error');
                  return;
                }
                setBatchSubmitting(true);
                try {
                  const ok = await adminAddMemberBatch(cleaned);
                  if (ok) {
                    setShowBatchModal(false);
                  }
                } finally {
                  setBatchSubmitting(false);
                }
              }}
              className="space-y-3"
            >
              {batchDrafts.map((draft, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-jakarta font-bold text-[#C2410C]">
                      Admin Account #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setBatchDrafts((prev) =>
                          prev.map((row, rIdx) =>
                            rIdx === idx ? { ...row, password: generateUniqueAdminPassword(14) } : row
                          )
                        )
                      }
                      className="text-xs font-bold text-[#15803D] hover:underline cursor-pointer"
                    >
                      Generate Unique Password
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={draft.name}
                      onChange={(e) =>
                        setBatchDrafts((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs text-[#111827]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Username"
                      value={draft.username}
                      onChange={(e) =>
                        setBatchDrafts((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, username: e.target.value } : r))
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs font-mono text-[#111827]"
                    />
                    <select
                      value={draft.role}
                      onChange={(e) =>
                        setBatchDrafts((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, role: e.target.value as AdminMember['role'] } : r
                          )
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs text-[#111827]"
                    >
                      <option value="Super Admin">Super Admin</option>
                      <option value="Finance Lead">Finance Lead</option>
                      <option value="Finance Officer">Finance Officer</option>
                      <option value="Operations Lead">Operations Lead</option>
                      <option value="Audit Manager">Audit Manager</option>
                      <option value="Compliance Auditor">Compliance Auditor</option>
                      <option value="Support Lead">Support Lead</option>
                      <option value="Customer Support">Customer Support</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="email"
                      required
                      placeholder="Work / Google Email"
                      value={draft.email}
                      onChange={(e) =>
                        setBatchDrafts((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, email: e.target.value } : r))
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs text-[#111827]"
                    />
                    <input
                      type={showBatchPasswords ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder="Unique Password (min 8 chars)"
                      value={draft.password}
                      onChange={(e) =>
                        setBatchDrafts((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, password: e.target.value } : r))
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E3CCA9] text-xs font-mono text-[#111827]"
                    />
                  </div>
                </div>
              ))}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  disabled={batchSubmitting}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={batchSubmitting}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white font-bold text-[13px] shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {batchSubmitting ? 'Creating 3 Accounts...' : 'Create All 3 Admin Accounts'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
