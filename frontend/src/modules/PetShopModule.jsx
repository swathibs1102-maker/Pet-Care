import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Minus,
  PackagePlus,
  Pencil,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePetCare } from '../context/PetCareContext';
import {
  LOW_STOCK_THRESHOLD,
  PRESET_PRODUCT_IMAGES,
  PRODUCT_CATEGORIES,
} from '../data/seedData';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import { FormField, inputClass, selectClass } from '../components/ui/FormField';

const EMPTY_FORM = {
  productName: '',
  productImage: PRESET_PRODUCT_IMAGES[0].url,
  productCategory: PRODUCT_CATEGORIES[0],
  price: '19.99',
  stockAvailability: '15',
  productDescription: '',
};

export default function PetShopModule({ onRequestReorder }) {
  const {
    products,
    owners,
    cart,
    orders,
    ownerById,
    productById,
    addProduct,
    updateProduct,
    deleteProduct,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    checkoutCart,
  } = usePetCare();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOwnerId, setCheckoutOwnerId] = useState(owners[0]?.id || '');
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => {
    const prod = productById[item.productId];
    return sum + (prod ? prod.price * item.quantity : 0);
  }, 0);

  const getStockStatus = (stock) => {
    if (stock <= 0) return 'Out of Stock';
    if (stock <= LOW_STOCK_THRESHOLD) return 'Low Stock';
    return 'In Stock';
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        categoryFilter === 'All' || p.productCategory === categoryFilter;
      const matchesStock =
        stockFilter === 'All' ||
        (stockFilter === 'Low Stock' && p.stockAvailability <= LOW_STOCK_THRESHOLD) ||
        (stockFilter === 'In Stock' && p.stockAvailability > 0);
      const matchesSearch =
        !q ||
        p.productName.toLowerCase().includes(q) ||
        p.productCategory.toLowerCase().includes(q) ||
        p.productDescription.toLowerCase().includes(q);
      return matchesCat && matchesStock && matchesSearch;
    });
  }, [products, search, categoryFilter, stockFilter]);

  const openAdd = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setForm({
      productName: product.productName,
      productImage: product.productImage,
      productCategory: product.productCategory,
      price: String(product.price),
      stockAvailability: String(product.stockAvailability),
      productDescription: product.productDescription,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, productImage: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.productName.trim()) next.productName = 'Product Name is required.';
    if (form.price === '' || Number(form.price) <= 0) {
      next.price = 'Price must be greater than 0.';
    }
    if (
      form.stockAvailability === '' ||
      Number(form.stockAvailability) < 0 ||
      !Number.isInteger(Number(form.stockAvailability))
    ) {
      next.stockAvailability = 'Stock must be a whole number (0 or more).';
    }
    if (!form.productDescription.trim()) {
      next.productDescription = 'Product Description is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = editingProduct
        ? await updateProduct(editingProduct.id, form)
        : await addProduct(form);
      if (ok) setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckout = async () => {
    if (submitting || !checkoutOwnerId) return;
    setSubmitting(true);
    try {
      const ok = await checkoutCart(checkoutOwnerId);
      if (ok) setCartOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Pet Products Shop"
        description="Browse boutique pet food, toys, shampoos, soaps, grooming tools, and accessories."
        icon={ShoppingBag}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search products by name, category, or description..."
        primaryActionLabel="Add Product"
        onPrimaryAction={openAdd}
        secondaryActions={
          <button
            type="button"
            onClick={() => {
              if (!checkoutOwnerId && owners[0]) setCheckoutOwnerId(owners[0].id);
              setCartOpen(true);
            }}
            className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-sage-300 hover:bg-sage-50 text-sage-800 text-sm font-semibold shadow-sm transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            Cart
            {cartCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-sage-500 text-white text-xs font-bold">
                {cartCount}
              </span>
            )}
          </button>
        }
        filters={
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sage-400/50"
          >
            <option value="All">All Stock Levels</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock (&le; {LOW_STOCK_THRESHOLD})</option>
          </select>
        }
      />

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {['All', ...PRODUCT_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              categoryFilter === cat
                ? 'bg-sage-500 text-white border-sage-500 shadow-sm'
                : 'bg-white text-slate-600 border-cream-300 hover:bg-sage-50 hover:text-sage-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No products match your filter"
          description="Try selecting another product category or add a new pet shop item."
          actionLabel="Add Product"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const stockStatus = getStockStatus(product.stockAvailability);
            const isLow = product.stockAvailability <= LOW_STOCK_THRESHOLD;
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-cream-300/80 shadow-soft overflow-hidden flex flex-col hover:shadow-card transition-shadow"
              >
                <div className="relative h-52 bg-cream-100 overflow-hidden">
                  <img
                    src={product.productImage}
                    alt={product.productName}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-xs font-semibold text-sage-800 border border-cream-300">
                    {product.productCategory}
                  </span>
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={stockStatus} />
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-extrabold text-sage-900 leading-snug">
                      {product.productName}
                    </h3>
                    <span className="text-lg font-extrabold text-sage-700 shrink-0">
                      ${Number(product.price).toFixed(2)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-2 flex-1">
                    {product.productDescription}
                  </p>

                  <div className="flex items-center justify-between text-xs mt-4 pt-3 border-t border-cream-200">
                    <span
                      className={`font-semibold flex items-center gap-1 ${
                        isLow ? 'text-amberwarm-600' : 'text-slate-600'
                      }`}
                    >
                      {isLow && <AlertCircle className="w-3.5 h-3.5" />}
                      Stock: {product.stockAvailability} units
                    </span>
                    {isLow && onRequestReorder && (
                      <button
                        type="button"
                        onClick={() => onRequestReorder(product.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-sage-700 hover:text-sage-900"
                      >
                        <PackagePlus className="w-3.5 h-3.5" /> Reorder
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <button
                      type="button"
                      disabled={product.stockAvailability <= 0}
                      onClick={() => addToCart(product.id, 1)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition-colors shadow-sm"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      {product.stockAvailability <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewingProduct(product)}
                      className="p-2.5 rounded-xl bg-cream-50 border border-cream-300 text-slate-600 hover:text-sage-700 hover:bg-sage-50"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="p-2.5 rounded-xl bg-cream-50 border border-cream-300 text-slate-600 hover:text-sky-700 hover:bg-sky-50"
                      title="Edit Product"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingProduct(product)}
                      className="p-2.5 rounded-xl bg-cream-50 border border-cream-300 text-slate-600 hover:text-rose-700 hover:bg-rose-50"
                      title="Delete Product"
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

      {/* Recent Shop Orders */}
      {orders && orders.length > 0 && (
        <div className="mt-8 bg-white rounded-2xl border border-cream-300/80 shadow-soft p-5">
          <h3 className="text-sm font-extrabold text-sage-900 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-sage-600" />
            Recent Shop Purchases ({orders.length})
          </h3>
          <div className="divide-y divide-cream-200 text-xs">
            {orders.slice(0, 5).map((ord) => (
              <div
                key={ord.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono font-bold text-sage-700 mr-2">
                    {ord.orderId}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {ownerById[ord.ownerId]?.ownerName || 'Customer'}
                  </span>
                  <span className="text-slate-500 ml-2">
                    ({ord.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')})
                  </span>
                </div>
                <div className="font-bold text-sage-900">
                  ${ord.total.toFixed(2)} · <span className="text-slate-400">{ord.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingProduct ? 'Edit Pet Product' : 'Add New Pet Product'}
        subtitle="Manage product pricing, category, stock availability, and image."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Product Name" required error={errors.productName}>
              <input
                type="text"
                value={form.productName}
                onChange={(e) => setForm({ ...form, productName: e.target.value })}
                placeholder="e.g. Organic Salmon Kibble"
                className={inputClass}
              />
            </FormField>

            <FormField label="Product Category" required>
              <select
                value={form.productCategory}
                onChange={(e) =>
                  setForm({ ...form, productCategory: e.target.value })
                }
                className={selectClass}
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Price ($)" required error={errors.price}>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={inputClass}
              />
            </FormField>

            <FormField
              label="Stock Availability (Units)"
              required
              error={errors.stockAvailability}
            >
              <input
                type="number"
                min="0"
                step="1"
                value={form.stockAvailability}
                onChange={(e) =>
                  setForm({ ...form, stockAvailability: e.target.value })
                }
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField
            label="Product Description"
            required
            error={errors.productDescription}
          >
            <textarea
              rows={3}
              value={form.productDescription}
              onChange={(e) =>
                setForm({ ...form, productDescription: e.target.value })
              }
              placeholder="Describe ingredients, benefits, and sizing..."
              className={inputClass}
            />
          </FormField>

          <FormField label="Product Image">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 rounded-2xl bg-cream-50 border border-cream-300">
              <img
                src={form.productImage}
                alt="Preview"
                className="w-20 h-20 rounded-2xl object-cover bg-white border border-cream-300 shrink-0"
              />
              <div className="flex-1 space-y-2.5 w-full">
                <div className="flex flex-wrap gap-2">
                  {PRESET_PRODUCT_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setForm({ ...form, productImage: img.url })}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        form.productImage === img.url
                          ? 'bg-sage-500 text-white border-sage-500'
                          : 'bg-white text-slate-600 border-cream-300 hover:bg-sage-50'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-sage-100 text-sage-800 hover:bg-sage-200 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={form.productImage}
                  onChange={(e) => setForm({ ...form, productImage: e.target.value })}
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
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 bg-cream-100 hover:bg-cream-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-sage-500 hover:bg-sage-600 disabled:opacity-60 shadow-sm"
            >
              {submitting ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Product Modal */}
      <Modal
        isOpen={Boolean(viewingProduct)}
        onClose={() => setViewingProduct(null)}
        title="Product Details"
      >
        {viewingProduct && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center p-4 rounded-2xl bg-cream-50 border border-cream-200">
              <img
                src={viewingProduct.productImage}
                alt={viewingProduct.productName}
                className="w-28 h-28 rounded-2xl object-cover bg-white border border-cream-300"
              />
              <div>
                <span className="text-xs font-semibold text-sage-700 bg-sage-100 px-2.5 py-0.5 rounded-full">
                  {viewingProduct.productCategory}
                </span>
                <h3 className="text-lg font-extrabold text-sage-900 mt-1.5">
                  {viewingProduct.productName}
                </h3>
                <p className="text-xl font-extrabold text-sage-700 mt-1">
                  ${Number(viewingProduct.price).toFixed(2)}
                </p>
                <div className="mt-2">
                  <StatusBadge
                    status={getStockStatus(viewingProduct.stockAvailability)}
                  />
                  <span className="text-xs text-slate-500 ml-2">
                    ({viewingProduct.stockAvailability} available)
                  </span>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {viewingProduct.productDescription}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-cream-200">
              {onRequestReorder && (
                <button
                  type="button"
                  onClick={() => {
                    const pid = viewingProduct.id;
                    setViewingProduct(null);
                    onRequestReorder(pid);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-sage-800 bg-sage-100 hover:bg-sage-200"
                >
                  Request Reorder
                </button>
              )}
              <button
                type="button"
                disabled={viewingProduct.stockAvailability <= 0}
                onClick={() => {
                  addToCart(viewingProduct.id, 1);
                  setViewingProduct(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-sage-500 hover:bg-sage-600 disabled:bg-slate-200"
              >
                Add to Cart
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Shopping Cart & Checkout Modal */}
      <Modal
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        title="Pet Shop Cart"
        subtitle="Select the purchasing Pet Owner and complete checkout to update stock."
      >
        {cart.length === 0 ? (
          <div className="text-center py-8">
            <ShoppingCart className="w-10 h-10 text-sage-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">Your cart is empty</p>
            <p className="text-xs text-slate-400 mt-1">
              Add pet products from the shop catalog to place an order.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="divide-y divide-cream-200 max-h-64 overflow-y-auto">
              {cart.map((item) => {
                const product = productById[item.productId];
                if (!product) return null;
                return (
                  <div
                    key={item.productId}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={product.productImage}
                        alt={product.productName}
                        className="w-12 h-12 rounded-xl object-cover bg-cream-100"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">
                          {product.productName}
                        </p>
                        <p className="text-xs text-slate-500">
                          ${Number(product.price).toFixed(2)} each
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity - 1)
                        }
                        className="w-7 h-7 rounded-lg bg-cream-100 hover:bg-cream-200 flex items-center justify-center text-slate-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-bold w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity + 1)
                        }
                        className="w-7 h-7 rounded-lg bg-cream-100 hover:bg-cream-200 flex items-center justify-center text-slate-700"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg ml-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <FormField label="Pet Owner (Buyer)" required>
              <select
                value={checkoutOwnerId}
                onChange={(e) => setCheckoutOwnerId(e.target.value)}
                className={selectClass}
              >
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.ownerName} ({o.ownerCode})
                  </option>
                ))}
              </select>
            </FormField>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <span className="text-sm font-semibold text-sage-900">Order Total</span>
              <span className="text-xl font-extrabold text-sage-900">
                ${cartTotal.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 bg-cream-100 hover:bg-cream-200"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                disabled={submitting || !checkoutOwnerId}
                onClick={handleCheckout}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-sage-500 hover:bg-sage-600 disabled:opacity-60 shadow-sm"
              >
                {submitting ? 'Processing...' : 'Complete Purchase'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => deletingProduct && deleteProduct(deletingProduct.id)}
        title="Delete Product"
        message={
          deletingProduct
            ? `Remove "${deletingProduct.productName}" from the Pet Products Shop?`
            : ''
        }
      />
    </div>
  );
}
