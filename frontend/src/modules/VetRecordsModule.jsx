import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Eye,
  Pencil,
  Pill,
  Stethoscope,
  Syringe,
  Trash2,
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import { FormField, inputClass, selectClass } from '../components/ui/FormField';

const EMPTY_FORM = {
  recordId: '',
  petId: '',
  doctorName: 'Dr. Elena Vance',
  appointmentDate: new Date().toISOString().slice(0, 10),
  diagnosis: '',
  prescription: '',
  vaccinationDetails: '',
  nextVisitDate: '',
};

export default function VetRecordsModule() {
  const {
    vetRecords,
    pets,
    petById,
    ownerById,
    getNextVetRecordId,
    addVetRecord,
    updateVetRecord,
    deleteVetRecord,
  } = usePetCare();

  const [search, setSearch] = useState('');
  const [petFilter, setPetFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vetRecords.filter((rec) => {
      const pet = petById[rec.petId];
      const owner = pet ? ownerById[pet.ownerId] : null;
      const matchesPet = petFilter === 'All' || rec.petId === petFilter;
      const matchesSearch =
        !q ||
        rec.doctorName.toLowerCase().includes(q) ||
        rec.diagnosis.toLowerCase().includes(q) ||
        rec.prescription.toLowerCase().includes(q) ||
        rec.vaccinationDetails.toLowerCase().includes(q) ||
        (pet && pet.petName.toLowerCase().includes(q)) ||
        (owner && owner.ownerName.toLowerCase().includes(q));
      return matchesPet && matchesSearch;
    });
  }, [vetRecords, petById, ownerById, search, petFilter]);

  const openAdd = () => {
    setEditingRecord(null);
    setForm({
      ...EMPTY_FORM,
      recordId: getNextVetRecordId(),
      petId: pets[0]?.id || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (rec) => {
    setEditingRecord(rec);
    setForm({
      recordId: rec.recordId || getNextVetRecordId(),
      petId: rec.petId,
      doctorName: rec.doctorName,
      appointmentDate: rec.appointmentDate,
      diagnosis: rec.diagnosis,
      prescription: rec.prescription,
      vaccinationDetails: rec.vaccinationDetails,
      nextVisitDate: rec.nextVisitDate,
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.petId) next.petId = 'Please select a Pet Name.';
    if (!form.doctorName.trim()) next.doctorName = 'Doctor Name is required.';
    if (!form.appointmentDate)
      next.appointmentDate = 'Appointment Date is required.';
    if (!form.diagnosis.trim()) next.diagnosis = 'Diagnosis is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = editingRecord
        ? await updateVetRecord(editingRecord.id, form)
        : await addVetRecord(form);
      if (ok) setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Veterinary & Vaccination Records"
        description="Track medical diagnoses, prescriptions, immunizations, and follow-up visit schedules."
        icon={Stethoscope}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search pet name, doctor, diagnosis, prescription, or vaccine..."
        primaryActionLabel="Add Vet Record"
        onPrimaryAction={openAdd}
        filters={
          <select
            value={petFilter}
            onChange={(e) => setPetFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
          >
            <option value="All">All Pets</option>
            {pets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.petName} ({p.petType})
              </option>
            ))}
          </select>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No veterinary records found"
          description="Log a checkup, diagnosis, prescription, or vaccination detail for a registered pet."
          actionLabel="Add Vet Record"
          onAction={openAdd}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-cream-300/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-50 border-b border-cream-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Pet Name</th>
                  <th className="py-3.5 px-4">Doctor Name</th>
                  <th className="py-3.5 px-4">Appointment Date</th>
                  <th className="py-3.5 px-4">Diagnosis & Rx</th>
                  <th className="py-3.5 px-4">Vaccination Details</th>
                  <th className="py-3.5 px-4">Next Visit Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70 text-sm">
                {filtered.map((rec) => {
                  const pet = petById[rec.petId];
                  const owner = pet ? ownerById[pet.ownerId] : null;
                  return (
                    <tr key={rec.id} className="hover:bg-sage-50/40 transition-colors">
                      <td className="py-3.5 px-5">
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
                            <div className="text-xs text-slate-400">
                              {owner ? owner.ownerName : '—'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-sage-900 text-xs">
                        {rec.doctorName}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sage-600" />
                          {rec.appointmentDate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs max-w-[230px]">
                        <div className="font-semibold text-slate-800 truncate">
                          {rec.diagnosis}
                        </div>
                        <div className="text-slate-500 truncate mt-0.5 flex items-center gap-1">
                          <Pill className="w-3 h-3 text-sage-600 shrink-0" />
                          {rec.prescription || 'No prescription'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs max-w-[200px]">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sage-50 text-sage-800 border border-sage-200 truncate max-w-full">
                          <Syringe className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {rec.vaccinationDetails || 'None'}
                          </span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-amberwarm-600">
                        {rec.nextVisitDate || '—'}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingRecord(rec)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(rec)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sky-700 hover:bg-sky-50"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingRecord(rec)}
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
        title={editingRecord ? 'Edit Veterinary Record' : 'Add Veterinary Record'}
        subtitle="Record clinical checkups, prescriptions, vaccinations, and next visit dates."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Pet Name" required error={errors.petId}>
              <select
                value={form.petId}
                onChange={(e) => setForm({ ...form, petId: e.target.value })}
                className={selectClass}
              >
                <option value="">-- Select Pet --</option>
                {pets.map((p) => {
                  const owner = ownerById[p.ownerId];
                  return (
                    <option key={p.id} value={p.id}>
                      {p.petName} ({p.petType}) — {owner ? owner.ownerName : 'No Owner'}
                    </option>
                  );
                })}
              </select>
            </FormField>

            <FormField label="Doctor Name" required error={errors.doctorName}>
              <input
                type="text"
                value={form.doctorName}
                onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
                placeholder="e.g. Dr. Elena Vance"
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Appointment Date"
              required
              error={errors.appointmentDate}
            >
              <input
                type="date"
                value={form.appointmentDate}
                onChange={(e) =>
                  setForm({ ...form, appointmentDate: e.target.value })
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Next Visit Date">
              <input
                type="date"
                value={form.nextVisitDate}
                onChange={(e) =>
                  setForm({ ...form, nextVisitDate: e.target.value })
                }
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label="Diagnosis" required error={errors.diagnosis}>
            <textarea
              rows={2}
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              placeholder="Examination findings and diagnosis..."
              className={inputClass}
            />
          </FormField>

          <FormField label="Prescription">
            <textarea
              rows={2}
              value={form.prescription}
              onChange={(e) => setForm({ ...form, prescription: e.target.value })}
              placeholder="Medication name, dosage, and duration..."
              className={inputClass}
            />
          </FormField>

          <FormField label="Vaccination Details">
            <input
              type="text"
              value={form.vaccinationDetails}
              onChange={(e) =>
                setForm({ ...form, vaccinationDetails: e.target.value })
              }
              placeholder="e.g. Rabies Booster (1-Year) — Batch #RB-882"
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
              {submitting ? 'Saving...' : editingRecord ? 'Save Changes' : 'Save Vet Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={Boolean(viewingRecord)}
        onClose={() => setViewingRecord(null)}
        title="Veterinary Health Record"
        subtitle={viewingRecord?.recordId}
      >
        {viewingRecord && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-sage-50 border border-sage-200">
              {petById[viewingRecord.petId] && (
                <img
                  src={petById[viewingRecord.petId].petPhoto}
                  alt={petById[viewingRecord.petId].petName}
                  className="w-16 h-16 rounded-2xl object-cover bg-white border border-sage-200"
                />
              )}
              <div>
                <h3 className="text-lg font-extrabold text-sage-900">
                  {petById[viewingRecord.petId]?.petName || 'Pet'}
                </h3>
                <p className="text-xs text-slate-600">
                  Attending Doctor: <strong>{viewingRecord.doctorName}</strong>
                </p>
                <p className="text-xs text-sage-700 mt-0.5">
                  Appointment: {viewingRecord.appointmentDate} · Next Visit:{' '}
                  {viewingRecord.nextVisitDate || 'Not scheduled'}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Diagnosis
                </span>
                <p className="text-slate-800 mt-0.5">{viewingRecord.diagnosis}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Prescription
                </span>
                <p className="text-slate-800 mt-0.5">
                  {viewingRecord.prescription || 'None prescribed'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
                <span className="text-[11px] font-bold uppercase text-sage-700 block">
                  Vaccination Details
                </span>
                <p className="text-sage-900 font-medium mt-0.5">
                  {viewingRecord.vaccinationDetails || 'No vaccination administered'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingRecord)}
        onClose={() => setDeletingRecord(null)}
        onConfirm={() => deletingRecord && deleteVetRecord(deletingRecord.id)}
        title="Delete Veterinary Record"
        message="Are you sure you want to delete this veterinary record? This cannot be undone."
      />
    </div>
  );
}
