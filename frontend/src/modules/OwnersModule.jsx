import React, { useMemo, useState } from 'react';
import {
  Eye,
  Mail,
  MapPin,
  PawPrint,
  Pencil,
  Phone,
  Trash2,
  UserCheck,
  Users,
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
  ownerCode: '',
  ownerName: '',
  email: '',
  phoneNumber: '',
  address: '',
  status: 'Active',
};

export default function OwnersModule({ onNavigate }) {
  const {
    owners,
    pets,
    getNextOwnerCode,
    addOwner,
    updateOwner,
    deleteOwner,
  } = usePetCare();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState(null);
  const [viewingOwner, setViewingOwner] = useState(null);
  const [deletingOwner, setDeletingOwner] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const petsByOwner = useMemo(() => {
    const map = {};
    pets.forEach((p) => {
      if (!map[p.ownerId]) map[p.ownerId] = [];
      map[p.ownerId].push(p);
    });
    return map;
  }, [pets]);

  const filteredOwners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return owners.filter((o) => {
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchesQuery =
        !q ||
        o.ownerCode.toLowerCase().includes(q) ||
        o.ownerName.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.phoneNumber.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [owners, search, statusFilter]);

  const openAdd = () => {
    setEditingOwner(null);
    setForm({ ...EMPTY_FORM, ownerCode: getNextOwnerCode() });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (owner) => {
    setEditingOwner(owner);
    setForm({
      ownerCode: owner.ownerCode,
      ownerName: owner.ownerName,
      email: owner.email,
      phoneNumber: owner.phoneNumber,
      address: owner.address,
      status: owner.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.ownerCode.trim()) next.ownerCode = 'Owner Code is required.';
    const duplicateCode = owners.some(
      (o) =>
        o.ownerCode.trim().toLowerCase() === form.ownerCode.trim().toLowerCase() &&
        o.id !== editingOwner?.id
    );
    if (duplicateCode) next.ownerCode = 'This Owner Code already exists.';
    if (!form.ownerName.trim()) next.ownerName = 'Owner Name is required.';
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.phoneNumber.trim()) next.phoneNumber = 'Phone Number is required.';
    if (!form.address.trim()) next.address = 'Address is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = editingOwner
        ? await updateOwner(editingOwner.id, form)
        : await addOwner(form);
      if (ok) setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Pet Owner Management"
        description="Register pet owners, maintain contact directories, and link each owner to their pets."
        icon={Users}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by owner code, name, email, phone, or address..."
        primaryActionLabel="Add Pet Owner"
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

      {filteredOwners.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No pet owners found"
          description="Try clearing your search filter or register a new pet owner to begin the workflow."
          actionLabel="Register Pet Owner"
          onAction={openAdd}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-cream-300/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-50 border-b border-cream-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Owner Code</th>
                  <th className="py-3.5 px-4">Owner Name</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Address</th>
                  <th className="py-3.5 px-4">Pets</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70 text-sm">
                {filteredOwners.map((owner) => {
                  const ownerPets = petsByOwner[owner.id] || [];
                  return (
                    <tr
                      key={owner.id}
                      className="hover:bg-sage-50/40 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-sage-700">
                        <span className="px-2.5 py-1 rounded-lg bg-sage-50 border border-sage-200">
                          {owner.ownerCode}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-sage-100 text-sage-800 font-bold text-xs flex items-center justify-center shrink-0">
                            {owner.ownerName
                              .split(' ')
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-800">
                              {owner.ownerName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-700 text-xs flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-sage-500" />
                          {owner.email}
                        </div>
                        <div className="text-slate-500 text-xs flex items-center gap-1.5 mt-1">
                          <Phone className="w-3.5 h-3.5 text-sage-500" />
                          {owner.phoneNumber}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[220px] truncate">
                        {owner.address}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cream-100 text-slate-700 text-xs font-semibold">
                          <PawPrint className="w-3.5 h-3.5 text-sage-600" />
                          {ownerPets.length}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={owner.status} />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingOwner(owner)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50 transition-colors"
                            title="View owner"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(owner)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sky-700 hover:bg-sky-50 transition-colors"
                            title="Edit owner"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingOwner(owner)}
                            className="p-2 rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                            title="Delete owner"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingOwner ? 'Edit Pet Owner' : 'Register New Pet Owner'}
        subtitle="Fill in the pet owner's contact and status details."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Owner Code" required error={errors.ownerCode}>
              <input
                type="text"
                value={form.ownerCode}
                onChange={(e) => setForm({ ...form, ownerCode: e.target.value })}
                placeholder="OWN-1001"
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

          <FormField label="Owner Name" required error={errors.ownerName}>
            <input
              type="text"
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              placeholder="e.g. Sophia Bennett"
              className={inputClass}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Email" required error={errors.email}>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                className={inputClass}
              />
            </FormField>

            <FormField label="Phone Number" required error={errors.phoneNumber}>
              <input
                type="text"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="+1 (555) 234-8910"
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label="Address" required error={errors.address}>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street address, City, State"
              className={inputClass}
            />
          </FormField>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-cream-200">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 bg-cream-100 hover:bg-cream-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-sage-500 hover:bg-sage-600 disabled:opacity-60 shadow-sm transition-colors"
            >
              {submitting ? 'Saving...' : editingOwner ? 'Save Changes' : 'Register Owner'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={Boolean(viewingOwner)}
        onClose={() => setViewingOwner(null)}
        title="Pet Owner Details"
        subtitle={viewingOwner?.ownerCode}
      >
        {viewingOwner && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-sage-500 text-white font-bold flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-sage-900">
                    {viewingOwner.ownerName}
                  </h3>
                  <p className="text-xs font-mono text-sage-700">
                    {viewingOwner.ownerCode}
                  </p>
                </div>
              </div>
              <StatusBadge status={viewingOwner.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Email
                </span>
                <p className="text-slate-800 font-medium mt-0.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-sage-600" />
                  {viewingOwner.email}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Phone Number
                </span>
                <p className="text-slate-800 font-medium mt-0.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-sage-600" />
                  {viewingOwner.phoneNumber}
                </p>
              </div>
              <div className="sm:col-span-2 p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Address
                </span>
                <p className="text-slate-800 font-medium mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sage-600 shrink-0" />
                  {viewingOwner.address}
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Registered Pets ({(petsByOwner[viewingOwner.id] || []).length})
                </h4>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => {
                      setViewingOwner(null);
                      onNavigate('pets');
                    }}
                    className="text-xs font-semibold text-sage-700 hover:text-sage-900"
                  >
                    Manage in Pet Profiles →
                  </button>
                )}
              </div>
              {(petsByOwner[viewingOwner.id] || []).length === 0 ? (
                <p className="text-xs text-slate-500 bg-cream-50 rounded-xl p-3.5 border border-cream-200">
                  No pets linked to this owner yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(petsByOwner[viewingOwner.id] || []).map((pet) => (
                    <div
                      key={pet.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-cream-300"
                    >
                      <img
                        src={pet.petPhoto}
                        alt={pet.petName}
                        className="w-11 h-11 rounded-xl object-cover bg-cream-100"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">
                          {pet.petName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {pet.petType} · {pet.breed}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingOwner)}
        onClose={() => setDeletingOwner(null)}
        onConfirm={() => deletingOwner && deleteOwner(deletingOwner.id)}
        title="Delete Pet Owner"
        message={
          deletingOwner
            ? `Are you sure you want to delete ${deletingOwner.ownerName} (${deletingOwner.ownerCode})? Any pets, bookings, and reorder requests linked to this owner will also be removed.`
            : ''
        }
      />
    </div>
  );
}
