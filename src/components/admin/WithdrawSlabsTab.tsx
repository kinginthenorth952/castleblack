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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#D97706] text-white flex items-center justify-center shadow-md shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">
              Withdrawal Slabs &amp; Gateway Fees
            </h2>
            <p className="text-xs text-[#475569]">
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
            className="p-5 rounded-2xl bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] flex flex-col justify-between transition"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center text-white shadow-sm">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]">
                  {slab.processingSpeed}
                </span>
              </div>

              <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
                {slab.tierTitle}
              </h3>
              <p className="text-xs text-[#475569] mb-4">
                Range:{' '}
                <span className="text-[#0F172A] font-mono font-bold tabular-nums">
                  Rs {slab.minAmount.toLocaleString()}
                </span>{' '}
                to{' '}
                <span className="text-[#0F172A] font-mono font-bold tabular-nums">
                  Rs {slab.maxAmount.toLocaleString()}
                </span>
              </p>

              <div className="space-y-2 bg-white p-3.5 rounded-xl border border-[#BAE6FD] text-xs mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-[#475569]">Platform Fee:</span>
                  <span className="font-mono font-bold tabular-nums text-amber-700">
                    {slab.feePercent}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#475569]">Daily Allowed Requests:</span>
                  <span className="font-mono font-bold tabular-nums text-[#0F172A]">
                    {slab.maxRequestsPerDay} Per Day
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#475569]">Queue Priority:</span>
                  <span className="font-mono text-[#15803D] font-bold">{slab.processingSpeed}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#BAE6FD]/60 flex items-center justify-between">
              <span className="text-[10px] text-[#64748B] font-mono">ID: {slab.id}</span>
              <button
                onClick={() => setEditingSlab({ ...slab })}
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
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
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              onClick={() => setEditingSlab(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
              Configure {editingSlab.tierTitle}
            </h3>
            <p className="text-xs text-[#475569] mb-4">
              Update withdrawal boundaries and operational charge rates.
            </p>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">Tier Name</label>
                <input
                  type="text"
                  required
                  value={editingSlab.tierTitle}
                  onChange={(e) => setEditingSlab({ ...editingSlab, tierTitle: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Min Amount (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={editingSlab.minAmount}
                    onChange={(e) =>
                      setEditingSlab({ ...editingSlab, minAmount: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Max Amount (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={editingSlab.maxAmount}
                    onChange={(e) =>
                      setEditingSlab({ ...editingSlab, maxAmount: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Fee Percentage (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={editingSlab.feePercent}
                    onChange={(e) =>
                      setEditingSlab({ ...editingSlab, feePercent: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Max Requests / Day
                  </label>
                  <input
                    type="number"
                    required
                    value={editingSlab.maxRequestsPerDay}
                    onChange={(e) =>
                      setEditingSlab({
                        ...editingSlab,
                        maxRequestsPerDay: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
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
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSlab(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#2563EB] hover:to-[#1E40AF] text-white font-bold text-xs shadow-md"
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
