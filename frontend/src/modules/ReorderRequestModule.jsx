import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Eye,
  PackageCheck,
  PackagePlus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import { REORDER_STATUSES } from '../data/seedData';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import { FormField, inputClass, selectClass } from '../components/ui/FormField';

const EMPTY_FORM = {
  reorderId: '',
  ownerId: '',
  productId: '',
  quantity: '2',
  requestDate: new Date().toISOString().slice(0, 10),
  requestStatus: 'Pending',
  notes: '',
};

export default function ReorderRequestModule() {
  const {
    reorders,
    owners,
    products,
    ownerById,
    productById,
    prefillReorderProductId,
    setPrefillReorderProductId,
    getNextReorderId,
    addReorder,
    updateReorder,
    deleteReorder,
  } = usePetCare();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingReorder, setEditingReorder] = useState(null);
  const [viewingReorder, setViewingReorder] = useState(null);
  const [deletingReorder, setDeletingReorder] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Auto-open pre-filled modal when redirected from Low Stock / Shop
  useEffect(() => {
    if (prefillReorderProductId) {
      setEditingReorder(null);
      setForm({
        ...EMPTY_FORM,
        reorderId: getNextReorderId(),
        ownerId: owners[0]?.id || '',
        productId: prefillReorderProductId,
        quantity: '5',
      });
      setErrors({});
      setFormOpen(true);
      setPrefillReorderProductId(null);
    }
  }, [prefillReorderProductId, owners, getNextReorderId, setPrefillReorderProductId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reorders.filter((r) => {
      const owner = ownerById[r.ownerId];
      const product = productById[r.productId];
      const matchesStatus =
        statusFilter === 'All' || r.requestStatus === statusFilter;
      const matchesSearch =
        !q ||
        r.reorderId.toLowerCase().includes(q) ||
        (owner && owner.ownerName.toLowerCase().includes(q)) ||
        (product && product.productName.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [reorders, ownerById, productById, search, statusFilter]);

  const openAdd = () => {
    setEditingReorder(null);
    setForm({
      ...EMPTY_FORM,
      reorderId: getNextReorderId(),
      ownerId: owners[0]?.id || '',
      productId: products[0]?.id || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (ro) => {
    setEditingReorder(ro);
    setForm({
      reorderId: ro.reorderId,
      ownerId: ro.ownerId,
      productId: ro.productId,
      quantity: String(ro.quantity),
      requestDate: ro.requestDate,
      requestStatus: ro.requestStatus,
      notes: ro.notes || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.reorderId.trim()) next.reorderId = 'Reorder ID is required.';
    if (!form.ownerId) next.ownerId = 'Please select an Owner Name.';
    if (!form.productId) next.productId = 'Please select a Product Name.';
    if (!form.quantity || Number(form.quantity) < 1) {
      next.quantity = 'Quantity must be at least 1.';
    }
    if (!form.requestDate) next.requestDate = 'Request Date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = editingReorder
        ? await updateReorder(editingReorder.id, form)
        : await addReorder(form);
      if (ok) setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Product Reorder Requests"
        description="Submit and track product restock & owner reorder requests. Marking a request Received replenishes shop stock."
        icon={PackagePlus}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by Reorder ID, owner name, or product name..."
        primaryActionLabel="New Reorder Request"
        onPrimaryAction={openAdd}
        filters={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
          >
            <option value="All">All Statuses</option>
            {REORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={PackagePlus}
          title="No reorder requests found"
          description="Submit a product reorder request to replenish low-stock items or fulfill owner requests."
          actionLabel="New Reorder Request"
          onAction={openAdd}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-cream-300/80 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-50 border-b border-cream-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Reorder ID</th>
                  <th className="py-3.5 px-4">Owner Name</th>
                  <th className="py-3.5 px-4">Product Name</th>
                  <th className="py-3.5 px-4">Quantity</th>
                  <th className="py-3.5 px-4">Request Date</th>
                  <th className="py-3.5 px-4">Request Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200/70 text-sm">
                {filtered.map((ro) => {
                  const owner = ownerById[ro.ownerId];
                  const product = productById[ro.productId];
                  return (
                    <tr key={ro.id} className="hover:bg-sage-50/40 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-sage-700">
                        <span className="px-2.5 py-1 rounded-lg bg-sage-50 border border-sage-200">
                          {ro.reorderId}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {owner ? owner.ownerName : 'Unknown Owner'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          {product && (
                            <img
                              src={product.productImage}
                              alt={product.productName}
                              className="w-9 h-9 rounded-xl object-cover bg-cream-100 border border-cream-200"
                            />
                          )}
                          <div>
                            <div className="font-semibold text-slate-800">
                              {product ? product.productName : 'Unknown Product'}
                            </div>
                            {product && (
                              <div className="text-xs text-slate-400">
                                Current Stock: {product.stockAvailability}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-sage-900">
                        {ro.quantity} units
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sage-600" />
                          {ro.requestDate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={ro.requestStatus} />
                          {ro.restocked && (
                            <span className="text-[11px] font-semibold text-sage-700 inline-flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> Restocked
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          {ro.requestStatus !== 'Received' &&
                            ro.requestStatus !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateReorder(ro.id, { requestStatus: 'Received' })
                                }
                                className="p-2 rounded-xl text-sage-600 hover:bg-sage-50"
                                title="Mark Received & Restock"
                              >
                                <PackageCheck className="w-4 h-4" />
                              </button>
                            )}
                          <button
                            type="button"
                            onClick={() => setViewingReorder(ro)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(ro)}
                            className="p-2 rounded-xl text-slate-500 hover:text-sky-700 hover:bg-sky-50"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingReorder(ro)}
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
        title={editingReorder ? 'Edit Reorder Request' : 'Submit Product Reorder Request'}
        subtitle="Link a pet owner and product. Setting status to Received updates product inventory."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Reorder ID" required error={errors.reorderId}>
              <input
                type="text"
                value={form.reorderId}
                onChange={(e) => setForm({ ...form, reorderId: e.target.value })}
                className={inputClass}
              />
            </FormField>

            <FormField label="Request Status" required>
              <select
                value={form.requestStatus}
                onChange={(e) => setForm({ ...form, requestStatus: e.target.value })}
                className={selectClass}
              >
                {REORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Owner Name" required error={errors.ownerId}>
            <select
              value={form.ownerId}
              onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
              className={selectClass}
            >
              <option value="">-- Select Owner --</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.ownerName} ({o.ownerCode})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Product Name" required error={errors.productId}>
            <select
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className={selectClass}
            >
              <option value="">-- Select Product --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.productName} (Stock: {p.stockAvailability})
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Quantity" required error={errors.quantity}>
              <input
                type="number"
                min="1"
                step="1"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className={inputClass}
              />
            </FormField>

            <FormField label="Request Date" required error={errors.requestDate}>
              <input
                type="date"
                value={form.requestDate}
                onChange={(e) => setForm({ ...form, requestDate: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label="Notes">
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional delivery or batch notes..."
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
              {submitting ? 'Saving...' : editingReorder ? 'Save Changes' : 'Submit Reorder'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={Boolean(viewingReorder)}
        onClose={() => setViewingReorder(null)}
        title="Reorder Request Details"
        subtitle={viewingReorder?.reorderId}
      >
        {viewingReorder && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <div>
                <span className="text-xs font-mono font-bold text-sage-700">
                  {viewingReorder.reorderId}
                </span>
                <h3 className="text-base font-extrabold text-sage-900">
                  {productById[viewingReorder.productId]?.productName || 'Product'}
                </h3>
              </div>
              <StatusBadge status={viewingReorder.requestStatus} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Owner Name
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {ownerById[viewingReorder.ownerId]?.ownerName || '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Quantity
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {viewingReorder.quantity} units
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Request Date
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {viewingReorder.requestDate}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Inventory Sync
                </span>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {viewingReorder.restocked ? 'Restocked to Shop' : 'Awaiting Receipt'}
                </p>
              </div>
            </div>

            {viewingReorder.notes && (
              <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200 text-sm">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">
                  Notes
                </span>
                <p className="text-slate-700 mt-1">{viewingReorder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingReorder)}
        onClose={() => setDeletingReorder(null)}
        onConfirm={() => deletingReorder && deleteReorder(deletingReorder.id)}
        title="Delete Reorder Request"
        message={
          deletingReorder
            ? `Delete reorder request ${deletingReorder.reorderId}?`
            : ''
        }
      />
    </div>
  );
}
