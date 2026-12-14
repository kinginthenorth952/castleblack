import React, { useState } from 'react';
import { FolderTree, Plus, Trash2, X, Package, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PackageCategoriesTab: React.FC = () => {
  const { packageCategories, adminAddCategory, adminDeleteCategory } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#EA580C');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    adminAddCategory({
      name: name.trim(),
      slug: (slug || name).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, ''),
      description: description.trim() || 'Specialized capital portfolio tier',
      color,
      status: 'active',
    });

    setName('');
    setSlug('');
    setDescription('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,88,12,0.28)] shrink-0">
            <FolderTree className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg sm:text-xl font-bold text-[#111827]">Package Categories</h2>
            <p className="text-[13px] text-[#374151]">
              Organize investment plans into distinct investor risk and yield segments.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] hover:brightness-105 text-white font-bold text-[13px] flex items-center gap-1.5 shadow-[0_6px_18px_rgba(234,88,12,0.28)] transition self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {packageCategories.map((cat) => (
          <div
            key={cat.id}
            className="p-5 rounded-2xl bg-white border border-[#EFE2D1] shadow-[0_6px_20px_rgba(234,88,12,0.06)] flex flex-col justify-between transition"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#EA580C] to-[#9A3412] flex items-center justify-center text-white shadow-[0_4px_12px_rgba(234,88,12,0.25)]">
                  <Tag className="w-4 h-4 text-[#FEF08A]" />
                </div>
                <span className="text-xs font-bold text-[#C2410C] uppercase font-mono">
                  {cat.status}
                </span>
              </div>

              <h3 className="font-jakarta text-base sm:text-lg font-bold text-[#111827] mb-1">{cat.name}</h3>
              <span className="text-xs text-[#C2410C] font-mono font-semibold block mb-2">/{cat.slug}</span>
              <p className="text-[13px] text-[#374151] leading-relaxed mb-4">{cat.description}</p>
            </div>

            <div className="pt-3 border-t border-[#EFE2D1] flex items-center justify-between">
              <span className="text-xs text-[#15803D] font-bold flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                <span>Active Tier</span>
              </span>

              <button
                type="button"
                onClick={() => setDeleteConfirmId(cat.id)}
                className="p-2 rounded-xl bg-white border border-rose-200 text-[#B91C1C] hover:bg-rose-50 transition cursor-pointer"
                title="Delete Category"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] shadow-[0_20px_50px_rgba(234,88,12,0.18)] relative">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-[#FFF9F2] border border-[#EFE2D1] text-[#374151] hover:text-[#C2410C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-lg font-bold text-[#111827] mb-1">
              Create New Category
            </h3>
            <p className="text-[13px] text-[#374151] mb-4">
              Set up a portfolio group for investment packages.
            </p>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Category Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Syndicate"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Slug (URL Key)</label>
                <input
                  type="text"
                  placeholder="e.g. vip-syndicate"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] font-mono text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Accent Color</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-10 px-1 py-1 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-[#111827] font-bold block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief summary of this package classification..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13.5px] text-[#111827] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] hover:text-[#111827] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#9A3412] text-white font-bold text-[13px] shadow-[0_4px_14px_rgba(234,88,12,0.28)] cursor-pointer"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110B07]/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#EFE2D1] p-6 text-[#111827] shadow-[0_20px_50px_rgba(234,88,12,0.18)] space-y-4">
            <h3 className="font-jakarta text-base font-bold text-[#111827]">Delete Category?</h3>
            <p className="text-[13px] text-[#374151]">
              Are you sure you want to remove this package category?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FFF9F2] border border-[#E3CCA9] text-[13px] font-bold text-[#374151] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  adminDeleteCategory(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white text-[13px] font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
