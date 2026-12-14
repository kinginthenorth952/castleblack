import React, { useState } from 'react';
import { Award, Plus, Trash2, X, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface WeeklySalaryTier {
  id: string;
  tierName: string;
  requiredActiveMembers: number;
  requiredTeamDeposit: number;
  weeklySalaryAmount: number;
  badge: string;
  status: 'active' | 'inactive';
}

export interface SalaryClaim {
  id: string;
  leaderUsername: string;
  tierName: string;
  activeMembers: number;
  teamDeposit: number;
  salaryAmount: number;
  walletAddress?: string;
  claimDate: string;
  status: 'pending' | 'approved' | 'rejected';
}

const INITIAL_SALARY_TIERS: WeeklySalaryTier[] = [
  {
    id: 's-tier-1',
    tierName: 'Junior Team Leader',
    requiredActiveMembers: 15,
    requiredTeamDeposit: 50000,
    weeklySalaryAmount: 3500,
    badge: 'BRONZE LEADER',
    status: 'active',
  },
  {
    id: 's-tier-2',
    tierName: 'Senior Team Leader',
    requiredActiveMembers: 35,
    requiredTeamDeposit: 150000,
    weeklySalaryAmount: 8500,
    badge: 'SILVER LEADER',
    status: 'active',
  },
  {
    id: 's-tier-3',
    tierName: 'Regional Supervisor',
    requiredActiveMembers: 80,
    requiredTeamDeposit: 400000,
    weeklySalaryAmount: 22000,
    badge: 'GOLD LEADER',
    status: 'active',
  },
  {
    id: 's-tier-4',
    tierName: 'National Director',
    requiredActiveMembers: 200,
    requiredTeamDeposit: 1200000,
    weeklySalaryAmount: 60000,
    badge: 'PLATINUM LEADER',
    status: 'active',
  },
  {
    id: 's-tier-5',
    tierName: 'Crown Ambassador',
    requiredActiveMembers: 500,
    requiredTeamDeposit: 3500000,
    weeklySalaryAmount: 180000,
    badge: 'CROWN VIP',
    status: 'active',
  },
];

const INITIAL_SALARY_CLAIMS: SalaryClaim[] = [];

export const WeeklySalaryTab: React.FC<{ initialSubTab?: 'tiers' | 'claims' }> = ({
  initialSubTab = 'tiers',
}) => {
  const { showToast } = useApp();
  const [subTab, setSubTab] = useState<'tiers' | 'claims'>(initialSubTab);
  const [tiers, setTiers] = useState<WeeklySalaryTier[]>(INITIAL_SALARY_TIERS);
  const [claims, setClaims] = useState<SalaryClaim[]>(INITIAL_SALARY_CLAIMS);

  const [showAddTierModal, setShowAddTierModal] = useState(false);
  const [newTierName, setNewTierName] = useState('');
  const [newReqMembers, setNewReqMembers] = useState(20);
  const [newReqDeposit, setNewReqDeposit] = useState(75000);
  const [newSalary, setNewSalary] = useState(5000);
  const [newBadge, setNewBadge] = useState('PROMOTER');

  const [searchClaim, setSearchClaim] = useState('');

  const handleAddTier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTierName.trim() || newReqMembers < 1 || newReqDeposit < 0 || newSalary <= 0) {
      showToast('Please enter valid positive tier thresholds and salary amount.', 'error');
      return;
    }

    const newTier: WeeklySalaryTier = {
      id: `s-tier-${Date.now()}`,
      tierName: newTierName.trim(),
      requiredActiveMembers: Number(newReqMembers),
      requiredTeamDeposit: Number(newReqDeposit),
      weeklySalaryAmount: Number(newSalary),
      badge: newBadge.trim().toUpperCase() || 'CUSTOM LEADER',
      status: 'active',
    };

    setTiers([...tiers, newTier]);
    setNewTierName('');
    setShowAddTierModal(false);
    showToast('Weekly salary tier added successfully!', 'success');
  };

  const handleDeleteTier = (id: string) => {
    setTiers(tiers.filter((t) => t.id !== id));
    showToast('Salary tier removed.', 'info');
  };

  const handleApproveClaim = (claimId: string) => {
    setClaims(claims.map((c) => (c.id === claimId ? { ...c, status: 'approved' } : c)));
    showToast('Salary claim approved and credited to leader balance!', 'success');
  };

  const handleRejectClaim = (claimId: string) => {
    setClaims(claims.map((c) => (c.id === claimId ? { ...c, status: 'rejected' } : c)));
    showToast('Salary claim rejected.', 'error');
  };

  const filteredClaims = claims.filter(
    (c) =>
      c.leaderUsername.toLowerCase().includes(searchClaim.toLowerCase()) ||
      c.tierName.toLowerCase().includes(searchClaim.toLowerCase())
  );

  const pendingClaimsCount = claims.filter((c) => c.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827]">
              Weekly Team Leader Salary Program
            </h2>
            <p className="text-[13px] text-[#374151]">
              Automatic weekly payouts to community leaders and team builders meeting qualification criteria.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab('tiers')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-bold transition cursor-pointer ${
              subTab === 'tiers'
                ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                : 'bg-[#FFF9F2] border border-[#EFE2D1] text-[#C2410C] hover:bg-[#FFF3E6]'
            }`}
          >
            Salary Tiers ({tiers.length})
          </button>
          <button
            onClick={() => setSubTab('claims')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-bold transition relative cursor-pointer ${
              subTab === 'claims'
                ? 'bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white shadow-[0_4px_14px_rgba(234,88,12,0.28)]'
                : 'bg-[#FFF9F2] border border-[#EFE2D1] text-[#C2410C] hover:bg-[#FFF3E6]'
            }`}
          >
            Salary Claims ({claims.length})
            {pendingClaimsCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-mono">
                {pendingClaimsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* SUBTAB 1: SALARY TIERS */}
      {subTab === 'tiers' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C2410C]">
              Configured Leader Salary Ranks
            </span>
            <button
              onClick={() => setShowAddTierModal(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white text-[13px] font-bold flex items-center gap-1.5 shadow-[0_6px_16px_rgba(22,163,74,0.24)] transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Salary Tier</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tiers.map((tier) => (
              <div
                key={tier.id}
                className="p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] flex flex-col justify-between transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-[#C2410C] uppercase tracking-wide">
                      {tier.badge}
                    </span>
                    <button
                      onClick={() => handleDeleteTier(tier.id)}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
                      title="Delete Tier"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-jakarta text-base sm:text-lg font-bold text-[#111827] mb-1">
                    {tier.tierName}
                  </h3>
                  <div className="py-2.5 border-y border-[#EFE2D1] my-2">
                    <span className="text-xs text-[#57534E] font-semibold block">
                      Weekly Fixed Salary
                    </span>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#15803D]">
                      Rs {tier.weeklySalaryAmount.toLocaleString()}{' '}
                      <span className="text-xs text-[#57534E] font-normal">/ week</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[13px] text-[#374151]">
                    <div className="flex justify-between">
                      <span>Active Referrals:</span>
                      <span className="font-mono font-bold tabular-nums text-[#111827]">
                        {tier.requiredActiveMembers} Members
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Team Deposit:</span>
                      <span className="font-mono font-bold tabular-nums text-[#C2410C]">
                        Rs {tier.requiredTeamDeposit.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-[#EFE2D1] flex items-center justify-between text-xs">
                  <span className="text-[#57534E]">Auto-Disbursed Every Monday</span>
                  <span className="text-[#15803D] font-bold">Active Rank</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: SALARY CLAIMS */}
      {subTab === 'claims' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_18px_rgba(234,88,12,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[#EA580C]" />
              <input
                type="text"
                placeholder="Search leader username or rank..."
                value={searchClaim}
                onChange={(e) => setSearchClaim(e.target.value)}
                className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] placeholder:text-[#78716C] focus:outline-none focus:border-[#EA580C]"
              />
            </div>
            <div className="text-[13px] text-[#374151] font-mono">
              Pending Claims:{' '}
              <span className="text-[#C2410C] font-bold">{pendingClaimsCount}</span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
            <table className="w-full text-left text-[13.5px] text-[#374151]">
              <thead className="bg-[#FFF3E6] text-[#C2410C] uppercase tracking-wider font-jakarta font-bold text-xs border-b border-[#F7D9B9]">
                <tr>
                  <th className="px-4 py-3.5">Leader Username</th>
                  <th className="px-4 py-3.5">Rank / Tier</th>
                  <th className="px-4 py-3.5">Active Team</th>
                  <th className="px-4 py-3.5">Weekly Turnover</th>
                  <th className="px-4 py-3.5">Salary Claim</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE2D1]">
                {filteredClaims.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-[13px] text-[#57534E]">
                      No salary claims submitted yet.
                    </td>
                  </tr>
                ) : (
                  filteredClaims.map((claim) => (
                    <tr key={claim.id} className="hover:bg-[#FFF9F2] transition">
                      <td className="px-4 py-3.5 font-bold text-[#111827]">
                        @{claim.leaderUsername}
                        <span className="block text-xs text-[#57534E] font-mono font-normal">
                          {claim.claimDate}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-[#C2410C] font-bold text-xs">
                          {claim.tierName}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[#111827]">
                        {claim.activeMembers} active
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[#C2410C] font-bold tabular-nums">
                        Rs {claim.teamDeposit.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#15803D]">
                        Rs {claim.salaryAmount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5">
                        {claim.status === 'approved' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0] text-xs font-bold">
                            Approved
                          </span>
                        )}
                        {claim.status === 'pending' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3E6] text-[#C2410C] border border-[#F7D9B9] text-xs font-bold">
                            Pending Review
                          </span>
                        )}
                        {claim.status === 'rejected' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold">
                            Rejected
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {claim.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleApproveClaim(claim.id)}
                              className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-xs transition cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectClaim(claim.id)}
                              className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white font-bold text-xs transition cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#57534E]">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add New Tier Modal */}
      {showAddTierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 shadow-[0_20px_50px_rgba(234,88,12,0.18)] text-[#111827] space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE2D1] pb-3">
              <h3 className="font-jakarta font-bold text-base text-[#111827]">
                Add New Weekly Salary Tier
              </h3>
              <button
                onClick={() => setShowAddTierModal(false)}
                className="p-1.5 rounded-xl bg-[#FFF9F2] text-[#374151] hover:text-[#C2410C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddTier} className="space-y-3">
              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">Tier Name</label>
                <input
                  type="text"
                  placeholder="e.g. Diamond Regional Director"
                  value={newTierName}
                  onChange={(e) => setNewTierName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
                    Required Active Team
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newReqMembers}
                    onChange={(e) => setNewReqMembers(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
                    Weekly Salary (PKR)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newSalary}
                    onChange={(e) => setNewSalary(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono font-bold text-[#15803D] focus:outline-none focus:border-[#EA580C]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Required Team Deposit (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newReqDeposit}
                  onChange={(e) => setNewReqDeposit(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
                  Badge Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. VIP LEADER"
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTierModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white font-bold text-[13px] shadow-md transition cursor-pointer"
                >
                  Create Salary Tier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
