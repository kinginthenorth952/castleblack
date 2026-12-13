import React, { useState } from 'react';
import { FolderTree, Plus, Trash2, X, Package, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PackageCategoriesTab: React.FC = () => {
  const { packageCategories, adminAddCategory, adminDeleteCategory } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#0A4D4E');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    adminAddCategory({
      name: name.trim(),
      slug: (slug || name).toLowerCase().replace(/\s+/g, '-'),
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E6E0D4] shadow-[0_6px_20px_rgba(10,77,78,0.06)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white flex items-center justify-center shadow-sm shrink-0">
            <FolderTree className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-jakarta text-lg font-bold text-[#0F172A]">Package Categories</h2>
            <p className="text-xs text-[#334155]">
              Organize investment plans into distinct investor risk and yield segments.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] hover:from-[#0A4D4E] hover:to-[#042A2B] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition self-start sm:self-auto cursor-pointer"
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
            className="p-5 rounded-2xl bg-white border border-[#E6E0D4] shadow-[0_6px_20px_rgba(10,77,78,0.06)] flex flex-col justify-between transition"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] flex items-center justify-center text-white shadow-xs">
                  <Tag className="w-4 h-4 text-[#FCD34D]" />
                </div>
                <span className="text-[11px] font-bold text-[#0A4D4E] uppercase font-mono">
                  {cat.status}
                </span>
              </div>

              <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">{cat.name}</h3>
              <span className="text-[11px] text-[#0A4D4E] font-mono font-semibold block mb-2">/{cat.slug}</span>
              <p className="text-xs text-[#334155] leading-relaxed mb-4">{cat.description}</p>
            </div>

            <div className="pt-3 border-t border-[#EFE8DC] flex items-center justify-between">
              <span className="text-[11px] text-[#15803D] font-bold flex items-center gap-1">
                <Package className="w-3.5 h-3.5" />
                <span>Active Tier</span>
              </span>

              <button
                type="button"
                onClick={() => adminDeleteCategory(cat.id)}
                className="p-2 rounded-xl bg-white border border-rose-200 text-[#B91C1C] hover:bg-rose-50 transition cursor-pointer"
                title="Delete Category"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E6E0D4] p-6 text-[#0F172A] shadow-[0_20px_50px_rgba(10,77,78,0.18)] relative">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-[#FBF9F4] border border-[#E6E0D4] text-[#334155] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-jakarta text-base font-bold text-[#0F172A] mb-1">
              Create New Category
            </h3>
            <p className="text-xs text-[#334155] mb-4">
              Set up a portfolio group for investment packages.
            </p>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Category Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Syndicate"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-xs text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>

              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Slug (URL Key)</label>
                <input
                  type="text"
                  placeholder="e.g. vip-syndicate"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>

              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Accent Color</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-10 px-1 py-1 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-[#0F172A] font-bold block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief summary of this package classification..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-xs text-[#0F172A] focus:outline-none focus:border-[#0A4D4E]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FBF9F4] border border-[#D5CDBE] text-xs font-bold text-[#334155] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-b from-[#0D5A5B] to-[#063839] text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
