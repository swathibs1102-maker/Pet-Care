import express from 'express';
import { getStorageMode } from '../config/db.js';
import * as repo from '../data/repository.js';

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Sanchu PetCare API',
    storageMode: getStorageMode(),
    timestamp: new Date().toISOString(),
  });
});

router.get(
  '/bootstrap',
  asyncHandler(async (req, res) => {
    const data = await repo.getBootstrapData();
    res.json(data);
  })
);

router.post(
  '/seed/reset',
  asyncHandler(async (req, res) => {
    const data = await repo.resetDatabaseToSeed();
    res.json(data);
  })
);

// Owners
router.get(
  '/owners',
  asyncHandler(async (req, res) => {
    res.json(await repo.listOwners());
  })
);

router.get(
  '/owners/:id',
  asyncHandler(async (req, res) => {
    const owner = await repo.getOwnerById(req.params.id);
    if (!owner) return res.status(404).json({ error: 'Owner not found' });
    res.json(owner);
  })
);

router.post(
  '/owners',
  asyncHandler(async (req, res) => {
    const owner = await repo.createOwner(req.body);
    res.status(201).json(owner);
  })
);

router.put(
  '/owners/:id',
  asyncHandler(async (req, res) => {
    const owner = await repo.updateOwnerById(req.params.id, req.body);
    if (!owner) return res.status(404).json({ error: 'Owner not found' });
    res.json(owner);
  })
);

router.patch(
  '/owners/:id',
  asyncHandler(async (req, res) => {
    const owner = await repo.updateOwnerById(req.params.id, req.body);
    if (!owner) return res.status(404).json({ error: 'Owner not found' });
    res.json(owner);
  })
);

router.delete(
  '/owners/:id',
  asyncHandler(async (req, res) => {
    const ok = await repo.deleteOwnerById(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Owner not found' });
    res.json({ ok: true });
  })
);

// Pets
router.get(
  '/pets',
  asyncHandler(async (req, res) => {
    res.json(await repo.listPets());
  })
);

router.get(
  '/pets/:id',
  asyncHandler(async (req, res) => {
    const pet = await repo.getPetById(req.params.id);
    if (!pet) return res.status(404).json({ error: 'Pet not found' });
    res.json(pet);
  })
);

router.post(
  '/pets',
  asyncHandler(async (req, res) => {
    const pet = await repo.createPet(req.body);
    res.status(201).json(pet);
  })
);

router.put(
  '/pets/:id',
  asyncHandler(async (req, res) => {
    const pet = await repo.updatePetById(req.params.id, req.body);
    if (!pet) return res.status(404).json({ error: 'Pet not found' });
    res.json(pet);
  })
);

router.patch(
  '/pets/:id',
  asyncHandler(async (req, res) => {
    const pet = await repo.updatePetById(req.params.id, req.body);
    if (!pet) return res.status(404).json({ error: 'Pet not found' });
    res.json(pet);
  })
);

router.delete(
  '/pets/:id',
  asyncHandler(async (req, res) => {
    const ok = await repo.deletePetById(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Pet not found' });
    res.json({ ok: true });
  })
);

// Service Categories
router.get(
  '/service-categories',
  asyncHandler(async (req, res) => {
    res.json(await repo.listServiceCategories());
  })
);

router.get(
  '/service-categories/:id',
  asyncHandler(async (req, res) => {
    const category = await repo.getServiceCategoryById(req.params.id);
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json(category);
  })
);

router.post(
  '/service-categories',
  asyncHandler(async (req, res) => {
    const category = await repo.createServiceCategory(req.body);
    res.status(201).json(category);
  })
);

router.put(
  '/service-categories/:id',
  asyncHandler(async (req, res) => {
    const category = await repo.updateServiceCategoryById(req.params.id, req.body);
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json(category);
  })
);

router.patch(
  '/service-categories/:id',
  asyncHandler(async (req, res) => {
    const category = await repo.updateServiceCategoryById(req.params.id, req.body);
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json(category);
  })
);

router.delete(
  '/service-categories/:id',
  asyncHandler(async (req, res) => {
    const ok = await repo.deleteServiceCategoryById(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Category not found' });
    res.json({ ok: true });
  })
);

// Service Bookings
router.get(
  '/bookings',
  asyncHandler(async (req, res) => {
    res.json(await repo.listBookings());
  })
);

router.get(
  '/bookings/:id',
  asyncHandler(async (req, res) => {
    const booking = await repo.getBookingById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  })
);

router.post(
  '/bookings',
  asyncHandler(async (req, res) => {
    const booking = await repo.createBooking(req.body);
    res.status(201).json(booking);
  })
);

router.put(
  '/bookings/:id',
  asyncHandler(async (req, res) => {
    const booking = await repo.updateBookingById(req.params.id, req.body);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  })
);

router.patch(
  '/bookings/:id',
  asyncHandler(async (req, res) => {
    const booking = await repo.updateBookingById(req.params.id, req.body);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  })
);

router.delete(
  '/bookings/:id',
  asyncHandler(async (req, res) => {
    const ok = await repo.deleteBookingById(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Booking not found' });
    res.json({ ok: true });
  })
);

// Products
router.get(
  '/products',
  asyncHandler(async (req, res) => {
    res.json(await repo.listProducts());
  })
);

router.get(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const product = await repo.getProductById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  })
);

router.post(
  '/products',
  asyncHandler(async (req, res) => {
    const product = await repo.createProduct(req.body);
    res.status(201).json(product);
  })
);

router.put(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const product = await repo.updateProductById(req.params.id, req.body);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  })
);

router.patch(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const product = await repo.updateProductById(req.params.id, req.body);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  })
);

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const ok = await repo.deleteProductById(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Product not found' });
    res.json({ ok: true });
  })
);

// Orders & Checkout
router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    res.json(await repo.listOrders());
  })
);

router.post(
  '/orders/checkout',
  asyncHandler(async (req, res) => {
    const result = await repo.checkoutOrder(req.body);
    res.status(201).json(result);
  })
);

// Reorder Requests
router.get(
  '/reorders',
  asyncHandler(async (req, res) => {
    res.json(await repo.listReorders());
  })
);

router.get(
  '/reorders/:id',
  asyncHandler(async (req, res) => {
    const reorder = await repo.getReorderById(req.params.id);
    if (!reorder) return res.status(404).json({ error: 'Reorder not found' });
    res.json(reorder);
  })
);

router.post(
  '/reorders',
  asyncHandler(async (req, res) => {
    const result = await repo.createReorder(req.body);
    res.status(201).json(result);
  })
);

router.put(
  '/reorders/:id',
  asyncHandler(async (req, res) => {
    const result = await repo.updateReorderById(req.params.id, req.body);
    if (!result) return res.status(404).json({ error: 'Reorder not found' });
    res.json(result);
  })
);

router.patch(
  '/reorders/:id',
  asyncHandler(async (req, res) => {
    const result = await repo.updateReorderById(req.params.id, req.body);
    if (!result) return res.status(404).json({ error: 'Reorder not found' });
    res.json(result);
  })
);

router.delete(
  '/reorders/:id',
  asyncHandler(async (req, res) => {
    const ok = await repo.deleteReorderById(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Reorder not found' });
    res.json({ ok: true });
  })
);

// Veterinary Records
router.get(
  '/vet-records',
  asyncHandler(async (req, res) => {
    res.json(await repo.listVetRecords());
  })
);

router.get(
  '/vet-records/:id',
  asyncHandler(async (req, res) => {
    const record = await repo.getVetRecordById(req.params.id);
    if (!record) return res.status(404).json({ error: 'Vet record not found' });
    res.json(record);
  })
);

router.post(
  '/vet-records',
  asyncHandler(async (req, res) => {
    const record = await repo.createVetRecord(req.body);
    res.status(201).json(record);
  })
);

router.put(
  '/vet-records/:id',
  asyncHandler(async (req, res) => {
    const record = await repo.updateVetRecordById(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Vet record not found' });
    res.json(record);
  })
);

router.patch(
  '/vet-records/:id',
  asyncHandler(async (req, res) => {
    const record = await repo.updateVetRecordById(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Vet record not found' });
    res.json(record);
  })
);

router.delete(
  '/vet-records/:id',
  asyncHandler(async (req, res) => {
    const ok = await repo.deleteVetRecordById(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Vet record not found' });
    res.json({ ok: true });
  })
);

export default router;
