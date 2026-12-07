import React, { useMemo, useState } from 'react';
import {
  Eye,
  LayoutGrid,
  List,
  PawPrint,
  Pencil,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import { PET_TYPES, PRESET_PET_IMAGES } from '../data/seedData';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import { FormField, inputClass, selectClass } from '../components/ui/FormField';

const EMPTY_FORM = {
  petId: '',
  petName: '',
  petType: 'Dog',
  breed: '',
  age: '',
  gender: 'Male',
  weight: '',
  petPhoto: PRESET_PET_IMAGES[0].url,
  ownerId: '',
};

export default function PetsModule() {
  const {
    pets,
    owners,
    ownerById,
    bookings,
    vetRecords,
    getNextPetId,
    addPet,
    updatePet,
    deletePet,
  } = usePetCare();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [formOpen, setFormOpen] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [viewingPet, setViewingPet] = useState(null);
  const [deletingPet, setDeletingPet] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const filteredPets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pets.filter((pet) => {
      const owner = ownerById[pet.ownerId];
      const matchesType = typeFilter === 'All' || pet.petType === typeFilter;
      const matchesOwner = ownerFilter === 'All' || pet.ownerId === ownerFilter;
      const matchesSearch =
        !q ||
        pet.petId.toLowerCase().includes(q) ||
        pet.petName.toLowerCase().includes(q) ||
        pet.breed.toLowerCase().includes(q) ||
        pet.petType.toLowerCase().includes(q) ||
        (owner && owner.ownerName.toLowerCase().includes(q));
      return matchesType && matchesOwner && matchesSearch;
    });
  }, [pets, ownerById, search, typeFilter, ownerFilter]);

  const openAdd = () => {
    setEditingPet(null);
    const firstActiveOwner = owners.find((o) => o.status === 'Active') || owners[0];
    setForm({
      ...EMPTY_FORM,
      petId: getNextPetId(),
      ownerId: firstActiveOwner?.id || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (pet) => {
    setEditingPet(pet);
    setForm({
      petId: pet.petId,
      petName: pet.petName,
      petType: pet.petType,
      breed: pet.breed,
      age: pet.age,
      gender: pet.gender,
      weight: pet.weight,
      petPhoto: pet.petPhoto || PRESET_PET_IMAGES[0].url,
      ownerId: pet.ownerId,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, petPhoto: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.petId.trim()) next.petId = 'Pet ID is required.';
    const dup = pets.some(
      (p) =>
        p.petId.trim().toLowerCase() === form.petId.trim().toLowerCase() &&
        p.id !== editingPet?.id
    );
    if (dup) next.petId = 'This Pet ID already exists.';
    if (!form.petName.trim()) next.petName = 'Pet Name is required.';
    if (!form.breed.trim()) next.breed = 'Breed is required.';
    if (!form.age.trim()) next.age = 'Age is required.';
    if (!form.weight.trim()) next.weight = 'Weight is required.';
    if (!form.ownerId) next.ownerId = 'Please select a Pet Owner.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = editingPet
        ? await updatePet(editingPet.id, form)
        : await addPet(form);
      if (ok) setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Pet Profile Management"
        description="Manage multiple pets per owner with breed, vital stats, photos, and owner lookup links."
        icon={PawPrint}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by Pet ID, name, breed, type, or owner..."
        primaryActionLabel="Add Pet Profile"
        onPrimaryAction={openAdd}
        secondaryActions={
          <div className="inline-flex rounded-xl bg-white border border-cream-300 p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-sage-100 text-sage-800'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table'
                  ? 'bg-sage-100 text-sage-800'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        }
        filters={
          <>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
            >
              <option value="All">All Pet Types</option>
              {PET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
            >
              <option value="All">All Owners</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.ownerName} ({o.ownerCode})
                </option>
              ))}
            </select>
          </>
        }
      />

      {filteredPets.length === 0 ? (
        <EmptyState
          icon={PawPrint}
          title="No pet profiles match"
          description="Create a pet profile and connect it to a registered pet owner."
          actionLabel="Add Pet Profile"
          onAction={openAdd}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPets.map((pet) => {
            const owner = ownerById[pet.ownerId];
            return (
              <div
                key={pet.id}
                className="bg-white rounded-2xl border border-cream-300/80 shadow-soft overflow-hidden flex flex-col hover:shadow-card transition-shadow"
              >
                <div className="relative h-48 bg-cream-100 overflow-hidden">
                  <img
                    src={pet.petPhoto}
                    alt={pet.petName}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-sm text-[11px] font-mono font-bold text-sage-800 border border-sage-200">
                    {pet.petId}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-sage-500 text-white text-xs font-semibold shadow-sm">
                    {pet.petType}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-sage-900">
                        {pet.petName}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">{pet.breed}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-cream-100 text-xs font-semibold text-slate-700">
                      {pet.gender}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mt-4 text-xs">
                    <div className="p-2.5 rounded-xl bg-cream-50 border border-cream-200">
                      <span className="text-slate-400 block">Age</span>
                      <span className="font-semibold text-slate-800">{pet.age}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-cream-50 border border-cream-200">
                      <span className="text-slate-400 block">Weight</span>
                      <span className="font-semibold text-slate-800">{pet.weight}</span>
                    </div>
                  </div>

                  <div className="mt-3.5 p-2.5 rounded-xl bg-sage-50 border border-sage-100 flex items-center gap-2 text-xs">
                    <User className="w-3.5 h-3.5 text-sage-600 shrink-0" />
                    <span className="text-slate-500">Owner:</span>
                    <span className="font-semibold text-sage-900 truncate">
                      {owner ? `${owner.ownerName} (${owner.ownerCode})` : 'Unassigned'}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 mt-4 pt-3.5 border-t border-cream-200">
                    <button
                      type="button"
                      onClick={() => setViewingPet(pet)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-sage-700 hover:bg-sage-50 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(pet)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-sky-700 hover:bg-sky-50 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingPet(pet)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-cream-300/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-50 border-b border-cream-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Pet ID</th>
                  <th className="py-3.5 px-4">Pet</th>
                  <th className="py-3.5 px-4">Type & Breed</th>
                  <th className="py-3.5 px-4">Vitals</th>
                  <th className="py-3.5 px-4">Owner Lookup</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70 text-sm">
                {filteredPets.map((pet) => {
                  const owner = ownerById[pet.ownerId];
                  return (
                    <tr key={pet.id} className="hover:bg-sage-50/40 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-sage-700">
                        <span className="px-2.5 py-1 rounded-lg bg-sage-50 border border-sage-200">
                          {pet.petId}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={pet.petPhoto}
                            alt={pet.petName}
                            className="w-10 h-10 rounded-xl object-cover bg-cream-100 border border-cream-200"
                          />
                          <span className="font-bold text-slate-800">{pet.petName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">{pet.petType}</div>
                        <div className="text-xs text-slate-500">{pet.breed}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {pet.age} · {pet.gender} · {pet.weight}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {owner ? (
                          <div>
                            <div className="font-semibold text-sage-900">
                              {owner.ownerName}
                            </div>
                            <div className="text-slate-400 font-mono">
                              {owner.ownerCode}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingPet(pet)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(pet)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sky-700 hover:bg-sky-50"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingPet(pet)}
                            className="p-2 rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50"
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
        title={editingPet ? 'Edit Pet Profile' : 'Create Pet Profile'}
        subtitle="Connect each pet to a registered pet owner using the Owner Lookup."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Pet ID" required error={errors.petId}>
              <input
                type="text"
                value={form.petId}
                onChange={(e) => setForm({ ...form, petId: e.target.value })}
                placeholder="PET-2001"
                className={inputClass}
              />
            </FormField>

            <FormField label="Owner Lookup" required error={errors.ownerId}>
              <select
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                className={selectClass}
              >
                <option value="">-- Select Pet Owner --</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.ownerName} ({o.ownerCode}){o.status === 'Inactive' ? ' [Inactive]' : ''}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Pet Name" required error={errors.petName}>
              <input
                type="text"
                value={form.petName}
                onChange={(e) => setForm({ ...form, petName: e.target.value })}
                placeholder="e.g. Sunny"
                className={inputClass}
              />
            </FormField>

            <FormField label="Pet Type" required>
              <select
                value={form.petType}
                onChange={(e) => setForm({ ...form, petType: e.target.value })}
                className={selectClass}
              >
                {PET_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Breed" required error={errors.breed}>
              <input
                type="text"
                value={form.breed}
                onChange={(e) => setForm({ ...form, breed: e.target.value })}
                placeholder="e.g. Golden Retriever"
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Age" required error={errors.age}>
              <input
                type="text"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="e.g. 3 years"
                className={inputClass}
              />
            </FormField>

            <FormField label="Gender" required>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className={selectClass}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </FormField>

            <FormField label="Weight" required error={errors.weight}>
              <input
                type="text"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                placeholder="e.g. 24 kg"
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField
            label="Pet Photo"
            hint="Choose a preset illustration, paste an image URL, or upload a photo."
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 rounded-2xl bg-cream-50 border border-cream-300">
              <img
                src={form.petPhoto}
                alt="Preview"
                className="w-20 h-20 rounded-2xl object-cover bg-white border border-cream-300 shrink-0"
              />
              <div className="flex-1 space-y-2.5 w-full">
                <div className="flex flex-wrap gap-2">
                  {PRESET_PET_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setForm({ ...form, petPhoto: img.url })}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        form.petPhoto === img.url
                          ? 'bg-sage-500 text-white border-sage-500'
                          : 'bg-white text-slate-600 border-cream-300 hover:bg-sage-50'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-sage-100 text-sage-800 hover:bg-sage-200 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={form.petPhoto}
                  onChange={(e) => setForm({ ...form, petPhoto: e.target.value })}
                  placeholder="Or paste image URL..."
                  className={inputClass}
                />
              </div>
            </div>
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
              {submitting ? 'Saving...' : editingPet ? 'Save Changes' : 'Create Pet Profile'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={Boolean(viewingPet)}
        onClose={() => setViewingPet(null)}
        title={viewingPet ? `${viewingPet.petName} — Pet Profile` : 'Pet Profile'}
        subtitle={viewingPet?.petId}
      >
        {viewingPet && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <img
                src={viewingPet.petPhoto}
                alt={viewingPet.petName}
                className="w-24 h-24 rounded-2xl object-cover bg-white border border-sage-200"
              />
              <div className="text-center sm:text-left">
                <span className="text-xs font-mono font-semibold text-sage-700">
                  {viewingPet.petId}
                </span>
                <h3 className="text-xl font-extrabold text-sage-900">
                  {viewingPet.petName}
                </h3>
                <p className="text-sm text-slate-600">
                  {viewingPet.petType} · {viewingPet.breed}
                </p>
                <p className="text-xs text-sage-800 font-semibold mt-1.5">
                  Owner:{' '}
                  {ownerById[viewingPet.ownerId]
                    ? `${ownerById[viewingPet.ownerId].ownerName} (${ownerById[viewingPet.ownerId].ownerCode})`
                    : 'Unassigned'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Age
                </span>
                <span className="text-sm font-bold text-slate-800">{viewingPet.age}</span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Gender
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {viewingPet.gender}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Weight
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {viewingPet.weight}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="font-bold uppercase text-slate-400 block">
                  Service Bookings
                </span>
                <span className="text-base font-extrabold text-sage-900 mt-0.5 block">
                  {bookings.filter((b) => b.petId === viewingPet.id).length}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="font-bold uppercase text-slate-400 block">
                  Veterinary Visits
                </span>
                <span className="text-base font-extrabold text-sage-900 mt-0.5 block">
                  {vetRecords.filter((v) => v.petId === viewingPet.id).length}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingPet)}
        onClose={() => setDeletingPet(null)}
        onConfirm={() => deletingPet && deletePet(deletingPet.id)}
        title="Delete Pet Profile"
        message={
          deletingPet
            ? `Are you sure you want to delete ${deletingPet.petName} (${deletingPet.petId})? Any bookings and veterinary records for this pet will also be removed.`
            : ''
        }
      />
    </div>
  );
}
