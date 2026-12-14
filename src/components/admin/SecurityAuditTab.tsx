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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-xl text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0 ${
              activeSection === 'weak_passwords'
                ? 'bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C]'
                : 'bg-gradient-to-br from-[#EF4444] to-[#B91C1C]'
            }`}
          >
            {activeSection === 'weak_passwords' ? (
              <KeyRound className="w-6 h-6 text-[#FEF08A]" />
            ) : (
              <ShieldAlert className="w-6 h-6" />
            )}
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827]">
              Platform Security &amp; Fraud Prevention
            </h2>
            <p className="text-[13px] text-[#57534E] mt-0.5">
              Audit vulnerable account credentials and enforce hardware fingerprint IP blocks.
            </p>
          </div>
        </div>

        {/* Sub-Tab Navigation */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1]">
          <button
            type="button"
            onClick={() => setActiveSection('weak_passwords')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'weak_passwords'
                ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_12px_rgba(234,88,12,0.24)]'
                : 'text-[#374151] hover:text-[#C2410C]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Weak Passwords ({weakPasswords.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('blocked_devices')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'blocked_devices'
                ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white shadow-sm'
                : 'text-[#374151] hover:text-[#111827]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Blocked Devices ({blockedDevices.length})</span>
          </button>
        </div>
      </div>

      {/* Session Security Safeguard Card */}
      <div className="bg-white border border-[#EFE2D1] p-5 rounded-2xl shadow-[0_6px_20px_rgba(234,88,12,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-jakarta text-sm sm:text-base font-bold text-[#111827]">
                Session Expiry &amp; Inactivity Timeout Guard
              </h3>
              <span className="text-[#15803D] text-xs font-mono font-bold">
                · 15m Limit / 2m Early Alert
              </span>
            </div>
            <p className="text-[13px] text-[#57534E] mt-0.5">
              Protects unattended investor and admin sessions from unauthorized asset manipulation.
            </p>
          </div>
        </div>

        <button
          id="btn-admin-test-session-warning"
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('trigger-session-warning-test'))}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(234,88,12,0.24)] transition active:scale-95 shrink-0 cursor-pointer"
        >
          <span>Test Session Modal</span>
        </button>
      </div>

      {activeSection === 'weak_passwords' ? (
        <div className="space-y-4">
          <div className="bg-[#FFF3E6] border border-[#F7D9B9] p-4 rounded-2xl flex items-start gap-3 text-[13px] text-[#9A3412]">
            <AlertTriangle className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              The automated credential heuristic scanner flags users who registered with common dictionary passwords, sequential numbers (123456), or repetitive characters. You can trigger forced resets before approving large withdrawals.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px] text-[#374151]">
                <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase font-jakarta font-bold text-xs tracking-wide border-b border-[#F7D9B9]">
                  <tr>
                    <th className="px-4 py-3.5">Investor Profile</th>
                    <th className="px-4 py-3.5">Risk Assessment</th>
                    <th className="px-4 py-3.5">Detected Issue</th>
                    <th className="px-4 py-3.5">Wallet Capital</th>
                    <th className="px-4 py-3.5">Account Status</th>
                    <th className="px-4 py-3.5 text-right">Mitigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE2D1]">
                  {weakPasswords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#57534E]">
                        No weak passwords flagged. All member accounts meet security thresholds.
                      </td>
                    </tr>
                  ) : (
                    weakPasswords.map((wp) => (
                      <tr key={wp.id} className="hover:bg-[#FFF9F2] transition">
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-[#111827] text-sm">{wp.username}</div>
                          <span className="text-xs text-[#57534E] font-mono block">
                            {wp.mobile}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                              wp.riskLevel === 'CRITICAL'
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                            }`}
                          >
                            {wp.riskLevel}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="font-mono text-xs text-rose-700 bg-rose-50 px-2.5 py-1 rounded border border-rose-200">
                            {wp.detectedPasswordPattern}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D] text-sm">
                          Rs {wp.balance.toLocaleString()}
                        </td>

                        <td className="px-4 py-3.5">
                          {wp.forceResetRequired ? (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                              Reset Mandated
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]">
                              Active Session
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => adminLoginAsUser(wp.id)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#FB923C] to-[#D97706] text-white text-xs font-bold transition inline-flex items-center gap-1 active:scale-95 shadow-sm cursor-pointer"
                            title="Login as this investor"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Login As</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => adminForceResetPassword(wp.id)}
                            disabled={wp.forceResetRequired}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                              wp.forceResetRequired
                                ? 'bg-[#F2EFE7] text-[#64748B] cursor-not-allowed'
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
              type="button"
              onClick={() => setShowBlockModal(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] hover:from-[#DC2626] hover:to-[#991B1B] text-white font-bold text-[13px] flex items-center gap-1.5 shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Blacklist New Device / IP</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px] text-[#374151]">
                <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase font-jakarta font-bold text-xs tracking-wide border-b border-[#F7D9B9]">
                  <tr>
                    <th className="px-4 py-3.5">IP Address / Fingerprint</th>
                    <th className="px-4 py-3.5">Reason for Blacklist</th>
                    <th className="px-4 py-3.5">Associated Account</th>
                    <th className="px-4 py-3.5">Device Client</th>
                    <th className="px-4 py-3.5">Timestamp</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE2D1]">
                  {blockedDevices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#57534E]">
                        No blocked devices or IP addresses on record.
                      </td>
                    </tr>
                  ) : (
                    blockedDevices.map((dev) => (
                      <tr key={dev.id} className="hover:bg-[#FFF9F2] transition">
                        <td className="px-4 py-3.5">
                          <div className="font-mono font-bold text-[#111827] text-[13px] flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-rose-600" />
                            <span>{dev.ipAddress}</span>
                          </div>
                          <span className="text-xs text-[#57534E] font-mono block truncate max-w-[180px]">
                            {dev.deviceFingerprint}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="text-rose-700 font-semibold">{dev.reason}</span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="font-mono text-[13px] font-bold text-[#C2410C]">
                            {dev.associatedUsername || 'Guest / Multiple'}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-xs text-[#57534E] max-w-xs truncate">
                          {dev.userAgent}
                        </td>

                        <td className="px-4 py-3.5 text-xs text-[#57534E] font-mono">
                          {dev.blockedAt}
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => adminUnblockDevice(dev.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white text-xs font-bold shadow-sm transition cursor-pointer"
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
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
                <button
                  type="button"
                  onClick={() => setShowBlockModal(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#C2410C] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
                  Blacklist Device or IP
                </h3>
                <p className="text-[13px] text-[#57534E] mb-4">
                  Block incoming connections and account creation.
                </p>

                <form onSubmit={handleBlockSubmit} className="space-y-3.5">
                  <div>
                    <label className="text-xs text-[#374151] font-bold block mb-1">
                      IP Address
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 182.185.22.91"
                      value={ipAddress}
                      onChange={(e) => setIpAddress(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-[#374151] font-bold block mb-1">
                      Blacklist Reason
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sybil referral farming / Fake receipts"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-[#374151] font-bold block mb-1">
                      Associated Username (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. multi_bot_user"
                      value={associatedUsername}
                      onChange={(e) => setAssociatedUsername(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBlockModal(false)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-[13px] shadow-md cursor-pointer"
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
