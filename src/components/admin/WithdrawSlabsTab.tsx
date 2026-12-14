import React, { useState } from 'react';
import { Layers, Edit3, ArrowUpRight, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WithdrawSlab } from '../../types';

export const WithdrawSlabsTab: React.FC = () => {
  const { withdrawSlabs, adminUpdateWithdrawSlab } = useApp();
  const [editingSlab, setEditingSlab] = useState<WithdrawSlab | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlab) return;

    adminUpdateWithdrawSlab(editingSlab);
    setEditingSlab(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E0D4] shadow-[0_6px_20px_rgba(10,77,78,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#D97706] text-white flex items-center justify-center shadow-sm shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#0F172A]">
              Withdrawal Slabs &amp; Gateway Fees
            </h2>
            <p className="text-[13px] text-[#475569] mt-0.5">
              Configured payout thresholds, operational handling deductions, and batch speed windows.
            </p>
          </div>
        </div>
      </div>

      {/* Slabs Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {withdrawSlabs.map((slab) => (
          <div
            key={slab.id}
            className="p-5 rounded-2xl bg-white border border-[#E6E0D4] shadow-[0_6px_20px_rgba(10,77,78,0.06)] flex flex-col justify-between transition"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] flex items-center justify-center text-white shadow-xs">
                  <ArrowUpRight className="w-5 h-5 text-[#FCD34D]" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EAF4F3] text-[#0A4D4E] border border-[#C8E1DF]">
                  {slab.processingSpeed}
                </span>
              </div>

              <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
                {slab.tierTitle}
              </h3>
              <p className="text-[13px] text-[#475569] mb-4">
                Range:{' '}
                <span className="text-[#0F172A] font-mono font-bold tabular-nums">
                  Rs {slab.minAmount.toLocaleString()}
                </span>{' '}
                to{' '}
                <span className="text-[#0F172A] font-mono font-bold tabular-nums">
                  Rs {slab.maxAmount.toLocaleString()}
                </span>
              </p>

              <div className="space-y-2.5 bg-[#FBF9F4] p-3.5 rounded-xl border border-[#E6E0D4] text-[13px] mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-[#475569]">Platform Fee:</span>
                  <span className="font-mono font-bold tabular-nums text-[#B45309]">
                    {slab.feePercentage}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#475569]">Daily Limit:</span>
                  <span className="font-mono font-bold tabular-nums text-[#0F172A]">
                    Rs {slab.dailyWithdrawLimit.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#475569]">Queue Priority:</span>
                  <span className="font-mono text-[#15803D] font-bold">{slab.processingSpeed}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFE8DC] flex items-center justify-between">
              <span className="text-xs text-[#475569] font-mono">ID: {slab.id}</span>
              <button
                type="button"
                onClick={() => setEditingSlab({ ...slab })}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] hover:from-[#0A4D4E] hover:to-[#042A2B] text-white text-[13px] font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Configure</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Slab Modal */}
      {editingSlab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E6E0D4] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(10,77,78,0.18)]">
            <button
              type="button"
              onClick={() => setEditingSlab(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4] text-[#334155] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#0F172A] mb-1">
              Configure {editingSlab.tierTitle}
            </h3>
            <p className="text-[13px] text-[#475569] mb-4">
              Update withdrawal boundaries and operational charge rates.
            </p>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#334155] font-bold block mb-1">Tier Name</label>
                <input
                  type="text"
                  required
                  value={editingSlab.tierTitle}
                  onChange={(e) => setEditingSlab({ ...editingSlab, tierTitle: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Min Amount (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingSlab.minAmount}
                    onChange={(e) =>
                      setEditingSlab({ ...editingSlab, minAmount: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] font-mono text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Max Amount (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingSlab.maxAmount}
                    onChange={(e) =>
                      setEditingSlab({ ...editingSlab, maxAmount: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] font-mono text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Fee Percentage (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step="0.1"
                    required
                    value={editingSlab.feePercentage}
                    onChange={(e) =>
                      setEditingSlab({ ...editingSlab, feePercentage: Number(e.target.value) })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] font-mono text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Daily Limit (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingSlab.dailyWithdrawLimit}
                    onChange={(e) =>
                      setEditingSlab({
                        ...editingSlab,
                        dailyWithdrawLimit: Number(e.target.value),
                      })
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] font-mono text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#334155] font-bold block mb-1">
                  Processing Window Speed
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Instant to 3 Hours"
                  value={editingSlab.processingSpeed}
                  onChange={(e) =>
                    setEditingSlab({ ...editingSlab, processingSpeed: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSlab(null)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] font-bold text-[#334155] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] hover:from-[#0A4D4E] hover:to-[#042A2B] text-white font-bold text-[13px] shadow-md cursor-pointer"
                >
                  Save Slab Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
