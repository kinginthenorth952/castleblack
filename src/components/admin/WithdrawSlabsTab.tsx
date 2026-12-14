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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827]">
              Withdrawal Slabs &amp; Gateway Fees
            </h2>
            <p className="text-[13px] text-[#57534E] mt-0.5">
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
            className="p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] flex flex-col justify-between transition"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#EA580C] to-[#9A3412] flex items-center justify-center text-white shadow-[0_4px_12px_rgba(234,88,12,0.25)]">
                  <ArrowUpRight className="w-5 h-5 text-[#FEF08A]" />
                </div>
                <span className="text-xs font-bold text-[#C2410C]">
                  {slab.processingSpeed}
                </span>
              </div>

              <h3 className="font-jakarta text-base font-bold text-[#111827] mb-1">
                {slab.tierTitle}
              </h3>
              <p className="text-[13px] text-[#57534E] mb-4">
                Range:{' '}
                <span className="text-[#111827] font-mono font-bold tabular-nums">
                  Rs {slab.minAmount.toLocaleString()}
                </span>{' '}
                to{' '}
                <span className="text-[#111827] font-mono font-bold tabular-nums">
                  Rs {slab.maxAmount.toLocaleString()}
                </span>
              </p>

              <div className="space-y-2.5 bg-[#FFF9F2] p-3.5 rounded-xl border border-[#EFE2D1] text-[13px] mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-[#57534E]">Platform Fee:</span>
                  <span className="font-mono font-bold tabular-nums text-[#C2410C]">
                    {slab.feePercentage}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#57534E]">Daily Limit:</span>
                  <span className="font-mono font-bold tabular-nums text-[#111827]">
                    Rs {slab.dailyWithdrawLimit.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#57534E]">Queue Priority:</span>
                  <span className="font-mono text-[#15803D] font-bold">{slab.processingSpeed}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFE2D1] flex items-center justify-between">
              <span className="text-xs text-[#57534E] font-mono">ID: {slab.id}</span>
              <button
                type="button"
                onClick={() => setEditingSlab({ ...slab })}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white text-[13px] font-bold flex items-center gap-1.5 shadow-[0_4px_12px_rgba(234,88,12,0.24)] transition cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] relative shadow-[0_20px_50px_rgba(234,88,12,0.18)]">
            <button
              type="button"
              onClick={() => setEditingSlab(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#C2410C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
              Configure {editingSlab.tierTitle}
            </h3>
            <p className="text-[13px] text-[#57534E] mb-4">
              Update withdrawal boundaries and operational charge rates.
            </p>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">Tier Name</label>
                <input
                  type="text"
                  required
                  value={editingSlab.tierTitle}
                  onChange={(e) => setEditingSlab({ ...editingSlab, tierTitle: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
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
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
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
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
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
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#374151] font-bold block mb-1">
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
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#374151] font-bold block mb-1">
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
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSlab(null)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-bold text-[13px] shadow-[0_4px_14px_rgba(234,88,12,0.28)] cursor-pointer"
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
