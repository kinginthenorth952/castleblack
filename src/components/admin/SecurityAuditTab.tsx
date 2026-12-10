import React, { useState } from 'react';
import {
  KeyRound,
  ShieldAlert,
  AlertTriangle,
  RotateCcw,
  Plus,
  X,
  CheckCircle2,
  Globe,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SecurityAuditTab: React.FC<{
  initialSection?: 'weak_passwords' | 'blocked_devices';
}> = ({ initialSection = 'weak_passwords' }) => {
  const {
    weakPasswords,
    blockedDevices,
    adminForceResetPassword,
    adminBlockDevice,
    adminUnblockDevice,
    adminLoginAsUser,
  } = useApp();

  const [activeSection, setActiveSection] = useState<'weak_passwords' | 'blocked_devices'>(
    initialSection
  );
  const [showBlockModal, setShowBlockModal] = useState(false);

  const [ipAddress, setIpAddress] = useState('');
  const [deviceFingerprint, setDeviceFingerprint] = useState('');
  const [userAgent, setUserAgent] = useState('');
  const [reason, setReason] = useState('');
  const [associatedUsername, setAssociatedUsername] = useState('');

  const handleBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipAddress || !reason) return;

    adminBlockDevice({
      ipAddress,
      deviceFingerprint: deviceFingerprint || `fp_${Date.now().toString(36)}`,
      userAgent: userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      reason,
      associatedUsername: associatedUsername || undefined,
    });

    setIpAddress('');
    setDeviceFingerprint('');
    setUserAgent('');
    setReason('');
    setAssociatedUsername('');
    setShowBlockModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-xl text-white flex items-center justify-center shadow-md shrink-0 ${
              activeSection === 'weak_passwords'
                ? 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9]'
                : 'bg-gradient-to-br from-[#EF4444] to-[#B91C1C]'
            }`}
          >
            {activeSection === 'weak_passwords' ? (
              <KeyRound className="w-6 h-6" />
            ) : (
              <ShieldAlert className="w-6 h-6" />
            )}
          </div>
          <div>
            <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">
              Platform Security &amp; Fraud Prevention
            </h2>
            <p className="text-xs text-[#475569]">
              Audit vulnerable account credentials and enforce hardware fingerprint IP blocks.
            </p>
          </div>
        </div>

        {/* Sub-Tab Navigation */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#BAE6FD]">
          <button
            onClick={() => setActiveSection('weak_passwords')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'weak_passwords'
                ? 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Weak Passwords ({weakPasswords.length})</span>
          </button>
          <button
            onClick={() => setActiveSection('blocked_devices')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'blocked_devices'
                ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Blocked Devices ({blockedDevices.length})</span>
          </button>
        </div>
      </div>

      {/* Session Security Safeguard Card */}
      <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white p-4 sm:p-5 rounded-2xl shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 text-[#15803D] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-jakarta text-sm font-bold text-[#0F172A]">
                Session Expiry &amp; Inactivity Timeout Guard
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] font-mono font-bold">
                15m Limit / 2m Early Alert
              </span>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              Protects unattended investor and admin sessions from unauthorized asset manipulation.
            </p>
          </div>
        </div>

        <button
          id="btn-admin-test-session-warning"
          onClick={() => window.dispatchEvent(new CustomEvent('trigger-session-warning-test'))}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] hover:from-[#0284C7] hover:to-[#0369A1] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition active:scale-95 shrink-0 cursor-pointer"
        >
          <span>Test Session Modal</span>
        </button>
      </div>

      {activeSection === 'weak_passwords' ? (
        <div className="space-y-4">
          <div className="bg-amber-50/95 border border-amber-200 p-4 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              The automated credential heuristic scanner flags users who registered with common dictionary passwords, sequential numbers (123456), or repetitive characters. You can trigger forced resets before approving large withdrawals.
            </p>
          </div>

          <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#475569]">
                <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-jakarta font-bold text-[10px] border-b border-[#BAE6FD]">
                  <tr>
                    <th className="px-4 py-3">Investor Profile</th>
                    <th className="px-4 py-3">Risk Assessment</th>
                    <th className="px-4 py-3">Detected Vulnerability</th>
                    <th className="px-4 py-3">Wallet Capital</th>
                    <th className="px-4 py-3">Account Status</th>
                    <th className="px-4 py-3 text-right">Mitigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0F2FE]">
                  {weakPasswords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#64748B]">
                        No weak passwords flagged. All member accounts meet security thresholds.
                      </td>
                    </tr>
                  ) : (
                    weakPasswords.map((wp) => (
                      <tr key={wp.id} className="hover:bg-[#F0F9FF] transition">
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-[#0F172A] text-xs">{wp.username}</div>
                          <span className="text-[10px] text-[#64748B] font-mono block">
                            {wp.mobile}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              wp.riskLevel === 'CRITICAL'
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {wp.riskLevel}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="font-mono text-xs text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                            {wp.weakReason}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-xs">
                          Rs {wp.balance.toLocaleString()}
                        </td>

                        <td className="px-4 py-3.5">
                          {wp.forceResetRequired ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              Reset Mandated
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                              Active Session
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => adminLoginAsUser(wp.id)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-sm"
                            title="Login as this investor"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Login As</span>
                          </button>
                          <button
                            onClick={() => adminForceResetPassword(wp.id)}
                            disabled={wp.forceResetRequired}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                              wp.forceResetRequired
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white shadow-sm'
                            }`}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{wp.forceResetRequired ? 'Reset Enforced' : 'Force Reset'}</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowBlockModal(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] hover:from-[#DC2626] hover:to-[#991B1B] text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Blacklist New Device / IP</span>
            </button>
          </div>

          <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#475569]">
                <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-jakarta font-bold text-[10px] border-b border-[#BAE6FD]">
                  <tr>
                    <th className="px-4 py-3">IP Address / Fingerprint</th>
                    <th className="px-4 py-3">Reason for Blacklist</th>
                    <th className="px-4 py-3">Associated Account</th>
                    <th className="px-4 py-3">Device Client</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0F2FE]">
                  {blockedDevices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#64748B]">
                        No blocked devices or IP addresses on record.
                      </td>
                    </tr>
                  ) : (
                    blockedDevices.map((dev) => (
                      <tr key={dev.id} className="hover:bg-[#F0F9FF] transition">
                        <td className="px-4 py-3.5">
                          <div className="font-mono font-bold text-[#0F172A] text-xs flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-rose-500" />
                            <span>{dev.ipAddress}</span>
                          </div>
                          <span className="text-[10px] text-[#64748B] font-mono block truncate max-w-[180px]">
                            {dev.deviceFingerprint}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="text-rose-700 font-semibold">{dev.reason}</span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="font-mono text-xs font-bold text-[#0284C7]">
                            {dev.associatedUsername || 'Guest / Multiple'}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-[11px] text-[#64748B] max-w-xs truncate">
                          {dev.userAgent}
                        </td>

                        <td className="px-4 py-3.5 text-[11px] text-[#64748B] font-mono">
                          {dev.blockedAt}
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <button
                            onClick={() => adminUnblockDevice(dev.id)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white text-xs font-bold shadow-sm transition cursor-pointer"
                          >
                            Unblock
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {showBlockModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
                <button
                  onClick={() => setShowBlockModal(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
                  Blacklist Device or IP
                </h3>
                <p className="text-xs text-[#475569] mb-4">
                  Block incoming connections and account creation.
                </p>

                <form onSubmit={handleBlockSubmit} className="space-y-3.5">
                  <div>
                    <label className="text-[11px] text-[#475569] font-bold block mb-1">
                      IP Address
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 182.185.22.91"
                      value={ipAddress}
                      onChange={(e) => setIpAddress(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-[#475569] font-bold block mb-1">
                      Blacklist Reason
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sybil referral farming / Fake receipts"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-[#475569] font-bold block mb-1">
                      Associated Username (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. multi_bot_user"
                      value={associatedUsername}
                      onChange={(e) => setAssociatedUsername(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBlockModal(false)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs shadow-md"
                    >
                      Blacklist Device
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
