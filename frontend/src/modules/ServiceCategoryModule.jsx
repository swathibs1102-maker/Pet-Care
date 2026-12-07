import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  Clock,
  DollarSign,
  Eye,
  Pencil,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import { OWNER_STATUSES } from '../data/seedData';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import { FormField, inputClass, selectClass } from '../components/ui/FormField';

const EMPTY_FORM = {
  categoryName: '',
  description: '',
  basePrice: '45',
  duration: '45 mins',
  status: 'Active',
};

export default function ServiceCategoryModule({ onNavigate }) {
  const {
    serviceCategories,
    bookings,
    addServiceCategory,
    updateServiceCategory,
    deleteServiceCategory,
  } = usePetCare();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [viewingCat, setViewingCat] = useState(null);
  const [deletingCat, setDeletingCat] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const bookingCountByCat = useMemo(() => {
    const counts = {};
    bookings.forEach((b) => {
      counts[b.serviceCategoryId] = (counts[b.serviceCategoryId] || 0) + 1;
    });
    return counts;
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return serviceCategories.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesQuery =
        !q ||
        c.categoryName.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [serviceCategories, search, statusFilter]);

  const openAdd = () => {
    setEditingCat(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setForm({
      categoryName: cat.categoryName,
      description: cat.description,
      basePrice: String(cat.basePrice),
      duration: cat.duration,
      status: cat.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.categoryName.trim()) next.categoryName = 'Category Name is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (form.basePrice === '' || Number(form.basePrice) < 0) {
      next.basePrice = 'Enter a valid base price.';
    }
    if (!form.duration.trim()) next.duration = 'Duration is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    const payload = {
      ...form,
      basePrice: Number(form.basePrice),
    };
    setSubmitting(true);
    try {
      const ok = editingCat
        ? await updateServiceCategory(editingCat.id, payload)
        : await addServiceCategory(payload);
      if (ok) setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Service Categories"
        description="Configure pet care services such as grooming, veterinary consultations, vaccinations, boarding, training, and bathing."
        icon={Tag}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search service categories..."
        primaryActionLabel="Add Category"
        onPrimaryAction={openAdd}
        filters={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
          >
            <option value="All">All Statuses</option>
            {OWNER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No service categories found"
          description="Create a service category so pet owners can book appointments."
          actionLabel="Add Category"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((cat) => {
            const count = bookingCountByCat[cat.id] || 0;
            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-cream-300/80 shadow-soft p-5 flex flex-col justify-between hover:shadow-card transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-sage-100 border border-sage-200 flex items-center justify-center text-sage-700">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <StatusBadge status={cat.status} />
                  </div>

                  <h3 className="text-lg font-extrabold text-sage-900 mt-4">
                    {cat.categoryName}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                    {cat.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-cream-200 text-xs">
                    <div className="p-2 rounded-xl bg-cream-50">
                      <span className="text-slate-400 flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> Rate
                      </span>
                      <span className="font-bold text-slate-800 mt-0.5 block">
                        ${Number(cat.basePrice).toFixed(2)}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-cream-50">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Duration
                      </span>
                      <span className="font-bold text-slate-800 mt-0.5 block">
                        {cat.duration}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-sage-50">
                      <span className="text-sage-600 block">Bookings</span>
                      <span className="font-bold text-sage-900 mt-0.5 block">
                        {count}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-cream-200">
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('bookings')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-700 hover:text-sage-900"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" /> Book Service
                    </button>
                  )}
                  <div className="flex items-center gap-1 ml-auto">
                    <button
                      type="button"
                      onClick={() => setViewingCat(cat)}
                      className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="p-2 rounded-xl text-slate-500 hover:text-sky-700 hover:bg-sky-50"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCat(cat)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingCat ? 'Edit Service Category' : 'Add Service Category'}
        subtitle="Define a service offering available for pet care bookings."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Category Name" required error={errors.categoryName}>
            <input
              type="text"
              value={form.categoryName}
              onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
              placeholder="e.g. Pet Grooming"
              className={inputClass}
            />
          </FormField>

          <FormField label="Description" required error={errors.description}>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what is included in this service..."
              className={inputClass}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Base Price ($)" required error={errors.basePrice}>
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField label="Duration" required error={errors.duration}>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 60 mins"
                className={inputClass}
              />
            </FormField>
            <FormField label="Status" required>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={selectClass}
              >
                {OWNER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-cream-200">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 bg-cream-100 hover:bg-cream-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-sage-500 hover:bg-sage-600 disabled:opacity-60 shadow-sm"
            >
              {submitting ? 'Saving...' : editingCat ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingCat)}
        onClose={() => setViewingCat(null)}
        title="Service Category Details"
      >
        {viewingCat && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <h3 className="text-lg font-extrabold text-sage-900">
                {viewingCat.categoryName}
              </h3>
              <StatusBadge status={viewingCat.status} />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {viewingCat.description}
            </p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Base Rate
                </span>
                <span className="text-sm font-bold text-slate-800">
                  ${Number(viewingCat.basePrice).toFixed(2)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Duration
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {viewingCat.duration}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Total Bookings
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {bookingCountByCat[viewingCat.id] || 0}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingCat)}
        onClose={() => setDeletingCat(null)}
        onConfirm={() => deletingCat && deleteServiceCategory(deletingCat.id)}
        title="Delete Service Category"
        message={
          deletingCat
            ? `Delete "${deletingCat.categoryName}"? Existing bookings will keep their historical reference.`
            : ''
        }
      />
    </div>
  );
}
