import express from 'express';
import { getStorageMode } from '../config/db.js';
import * as repo from '../data/repository.js';

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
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

router.delete(
  '/owners/:id',
  asyncHandler(async (req, res) => {
    await repo.deleteOwnerById(req.params.id);
    res.json({ ok: true });
  })
);

// Pets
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

router.delete(
  '/pets/:id',
  asyncHandler(async (req, res) => {
    await repo.deletePetById(req.params.id);
    res.json({ ok: true });
  })
);

// Service Categories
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

router.delete(
  '/service-categories/:id',
  asyncHandler(async (req, res) => {
    await repo.deleteServiceCategoryById(req.params.id);
    res.json({ ok: true });
  })
);

// Service Bookings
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

router.delete(
  '/bookings/:id',
  asyncHandler(async (req, res) => {
    await repo.deleteBookingById(req.params.id);
    res.json({ ok: true });
  })
);

// Products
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

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    await repo.deleteProductById(req.params.id);
    res.json({ ok: true });
  })
);

// Checkout Order
router.post(
  '/orders/checkout',
  asyncHandler(async (req, res) => {
    const result = await repo.checkoutOrder(req.body);
    res.status(201).json(result);
  })
);

// Reorder Requests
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

router.delete(
  '/reorders/:id',
  asyncHandler(async (req, res) => {
    await repo.deleteReorderById(req.params.id);
    res.json({ ok: true });
  })
);

// Veterinary Records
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

router.delete(
  '/vet-records/:id',
  asyncHandler(async (req, res) => {
    await repo.deleteVetRecordById(req.params.id);
    res.json({ ok: true });
  })
);

export default router;
