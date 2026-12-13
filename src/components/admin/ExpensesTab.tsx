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
    if (!title.trim() || !amount || Number(amount) <= 0) return;

    adminAddExpense({
      title: title.trim(),
      category,
      amount: Number(amount),
      paidTo: paidTo.trim() || 'Vendor Partner',
      date: new Date().toISOString().split('T')[0],
      receiptRef: receiptRef.trim() || `EXP-${Date.now().toString().slice(-5)}`,
      notes: notes.trim() || undefined,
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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E0D4] shadow-[0_6px_20px_rgba(10,77,78,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#D97706] text-white flex items-center justify-center shadow-sm shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#0F172A]">
              Platform Operational Expenses
            </h2>
            <p className="text-[13px] text-[#334155]">
              Track cloud hosting, SMS OTP credits, marketing spend, and operational expenditures.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-4 py-2 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4] text-right">
            <span className="text-[11px] text-[#475569] uppercase font-bold block">
              Total Operational Outflow
            </span>
            <span className="text-base sm:text-lg font-bold text-[#B91C1C] font-mono tabular-nums">
              Rs {totalExpense.toLocaleString()}
            </span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] flex items-center gap-1.5 shadow-[0_6px_16px_rgba(22,163,74,0.24)] transition cursor-pointer"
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
            className={`min-h-[38px] px-3.5 py-2 rounded-xl text-[13px] font-bold whitespace-nowrap transition cursor-pointer ${
              categoryFilter === cat
                ? 'bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white shadow-sm'
                : 'bg-white border border-[#E6E0D4] text-[#334155] hover:text-[#0F172A] hover:bg-[#EAF4F3]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-[#E6E0D4] shadow-[0_6px_20px_rgba(10,77,78,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px] text-[#334155]">
            <thead className="bg-[#EAF4F3] text-[#0A4D4E] uppercase tracking-wider font-jakarta font-bold text-xs border-b border-[#D5E6E4]">
              <tr>
                <th className="px-4 py-3.5">Expense Details</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Paid To</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Receipt / Ref</th>
                <th className="px-4 py-3.5">Cost (PKR)</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC]">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[13px] text-[#475569]">
                    No expense records found. Click &ldquo;Log Expense&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#FBF9F4] transition">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0F172A] text-[13.5px]">{exp.title}</div>
                      {exp.notes && <span className="text-xs text-[#475569]">{exp.notes}</span>}
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                        {exp.category}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 font-semibold text-[#0F172A]">{exp.paidTo}</td>

                    <td className="px-4 py-3.5 text-[#475569] font-mono text-xs">
                      {exp.date}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0A4D4E]">
                      {exp.receiptRef}
                    </td>

                    <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-[#B91C1C] text-[13.5px]">
                      -Rs {exp.amount.toLocaleString()}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => adminDeleteExpense(exp.id)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-4 h-4" />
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
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E6E0D4] p-6 text-[#0F172A] relative shadow-[0_20px_50px_rgba(10,77,78,0.18)]">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4] text-[#334155] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#0F172A] mb-1">
              Log Operational Expense
            </h3>
            <p className="text-[13px] text-[#334155] mb-4">
              Record platform cost outflow in balance sheet.
            </p>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#334155] font-bold block mb-1">
                  Expense Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cloud Hosting Cluster"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Amount (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13.5px] font-mono text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PlatformExpense['category'])}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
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
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Vendor / Paid To
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Google Cloud"
                    value={paidTo}
                    onChange={(e) => setPaidTo(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#334155] font-bold block mb-1">
                    Receipt / Invoice Ref
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. INV-98213"
                    value={receiptRef}
                    onChange={(e) => setReceiptRef(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13.5px] font-mono text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#334155] font-bold block mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Additional context or approval reference..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-[13px] font-bold text-[#334155] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:from-[#16A34A] hover:to-[#166534] text-white font-bold text-[13px] shadow-md cursor-pointer"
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
