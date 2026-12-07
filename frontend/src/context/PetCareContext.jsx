import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { LOW_STOCK_THRESHOLD } from '../data/seedData';

const PetCareContext = createContext(null);

function nextCode(items, field, prefix, startNumber) {
  let maxNum = startNumber - 1;
  items.forEach((item) => {
    const val = String(item[field] || '');
    const match = val.match(/(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  });
  return `${prefix}-${maxNum + 1}`;
}

const EMPTY_STATE = {
  owners: [],
  pets: [],
  serviceCategories: [],
  bookings: [],
  products: [],
  reorders: [],
  vetRecords: [],
  orders: [],
  storageMode: 'connecting',
};

export function PetCareProvider({ children }) {
  const [data, setData] = useState(EMPTY_STATE);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);
  const [prefillReorderProductId, setPrefillReorderProductId] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadAll = async () => {
    try {
      setLoading(true);
      const payload = await api.bootstrap();
      setData(payload);
    } catch (err) {
      showToast(`Backend connection error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Lookup maps for O(1) resolution across modules
  const ownerById = useMemo(
    () => Object.fromEntries(data.owners.map((o) => [o.id, o])),
    [data.owners]
  );
  const petById = useMemo(
    () => Object.fromEntries(data.pets.map((p) => [p.id, p])),
    [data.pets]
  );
  const categoryById = useMemo(
    () => Object.fromEntries(data.serviceCategories.map((c) => [c.id, c])),
    [data.serviceCategories]
  );
  const productById = useMemo(
    () => Object.fromEntries(data.products.map((p) => [p.id, p])),
    [data.products]
  );

  // Dashboard computed metrics
  const metrics = useMemo(() => {
    const totalOwners = data.owners.length;
    const totalPets = data.pets.length;
    const totalBookings = data.bookings.length;
    const pendingBookings = data.bookings.filter((b) => b.bookingStatus === 'Pending').length;
    const totalProducts = data.products.length;
    const lowStockProducts = data.products.filter(
      (p) => Number(p.stockAvailability) <= LOW_STOCK_THRESHOLD
    ).length;

    return {
      totalOwners,
      totalPets,
      totalBookings,
      pendingBookings,
      totalProducts,
      lowStockProducts,
    };
  }, [data]);

  // Next auto-generated human codes
  const getNextOwnerCode = () => nextCode(data.owners, 'ownerCode', 'OWN', 1001);
  const getNextPetId = () => nextCode(data.pets, 'petId', 'PET', 2001);
  const getNextBookingId = () => nextCode(data.bookings, 'bookingId', 'BK', 3001);
  const getNextReorderId = () => nextCode(data.reorders, 'reorderId', 'RO', 4001);
  const getNextVetRecordId = () => nextCode(data.vetRecords, 'recordId', 'VET', 5001);

  // Pet Owners CRUD
  const addOwner = async (owner) => {
    try {
      const created = await api.createOwner({
        ...owner,
        ownerCode: owner.ownerCode || getNextOwnerCode(),
      });
      setData((prev) => ({ ...prev, owners: [created, ...prev.owners] }));
      showToast(`Added owner ${created.ownerName} (${created.ownerCode})`);
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateOwner = async (id, updates) => {
    try {
      const updated = await api.updateOwner(id, updates);
      setData((prev) => ({
        ...prev,
        owners: prev.owners.map((o) => (o.id === id ? updated : o)),
      }));
      showToast('Pet owner details updated');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteOwner = async (id) => {
    try {
      const owner = ownerById[id];
      const linkedPets = data.pets.filter((p) => p.ownerId === id).map((p) => p.id);
      await api.deleteOwner(id);
      setData((prev) => ({
        ...prev,
        owners: prev.owners.filter((o) => o.id !== id),
        pets: prev.pets.filter((p) => p.ownerId !== id),
        bookings: prev.bookings.filter((b) => b.ownerId !== id && !linkedPets.includes(b.petId)),
        reorders: prev.reorders.filter((r) => r.ownerId !== id),
        vetRecords: prev.vetRecords.filter((v) => !linkedPets.includes(v.petId)),
      }));
      showToast(`Removed owner ${owner?.ownerName || ''} and linked records`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Pets CRUD
  const addPet = async (pet) => {
    try {
      const created = await api.createPet({
        ...pet,
        petId: pet.petId || getNextPetId(),
      });
      setData((prev) => ({ ...prev, pets: [created, ...prev.pets] }));
      showToast(`Registered pet ${created.petName} (${created.petId})`);
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updatePet = async (id, updates) => {
    try {
      const updated = await api.updatePet(id, updates);
      setData((prev) => ({
        ...prev,
        pets: prev.pets.map((p) => (p.id === id ? updated : p)),
      }));
      showToast('Pet profile updated');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deletePet = async (id) => {
    try {
      const pet = petById[id];
      await api.deletePet(id);
      setData((prev) => ({
        ...prev,
        pets: prev.pets.filter((p) => p.id !== id),
        bookings: prev.bookings.filter((b) => b.petId !== id),
        vetRecords: prev.vetRecords.filter((v) => v.petId !== id),
      }));
      showToast(`Deleted pet profile ${pet?.petName || ''}`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Service Categories CRUD
  const addServiceCategory = async (category) => {
    try {
      const created = await api.createServiceCategory(category);
      setData((prev) => ({
        ...prev,
        serviceCategories: [created, ...prev.serviceCategories],
      }));
      showToast(`Created category "${created.categoryName}"`);
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateServiceCategory = async (id, updates) => {
    try {
      const updated = await api.updateServiceCategory(id, updates);
      setData((prev) => ({
        ...prev,
        serviceCategories: prev.serviceCategories.map((c) => (c.id === id ? updated : c)),
      }));
      showToast('Service category updated');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteServiceCategory = async (id) => {
    try {
      const cat = categoryById[id];
      await api.deleteServiceCategory(id);
      setData((prev) => ({
        ...prev,
        serviceCategories: prev.serviceCategories.filter((c) => c.id !== id),
      }));
      showToast(`Deleted category "${cat?.categoryName || ''}"`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Service Bookings CRUD
  const addBooking = async (booking) => {
    try {
      const created = await api.createBooking({
        ...booking,
        bookingId: booking.bookingId || getNextBookingId(),
      });
      setData((prev) => ({ ...prev, bookings: [created, ...prev.bookings] }));
      showToast(`Booked service (${created.bookingId})`);
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateBooking = async (id, updates) => {
    try {
      const updated = await api.updateBooking(id, updates);
      setData((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === id ? updated : b)),
      }));
      showToast('Service booking updated');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteBooking = async (id) => {
    try {
      await api.deleteBooking(id);
      setData((prev) => ({
        ...prev,
        bookings: prev.bookings.filter((b) => b.id !== id),
      }));
      showToast('Booking deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Products CRUD
  const addProduct = async (product) => {
    try {
      const created = await api.createProduct(product);
      setData((prev) => ({ ...prev, products: [created, ...prev.products] }));
      showToast(`Added product "${created.productName}"`);
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateProduct = async (id, updates) => {
    try {
      const updated = await api.updateProduct(id, updates);
      setData((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === id ? updated : p)),
      }));
      showToast('Product details updated');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.deleteProduct(id);
      setData((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        reorders: prev.reorders.filter((r) => r.productId !== id),
      }));
      setCart((prev) => prev.filter((item) => item.productId !== id));
      showToast('Product removed from shop', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Cart & Checkout Actions
  const addToCart = (productId, qty = 1) => {
    const product = productById[productId];
    if (!product || product.stockAvailability <= 0) {
      showToast('This product is currently out of stock', 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      const currentQty = existing ? existing.quantity : 0;
      if (currentQty + qty > product.stockAvailability) {
        showToast(`Only ${product.stockAvailability} unit(s) available in stock`, 'error');
        return prev;
      }
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { productId, quantity: qty }];
    });
    showToast(`Added ${product.productName} to cart`);
  };

  const updateCartQuantity = (productId, quantity) => {
    const product = productById[productId];
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    if (product && quantity > product.stockAvailability) {
      showToast(`Only ${product.stockAvailability} unit(s) available`, 'error');
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const checkoutCart = async (ownerId) => {
    if (cart.length === 0) return false;
    try {
      const { order, products: updatedProducts } = await api.checkoutOrder({
        ownerId,
        items: cart,
      });
      setData((prev) => ({
        ...prev,
        products: updatedProducts,
        orders: [order, ...(prev.orders || [])],
      }));
      setCart([]);
      const ownerName = ownerById[ownerId]?.ownerName || 'Customer';
      showToast(`Order ${order.orderId} confirmed for ${ownerName}!`);
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  // Reorder Requests CRUD
  const addReorder = async (reorder) => {
    try {
      const { reorder: created, updatedProduct } = await api.createReorder({
        ...reorder,
        reorderId: reorder.reorderId || getNextReorderId(),
      });
      setData((prev) => ({
        ...prev,
        reorders: [created, ...prev.reorders],
        products: updatedProduct
          ? prev.products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
          : prev.products,
      }));
      showToast(
        created.restocked
          ? `Reorder ${created.reorderId} received & stock updated (+${created.quantity})`
          : `Submitted reorder request ${created.reorderId}`
      );
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateReorder = async (id, updates) => {
    try {
      const { reorder: updated, updatedProduct, restockedNow } = await api.updateReorder(
        id,
        updates
      );
      setData((prev) => ({
        ...prev,
        reorders: prev.reorders.map((r) => (r.id === id ? updated : r)),
        products: updatedProduct
          ? prev.products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
          : prev.products,
      }));
      showToast(
        restockedNow
          ? `Reorder marked Received & stock replenished (+${updated.quantity})`
          : 'Reorder request updated'
      );
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteReorder = async (id) => {
    try {
      await api.deleteReorder(id);
      setData((prev) => ({
        ...prev,
        reorders: prev.reorders.filter((r) => r.id !== id),
      }));
      showToast('Reorder request deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Veterinary Records CRUD
  const addVetRecord = async (recordData) => {
    try {
      const created = await api.createVetRecord({
        ...recordData,
        recordId: recordData.recordId || getNextVetRecordId(),
      });
      setData((prev) => ({ ...prev, vetRecords: [created, ...prev.vetRecords] }));
      showToast(`Saved veterinary record (${created.recordId})`);
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const updateVetRecord = async (id, updates) => {
    try {
      const updated = await api.updateVetRecord(id, updates);
      setData((prev) => ({
        ...prev,
        vetRecords: prev.vetRecords.map((v) => (v.id === id ? updated : v)),
      }));
      showToast('Veterinary record updated');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const deleteVetRecord = async (id) => {
    try {
      await api.deleteVetRecord(id);
      setData((prev) => ({
        ...prev,
        vetRecords: prev.vetRecords.filter((v) => v.id !== id),
      }));
      showToast('Veterinary record deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const resetDemoData = async () => {
    try {
      const fresh = await api.resetSeed();
      setData(fresh);
      setCart([]);
      showToast('Demo data restored in backend database', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const value = {
    ...data,
    loading,
    cart,
    toast,
    metrics,
    ownerById,
    petById,
    categoryById,
    productById,
    prefillReorderProductId,
    setPrefillReorderProductId,
    getNextOwnerCode,
    getNextPetId,
    getNextBookingId,
    getNextReorderId,
    getNextVetRecordId,
    addOwner,
    updateOwner,
    deleteOwner,
    addPet,
    updatePet,
    deletePet,
    addServiceCategory,
    updateServiceCategory,
    deleteServiceCategory,
    addBooking,
    updateBooking,
    deleteBooking,
    addProduct,
    updateProduct,
    deleteProduct,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    checkoutCart,
    addReorder,
    updateReorder,
    deleteReorder,
    addVetRecord,
    updateVetRecord,
    deleteVetRecord,
    resetDemoData,
    showToast,
  };

  return <PetCareContext.Provider value={value}>{children}</PetCareContext.Provider>;
}

export function usePetCare() {
  const ctx = useContext(PetCareContext);
  if (!ctx) throw new Error('usePetCare must be used inside PetCareProvider');
  return ctx;
}
