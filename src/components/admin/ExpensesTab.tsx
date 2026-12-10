import React, { useState } from 'react';
import { Receipt, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PlatformExpense } from '../../types';

export const ExpensesTab: React.FC = () => {
  const { platformExpenses, adminAddExpense, adminDeleteExpense } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PlatformExpense['category']>('Server Hosting');
  const [amount, setAmount] = useState(15000);
  const [paidTo, setPaidTo] = useState('');
  const [receiptRef, setReceiptRef] = useState('');
  const [notes, setNotes] = useState('');

  const totalExpense = platformExpenses.reduce((sum, e) => sum + e.amount, 0);

  const filteredExpenses = platformExpenses.filter((e) => {
    if (categoryFilter === 'ALL') return true;
    return e.category === categoryFilter;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;

    adminAddExpense({
      title,
      category,
      amount: Number(amount),
      paidTo: paidTo || 'Vendor Partner',
      date: new Date().toISOString().split('T')[0],
      receiptRef: receiptRef || `EXP-${Date.now().toString().slice(-5)}`,
      notes: notes || undefined,
    });

    setTitle('');
    setPaidTo('');
    setReceiptRef('');
    setNotes('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md p-5 rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#D97706] text-white flex items-center justify-center shadow-md shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">
              Platform Operational Expenses
            </h2>
            <p className="text-xs text-[#475569]">
              Track cloud hosting, SMS OTP credits, marketing spend, and operational expenditures.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2 rounded-xl bg-white border border-[#BAE6FD] text-right">
            <span className="text-[10px] text-[#64748B] uppercase font-bold block">
              Total Operational Outflow
            </span>
            <span className="text-base font-bold text-rose-600 font-mono tabular-nums">
              Rs {totalExpense.toLocaleString()}
            </span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="min-h-[40px] px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_6px_16px_rgba(22,163,74,0.28)] transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          'ALL',
          'Server Hosting',
          'SMS & OTP Service',
          'Marketing & Ads',
          'Staff Payroll',
          'Office / Legal',
        ].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              categoryFilter === cat
                ? 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-sm'
                : 'bg-white/95 border border-[#BAE6FD] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Expenses Table */}
      <div className="bg-gradient-to-b from-white/95 to-[#E8F6FF]/95 backdrop-blur-md rounded-2xl border border-white shadow-[0_8px_24px_rgba(2,132,199,0.12)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#475569]">
            <thead className="bg-[#E0F2FE]/80 text-[#0369A1] uppercase font-jakarta font-bold text-[10px] border-b border-[#BAE6FD]">
              <tr>
                <th className="px-4 py-3">Expense Details</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Paid To</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Receipt / Ref</th>
                <th className="px-4 py-3">Cost (PKR)</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0F2FE]">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#64748B]">
                    No expense records found. Click &ldquo;Log Expense&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#F0F9FF] transition">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0F172A] text-xs">{exp.title}</div>
                      {exp.notes && <span className="text-[10px] text-[#64748B]">{exp.notes}</span>}
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        {exp.category}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 font-semibold text-[#0F172A]">{exp.paidTo}</td>

                    <td className="px-4 py-3.5 text-[#64748B] font-mono text-[11px]">
                      {exp.date}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-[10px] font-bold text-[#0284C7]">
                      {exp.receiptRef}
                    </td>

                    <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-rose-600 text-xs">
                      -Rs {exp.amount.toLocaleString()}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => adminDeleteExpense(exp.id)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#BAE6FD] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(2,132,199,0.22)]">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
              Log Operational Expense
            </h3>
            <p className="text-xs text-[#475569] mb-4">
              Record platform cost outflow in balance sheet.
            </p>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Expense Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cloud Hosting Cluster"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Amount (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PlatformExpense['category'])}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  >
                    <option value="Server Hosting">Server Hosting</option>
                    <option value="SMS & OTP Service">SMS &amp; OTP Service</option>
                    <option value="Marketing & Ads">Marketing &amp; Ads</option>
                    <option value="Staff Payroll">Staff Payroll</option>
                    <option value="Office / Legal">Office / Legal</option>
                    <option value="Miscellaneous">Miscellaneous</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Vendor / Paid To
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Google Cloud"
                    value={paidTo}
                    onChange={(e) => setPaidTo(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#475569] font-bold block mb-1">
                    Receipt / Invoice Ref
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. INV-98213"
                    value={receiptRef}
                    onChange={(e) => setReceiptRef(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#475569] font-bold block mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Additional context or approval reference..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#BAE6FD] text-xs text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs font-bold text-[#0369A1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-xs shadow-md"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
