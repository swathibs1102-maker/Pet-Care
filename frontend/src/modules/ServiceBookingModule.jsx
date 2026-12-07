import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  Clock,
  Eye,
  Pencil,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import { BOOKING_STATUSES, SERVICE_PROVIDERS } from '../data/seedData';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import { FormField, inputClass, selectClass } from '../components/ui/FormField';

const EMPTY_FORM = {
  bookingId: '',
  ownerId: '',
  petId: '',
  serviceCategoryId: '',
  bookingDate: new Date().toISOString().slice(0, 10),
  bookingTime: '10:00',
  serviceProvider: SERVICE_PROVIDERS[0],
  bookingStatus: 'Pending',
  notes: '',
};

export default function ServiceBookingModule() {
  const {
    bookings,
    owners,
    pets,
    serviceCategories,
    ownerById,
    petById,
    categoryById,
    getNextBookingId,
    addBooking,
    updateBooking,
    deleteBooking,
  } = usePetCare();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [viewingBooking, setViewingBooking] = useState(null);
  const [deletingBooking, setDeletingBooking] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Dependent dropdown: pets belonging to the currently selected Pet Owner
  const ownerPets = useMemo(
    () => pets.filter((p) => p.ownerId === form.ownerId),
    [pets, form.ownerId]
  );

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const owner = ownerById[b.ownerId];
      const pet = petById[b.petId];
      const cat = categoryById[b.serviceCategoryId];

      const matchesStatus =
        statusFilter === 'All' || b.bookingStatus === statusFilter;
      const matchesCat =
        categoryFilter === 'All' || b.serviceCategoryId === categoryFilter;
      const matchesSearch =
        !q ||
        b.bookingId.toLowerCase().includes(q) ||
        b.serviceProvider.toLowerCase().includes(q) ||
        (owner && owner.ownerName.toLowerCase().includes(q)) ||
        (pet && pet.petName.toLowerCase().includes(q)) ||
        (cat && cat.categoryName.toLowerCase().includes(q));

      return matchesStatus && matchesCat && matchesSearch;
    });
  }, [bookings, ownerById, petById, categoryById, search, statusFilter, categoryFilter]);

  const openAdd = () => {
    setEditingBooking(null);
    const defaultOwner = owners.find((o) => pets.some((p) => p.ownerId === o.id)) || owners[0];
    const defaultPet = pets.find((p) => p.ownerId === defaultOwner?.id);
    const defaultCat = serviceCategories.find((c) => c.status === 'Active') || serviceCategories[0];
    setForm({
      ...EMPTY_FORM,
      bookingId: getNextBookingId(),
      ownerId: defaultOwner?.id || '',
      petId: defaultPet?.id || '',
      serviceCategoryId: defaultCat?.id || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (booking) => {
    setEditingBooking(booking);
    setForm({
      bookingId: booking.bookingId,
      ownerId: booking.ownerId,
      petId: booking.petId,
      serviceCategoryId: booking.serviceCategoryId,
      bookingDate: booking.bookingDate,
      bookingTime: booking.bookingTime,
      serviceProvider: booking.serviceProvider,
      bookingStatus: booking.bookingStatus,
      notes: booking.notes || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleOwnerChange = (nextOwnerId) => {
    const matchingPets = pets.filter((p) => p.ownerId === nextOwnerId);
    setForm((prev) => ({
      ...prev,
      ownerId: nextOwnerId,
      petId: matchingPets[0]?.id || '',
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.bookingId.trim()) next.bookingId = 'Booking ID is required.';
    if (!form.ownerId) next.ownerId = 'Please select a Pet Owner.';
    if (!form.petId) next.petId = 'Please select a Pet Name for this owner.';
    if (!form.serviceCategoryId)
      next.serviceCategoryId = 'Please select a Service Category.';
    if (!form.bookingDate) next.bookingDate = 'Booking Date is required.';
    if (!form.bookingTime) next.bookingTime = 'Booking Time is required.';
    if (!form.serviceProvider.trim())
      next.serviceProvider = 'Service Provider is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = editingBooking
        ? await updateBooking(editingBooking.id, form)
        : await addBooking(form);
      if (ok) setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Service Booking"
        description="Schedule pet care services using linked Pet Owner, Pet Name, and Service Category lookups."
        icon={CalendarCheck}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search booking ID, owner, pet, service, or provider..."
        primaryActionLabel="Book Service"
        onPrimaryAction={openAdd}
        filters={
          <>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
            >
              <option value="All">All Categories</option>
              {serviceCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.categoryName}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
            >
              <option value="All">All Statuses</option>
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </>
        }
      />

      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No service bookings found"
          description="Schedule a grooming, veterinary, vaccination, boarding, or training appointment."
          actionLabel="Book Service"
          onAction={openAdd}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-cream-300/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-50 border-b border-cream-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Booking ID</th>
                  <th className="py-3.5 px-4">Pet & Owner</th>
                  <th className="py-3.5 px-4">Service Category</th>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Service Provider</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70 text-sm">
                {filteredBookings.map((b) => {
                  const owner = ownerById[b.ownerId];
                  const pet = petById[b.petId];
                  const cat = categoryById[b.serviceCategoryId];
                  return (
                    <tr key={b.id} className="hover:bg-sage-50/40 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-sage-700">
                        <span className="px-2.5 py-1 rounded-lg bg-sage-50 border border-sage-200">
                          {b.bookingId}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {pet && (
                            <img
                              src={pet.petPhoto}
                              alt={pet.petName}
                              className="w-9 h-9 rounded-xl object-cover bg-cream-100 border border-cream-200"
                            />
                          )}
                          <div>
                            <div className="font-bold text-slate-800">
                              {pet ? pet.petName : 'Unknown Pet'}
                            </div>
                            <div className="text-xs text-slate-500">
                              {owner ? owner.ownerName : 'Unknown Owner'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-cream-100 text-sage-900 text-xs font-semibold">
                          {cat ? cat.categoryName : 'Service'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sage-600" />
                          {b.bookingDate}
                        </div>
                        <div className="text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Clock className="w-3.5 h-3.5 text-sage-600" />
                          {b.bookingTime}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 font-medium">
                        {b.serviceProvider}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={b.bookingStatus} />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingBooking(b)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(b)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sky-700 hover:bg-sky-50"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBooking(b)}
                            className="p-2 rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                            title="Delete"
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
        title={editingBooking ? 'Edit Service Booking' : 'Book Pet Care Service'}
        subtitle="Select a Pet Owner first — the Pet Name dropdown filters automatically to their pets."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Booking ID" required error={errors.bookingId}>
              <input
                type="text"
                value={form.bookingId}
                onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
                className={inputClass}
              />
            </FormField>

            <FormField label="Booking Status" required>
              <select
                value={form.bookingStatus}
                onChange={(e) => setForm({ ...form, bookingStatus: e.target.value })}
                className={selectClass}
              >
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Pet Owner" required error={errors.ownerId}>
              <select
                value={form.ownerId}
                onChange={(e) => handleOwnerChange(e.target.value)}
                className={selectClass}
              >
                <option value="">-- Select Pet Owner --</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.ownerName} ({o.ownerCode})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Pet Name"
              required
              error={errors.petId}
              hint={
                form.ownerId && ownerPets.length === 0
                  ? 'This owner has no registered pets yet.'
                  : undefined
              }
            >
              <select
                value={form.petId}
                onChange={(e) => setForm({ ...form, petId: e.target.value })}
                className={selectClass}
                disabled={!form.ownerId || ownerPets.length === 0}
              >
                <option value="">-- Select Pet --</option>
                {ownerPets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.petName} ({p.petType} · {p.petId})
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Service Category"
              required
              error={errors.serviceCategoryId}
            >
              <select
                value={form.serviceCategoryId}
                onChange={(e) =>
                  setForm({ ...form, serviceCategoryId: e.target.value })
                }
                className={selectClass}
              >
                <option value="">-- Select Service Category --</option>
                {serviceCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.categoryName} (${Number(c.basePrice).toFixed(0)})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Service Provider" required error={errors.serviceProvider}>
              <input
                list="service-provider-options"
                value={form.serviceProvider}
                onChange={(e) => setForm({ ...form, serviceProvider: e.target.value })}
                placeholder="Select or enter provider name"
                className={inputClass}
              />
              <datalist id="service-provider-options">
                {SERVICE_PROVIDERS.map((sp) => (
                  <option key={sp} value={sp} />
                ))}
              </datalist>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Booking Date" required error={errors.bookingDate}>
              <input
                type="date"
                value={form.bookingDate}
                onChange={(e) => setForm({ ...form, bookingDate: e.target.value })}
                className={inputClass}
              />
            </FormField>

            <FormField label="Booking Time" required error={errors.bookingTime}>
              <input
                type="time"
                value={form.bookingTime}
                onChange={(e) => setForm({ ...form, bookingTime: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label="Appointment Notes">
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any special care instructions..."
              className={inputClass}
            />
          </FormField>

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
              {submitting ? 'Saving...' : editingBooking ? 'Save Changes' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={Boolean(viewingBooking)}
        onClose={() => setViewingBooking(null)}
        title="Service Booking Summary"
        subtitle={viewingBooking?.bookingId}
      >
        {viewingBooking && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <div>
                <span className="text-xs font-mono font-bold text-sage-700">
                  {viewingBooking.bookingId}
                </span>
                <h3 className="text-lg font-extrabold text-sage-900">
                  {categoryById[viewingBooking.serviceCategoryId]?.categoryName || 'Service'}
                </h3>
              </div>
              <StatusBadge status={viewingBooking.bookingStatus} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Pet Owner
                </span>
                <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-sage-600" />
                  {ownerById[viewingBooking.ownerId]?.ownerName || '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Pet Name
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {petById[viewingBooking.petId]?.petName || '—'} (
                  {petById[viewingBooking.petId]?.petType || '—'})
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Date & Time
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {viewingBooking.bookingDate} at {viewingBooking.bookingTime}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Service Provider
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {viewingBooking.serviceProvider}
                </p>
              </div>
            </div>

            {viewingBooking.notes && (
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200 text-sm">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Notes
                </span>
                <p className="text-slate-700 mt-1">{viewingBooking.notes}</p>
              </div>
            )}

            <div className="pt-3 border-t border-cream-200">
              <span className="text-xs font-bold uppercase text-slate-400 block mb-2">
                Quick Status Update
              </span>
              <div className="flex flex-wrap gap-2">
                {BOOKING_STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      updateBooking(viewingBooking.id, { bookingStatus: status });
                      setViewingBooking({ ...viewingBooking, bookingStatus: status });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      viewingBooking.bookingStatus === status
                        ? 'bg-sage-500 text-white border-sage-500'
                        : 'bg-cream-50 text-slate-600 border-cream-300 hover:bg-sage-50'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingBooking)}
        onClose={() => setDeletingBooking(null)}
        onConfirm={() => deletingBooking && deleteBooking(deletingBooking.id)}
        title="Delete Service Booking"
        message={
          deletingBooking
            ? `Are you sure you want to delete booking ${deletingBooking.bookingId}?`
            : ''
        }
      />
    </div>
  );
}
