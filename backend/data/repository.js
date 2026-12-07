import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Owner from '../models/Owner.js';
import Pet from '../models/Pet.js';
import ServiceCategory from '../models/ServiceCategory.js';
import ServiceBooking from '../models/ServiceBooking.js';
import Product from '../models/Product.js';
import ReorderRequest from '../models/ReorderRequest.js';
import VetRecord from '../models/VetRecord.js';
import Order from '../models/Order.js';
import { getStorageMode } from '../config/db.js';
import {
  SEED_BOOKINGS,
  SEED_CATEGORIES,
  SEED_OWNERS,
  SEED_PETS,
  SEED_PRODUCTS,
  SEED_REORDERS,
  SEED_VET_RECORDS,
} from '../seed/seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const JSON_DB_PATH = path.join(__dirname, 'db.json');

function buildDefaultJsonState() {
  const owners = SEED_OWNERS.map(({ key, ...rest }) => ({ id: key, ...rest }));
  const pets = SEED_PETS.map(({ key, ownerKey, ...rest }) => ({
    id: key,
    ownerId: ownerKey,
    ...rest,
  }));
  const serviceCategories = SEED_CATEGORIES.map(({ key, ...rest }) => ({
    id: key,
    ...rest,
  }));
  const bookings = SEED_BOOKINGS.map(
    ({ ownerKey, petKey, categoryKey, ...rest }, idx) => ({
      id: `book-${idx + 1}`,
      ownerId: ownerKey,
      petId: petKey,
      serviceCategoryId: categoryKey,
      ...rest,
    })
  );
  const products = SEED_PRODUCTS.map(({ key, ...rest }) => ({
    id: key,
    ...rest,
  }));
  const reorders = SEED_REORDERS.map(({ ownerKey, productKey, ...rest }, idx) => ({
    id: `ro-${idx + 1}`,
    ownerId: ownerKey,
    productId: productKey,
    ...rest,
  }));
  const vetRecords = SEED_VET_RECORDS.map(({ petKey, ...rest }, idx) => ({
    id: `vet-${idx + 1}`,
    petId: petKey,
    ...rest,
  }));

  return {
    owners,
    pets,
    serviceCategories,
    bookings,
    products,
    reorders,
    vetRecords,
    orders: [],
  };
}

function readJsonDb() {
  if (!fs.existsSync(JSON_DB_PATH)) {
    const initial = buildDefaultJsonState();
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(JSON_DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeJsonDb(state) {
  fs.writeFileSync(JSON_DB_PATH, JSON.stringify(state, null, 2), 'utf8');
}

export async function ensureSeeded() {
  if (getStorageMode() === 'mongodb') {
    const ownerCount = await Owner.countDocuments();
    if (ownerCount === 0) {
      await resetDatabaseToSeed();
    }
  } else {
    readJsonDb();
  }
}

export async function resetDatabaseToSeed() {
  if (getStorageMode() === 'mongodb') {
    await Promise.all([
      Owner.deleteMany({}),
      Pet.deleteMany({}),
      ServiceCategory.deleteMany({}),
      ServiceBooking.deleteMany({}),
      Product.deleteMany({}),
      ReorderRequest.deleteMany({}),
      VetRecord.deleteMany({}),
      Order.deleteMany({}),
    ]);

    const ownerMap = {};
    for (const { key, ...ownerData } of SEED_OWNERS) {
      const created = await Owner.create(ownerData);
      ownerMap[key] = created._id;
    }

    const petMap = {};
    for (const { key, ownerKey, ...petData } of SEED_PETS) {
      const created = await Pet.create({ ...petData, ownerId: ownerMap[ownerKey] });
      petMap[key] = created._id;
    }

    const catMap = {};
    for (const { key, ...catData } of SEED_CATEGORIES) {
      const created = await ServiceCategory.create(catData);
      catMap[key] = created._id;
    }

    for (const { ownerKey, petKey, categoryKey, ...bookingData } of SEED_BOOKINGS) {
      await ServiceBooking.create({
        ...bookingData,
        ownerId: ownerMap[ownerKey],
        petId: petMap[petKey],
        serviceCategoryId: catMap[categoryKey],
      });
    }

    const prodMap = {};
    for (const { key, ...prodData } of SEED_PRODUCTS) {
      const created = await Product.create(prodData);
      prodMap[key] = created._id;
    }

    for (const { ownerKey, productKey, ...roData } of SEED_REORDERS) {
      await ReorderRequest.create({
        ...roData,
        ownerId: ownerMap[ownerKey],
        productId: prodMap[productKey],
      });
    }

    for (const { petKey, ...vetData } of SEED_VET_RECORDS) {
      await VetRecord.create({
        ...vetData,
        petId: petMap[petKey],
      });
    }
  } else {
    writeJsonDb(buildDefaultJsonState());
  }

  return getBootstrapData();
}

export async function getBootstrapData() {
  if (getStorageMode() === 'mongodb') {
    const [owners, pets, serviceCategories, bookings, products, reorders, vetRecords, orders] =
      await Promise.all([
        Owner.find().sort({ createdAt: -1 }),
        Pet.find().sort({ createdAt: -1 }),
        ServiceCategory.find().sort({ createdAt: 1 }),
        ServiceBooking.find().sort({ createdAt: -1 }),
        Product.find().sort({ createdAt: 1 }),
        ReorderRequest.find().sort({ createdAt: -1 }),
        VetRecord.find().sort({ createdAt: -1 }),
        Order.find().sort({ createdAt: -1 }),
      ]);
    return {
      owners: owners.map((d) => d.toJSON()),
      pets: pets.map((d) => d.toJSON()),
      serviceCategories: serviceCategories.map((d) => d.toJSON()),
      bookings: bookings.map((d) => d.toJSON()),
      products: products.map((d) => d.toJSON()),
      reorders: reorders.map((d) => d.toJSON()),
      vetRecords: vetRecords.map((d) => d.toJSON()),
      orders: orders.map((d) => d.toJSON()),
      storageMode: getStorageMode(),
    };
  }

  const db = readJsonDb();
  return {
    ...db,
    storageMode: getStorageMode(),
  };
}

// ---------- Owners ----------
export async function listOwners() {
  if (getStorageMode() === 'mongodb') {
    const docs = await Owner.find().sort({ createdAt: -1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().owners;
}

export async function getOwnerById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await Owner.findById(id);
    return doc ? doc.toJSON() : null;
  }
  return readJsonDb().owners.find((o) => o.id === id) || null;
}

export async function createOwner(payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await Owner.create(payload);
    return doc.toJSON();
  }
  const db = readJsonDb();
  const record = { ...payload, id: `owner-${Date.now()}` };
  db.owners.unshift(record);
  writeJsonDb(db);
  return record;
}

export async function updateOwnerById(id, payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await Owner.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    return doc ? doc.toJSON() : null;
  }
  const db = readJsonDb();
  const idx = db.owners.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  db.owners[idx] = { ...db.owners[idx], ...payload };
  writeJsonDb(db);
  return db.owners[idx];
}

export async function deleteOwnerById(id) {
  if (getStorageMode() === 'mongodb') {
    const existing = await Owner.findById(id);
    if (!existing) return false;
    const linkedPets = await Pet.find({ ownerId: id }).select('_id');
    const petIds = linkedPets.map((p) => p._id);
    await Promise.all([
      Owner.findByIdAndDelete(id),
      Pet.deleteMany({ ownerId: id }),
      ServiceBooking.deleteMany({ $or: [{ ownerId: id }, { petId: { $in: petIds } }] }),
      ReorderRequest.deleteMany({ ownerId: id }),
      VetRecord.deleteMany({ petId: { $in: petIds } }),
    ]);
    return true;
  }
  const db = readJsonDb();
  const exists = db.owners.some((o) => o.id === id);
  if (!exists) return false;
  const linkedPetIds = db.pets.filter((p) => p.ownerId === id).map((p) => p.id);
  db.owners = db.owners.filter((o) => o.id !== id);
  db.pets = db.pets.filter((p) => p.ownerId !== id);
  db.bookings = db.bookings.filter(
    (b) => b.ownerId !== id && !linkedPetIds.includes(b.petId)
  );
  db.reorders = db.reorders.filter((r) => r.ownerId !== id);
  db.vetRecords = db.vetRecords.filter((v) => !linkedPetIds.includes(v.petId));
  writeJsonDb(db);
  return true;
}

// ---------- Pets ----------
export async function listPets() {
  if (getStorageMode() === 'mongodb') {
    const docs = await Pet.find().sort({ createdAt: -1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().pets;
}

export async function getPetById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await Pet.findById(id);
    return doc ? doc.toJSON() : null;
  }
  return readJsonDb().pets.find((p) => p.id === id) || null;
}
export async function createPet(payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await Pet.create(payload);
    return doc.toJSON();
  }
  const db = readJsonDb();
  const record = { ...payload, id: `pet-${Date.now()}` };
  db.pets.unshift(record);
  writeJsonDb(db);
  return record;
}

export async function updatePetById(id, payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await Pet.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    return doc ? doc.toJSON() : null;
  }
  const db = readJsonDb();
  const idx = db.pets.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.pets[idx] = { ...db.pets[idx], ...payload };
  writeJsonDb(db);
  return db.pets[idx];
}

export async function deletePetById(id) {
  if (getStorageMode() === 'mongodb') {
    const deleted = await Pet.findByIdAndDelete(id);
    if (!deleted) return false;
    await Promise.all([
      ServiceBooking.deleteMany({ petId: id }),
      VetRecord.deleteMany({ petId: id }),
    ]);
    return true;
  }
  const db = readJsonDb();
  const exists = db.pets.some((p) => p.id === id);
  if (!exists) return false;
  db.pets = db.pets.filter((p) => p.id !== id);
  db.bookings = db.bookings.filter((b) => b.petId !== id);
  db.vetRecords = db.vetRecords.filter((v) => v.petId !== id);
  writeJsonDb(db);
  return true;
}

// ---------- Service Categories ----------
export async function listServiceCategories() {
  if (getStorageMode() === 'mongodb') {
    const docs = await ServiceCategory.find().sort({ createdAt: 1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().serviceCategories;
}

export async function getServiceCategoryById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await ServiceCategory.findById(id);
    return doc ? doc.toJSON() : null;
  }
  return readJsonDb().serviceCategories.find((c) => c.id === id) || null;
}
export async function createServiceCategory(payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await ServiceCategory.create(payload);
    return doc.toJSON();
  }
  const db = readJsonDb();
  const record = { ...payload, id: `cat-${Date.now()}` };
  db.serviceCategories.unshift(record);
  writeJsonDb(db);
  return record;
}

export async function updateServiceCategoryById(id, payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await ServiceCategory.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    return doc ? doc.toJSON() : null;
  }
  const db = readJsonDb();
  const idx = db.serviceCategories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.serviceCategories[idx] = { ...db.serviceCategories[idx], ...payload };
  writeJsonDb(db);
  return db.serviceCategories[idx];
}

export async function deleteServiceCategoryById(id) {
  if (getStorageMode() === 'mongodb') {
    const deleted = await ServiceCategory.findByIdAndDelete(id);
    return Boolean(deleted);
  }
  const db = readJsonDb();
  const exists = db.serviceCategories.some((c) => c.id === id);
  if (!exists) return false;
  db.serviceCategories = db.serviceCategories.filter((c) => c.id !== id);
  writeJsonDb(db);
  return true;
}

// ---------- Service Bookings ----------
export async function listBookings() {
  if (getStorageMode() === 'mongodb') {
    const docs = await ServiceBooking.find().sort({ createdAt: -1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().bookings;
}

export async function getBookingById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await ServiceBooking.findById(id);
    return doc ? doc.toJSON() : null;
  }
  return readJsonDb().bookings.find((b) => b.id === id) || null;
}
export async function createBooking(payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await ServiceBooking.create(payload);
    return doc.toJSON();
  }
  const db = readJsonDb();
  const record = { ...payload, id: `book-${Date.now()}` };
  db.bookings.unshift(record);
  writeJsonDb(db);
  return record;
}

export async function updateBookingById(id, payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await ServiceBooking.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    return doc ? doc.toJSON() : null;
  }
  const db = readJsonDb();
  const idx = db.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  db.bookings[idx] = { ...db.bookings[idx], ...payload };
  writeJsonDb(db);
  return db.bookings[idx];
}

export async function deleteBookingById(id) {
  if (getStorageMode() === 'mongodb') {
    const deleted = await ServiceBooking.findByIdAndDelete(id);
    return Boolean(deleted);
  }
  const db = readJsonDb();
  const exists = db.bookings.some((b) => b.id === id);
  if (!exists) return false;
  db.bookings = db.bookings.filter((b) => b.id !== id);
  writeJsonDb(db);
  return true;
}

// ---------- Products & Checkout ----------
export async function listProducts() {
  if (getStorageMode() === 'mongodb') {
    const docs = await Product.find().sort({ createdAt: 1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().products;
}

export async function getProductById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await Product.findById(id);
    return doc ? doc.toJSON() : null;
  }
  return readJsonDb().products.find((p) => p.id === id) || null;
}

export async function listOrders() {
  if (getStorageMode() === 'mongodb') {
    const docs = await Order.find().sort({ createdAt: -1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().orders || [];
}
export async function createProduct(payload) {
  const clean = {
    ...payload,
    price: Number(payload.price),
    stockAvailability: Number(payload.stockAvailability),
  };
  if (getStorageMode() === 'mongodb') {
    const doc = await Product.create(clean);
    return doc.toJSON();
  }
  const db = readJsonDb();
  const record = { ...clean, id: `prod-${Date.now()}` };
  db.products.unshift(record);
  writeJsonDb(db);
  return record;
}

export async function updateProductById(id, payload) {
  const clean = { ...payload };
  if (clean.price !== undefined) clean.price = Number(clean.price);
  if (clean.stockAvailability !== undefined) {
    clean.stockAvailability = Number(clean.stockAvailability);
  }
  if (getStorageMode() === 'mongodb') {
    const doc = await Product.findByIdAndUpdate(id, clean, {
      new: true,
      runValidators: true,
    });
    return doc ? doc.toJSON() : null;
  }
  const db = readJsonDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.products[idx] = { ...db.products[idx], ...clean };
  writeJsonDb(db);
  return db.products[idx];
}

export async function deleteProductById(id) {
  if (getStorageMode() === 'mongodb') {
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return false;
    await ReorderRequest.deleteMany({ productId: id });
    return true;
  }
  const db = readJsonDb();
  const exists = db.products.some((p) => p.id === id);
  if (!exists) return false;
  db.products = db.products.filter((p) => p.id !== id);
  db.reorders = db.reorders.filter((r) => r.productId !== id);
  writeJsonDb(db);
  return true;
}

export async function checkoutOrder({ ownerId, items }) {
  if (!ownerId || !Array.isArray(items) || items.length === 0) {
    throw new Error('Owner and cart items are required for checkout.');
  }

  if (getStorageMode() === 'mongodb') {
    const orderItems = [];
    let total = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) throw new Error('Product not found');
      if (product.stockAvailability < item.quantity) {
        throw new Error(`Insufficient stock for ${product.productName}`);
      }
      product.stockAvailability -= item.quantity;
      await product.save();
      orderItems.push({
        productId: product._id,
        productName: product.productName,
        quantity: item.quantity,
        price: product.price,
      });
      total += product.price * item.quantity;
    }

    const order = await Order.create({
      orderId: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      ownerId,
      items: orderItems,
      total: Number(total.toFixed(2)),
      date: new Date().toISOString().slice(0, 10),
    });

    const products = await Product.find().sort({ createdAt: 1 });
    return {
      order: order.toJSON(),
      products: products.map((p) => p.toJSON()),
    };
  }

  const db = readJsonDb();
  const orderItems = [];
  let total = 0;

  for (const item of items) {
    const prod = db.products.find((p) => p.id === item.productId);
    if (!prod) throw new Error('Product not found');
    if (prod.stockAvailability < item.quantity) {
      throw new Error(`Insufficient stock for ${prod.productName}`);
    }
    prod.stockAvailability -= item.quantity;
    orderItems.push({
      productId: prod.id,
      productName: prod.productName,
      quantity: item.quantity,
      price: prod.price,
    });
    total += prod.price * item.quantity;
  }

  const order = {
    id: `ord-${Date.now()}`,
    orderId: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    ownerId,
    items: orderItems,
    total: Number(total.toFixed(2)),
    date: new Date().toISOString().slice(0, 10),
  };

  db.orders = [order, ...(db.orders || [])];
  writeJsonDb(db);
  return { order, products: db.products };
}

// ---------- Reorder Requests ----------
export async function listReorders() {
  if (getStorageMode() === 'mongodb') {
    const docs = await ReorderRequest.find().sort({ createdAt: -1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().reorders;
}

export async function getReorderById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await ReorderRequest.findById(id);
    return doc ? doc.toJSON() : null;
  }
  return readJsonDb().reorders.find((r) => r.id === id) || null;
}

export async function createReorder(payload) {
  const qty = Number(payload.quantity);
  const shouldRestock = payload.requestStatus === 'Received';

  if (getStorageMode() === 'mongodb') {
    const doc = await ReorderRequest.create({
      ...payload,
      quantity: qty,
      restocked: shouldRestock,
    });
    let updatedProduct = null;
    if (shouldRestock) {
      const prod = await Product.findByIdAndUpdate(
        payload.productId,
        { $inc: { stockAvailability: qty } },
        { new: true }
      );
      updatedProduct = prod ? prod.toJSON() : null;
    }
    return { reorder: doc.toJSON(), updatedProduct };
  }

  const db = readJsonDb();
  const record = {
    ...payload,
    id: `ro-${Date.now()}`,
    quantity: qty,
    restocked: shouldRestock,
  };
  db.reorders.unshift(record);
  let updatedProduct = null;
  if (shouldRestock) {
    const prod = db.products.find((p) => p.id === payload.productId);
    if (prod) {
      prod.stockAvailability += qty;
      updatedProduct = prod;
    }
  }
  writeJsonDb(db);
  return { reorder: record, updatedProduct };
}

export async function updateReorderById(id, payload) {
  if (getStorageMode() === 'mongodb') {
    const existing = await ReorderRequest.findById(id);
    if (!existing) return null;
    const nextStatus = payload.requestStatus ?? existing.requestStatus;
    const qty = Number(payload.quantity ?? existing.quantity);
    const becomingReceived = nextStatus === 'Received' && !existing.restocked;

    const updated = await ReorderRequest.findByIdAndUpdate(
      id,
      {
        ...payload,
        quantity: qty,
        restocked: existing.restocked || becomingReceived,
      },
      { new: true, runValidators: true }
    );

    let updatedProduct = null;
    if (becomingReceived) {
      const targetProdId = payload.productId || existing.productId;
      const prod = await Product.findByIdAndUpdate(
        targetProdId,
        { $inc: { stockAvailability: qty } },
        { new: true }
      );
      updatedProduct = prod ? prod.toJSON() : null;
    }

    return { reorder: updated.toJSON(), updatedProduct, restockedNow: becomingReceived };
  }

  const db = readJsonDb();
  const idx = db.reorders.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const existing = db.reorders[idx];
  const nextStatus = payload.requestStatus ?? existing.requestStatus;
  const qty = Number(payload.quantity ?? existing.quantity);
  const becomingReceived = nextStatus === 'Received' && !existing.restocked;

  db.reorders[idx] = {
    ...existing,
    ...payload,
    quantity: qty,
    restocked: existing.restocked || becomingReceived,
  };

  let updatedProduct = null;
  if (becomingReceived) {
    const targetProdId = payload.productId || existing.productId;
    const prod = db.products.find((p) => p.id === targetProdId);
    if (prod) {
      prod.stockAvailability += qty;
      updatedProduct = prod;
    }
  }
  writeJsonDb(db);
  return { reorder: db.reorders[idx], updatedProduct, restockedNow: becomingReceived };
}

export async function deleteReorderById(id) {
  if (getStorageMode() === 'mongodb') {
    const deleted = await ReorderRequest.findByIdAndDelete(id);
    return Boolean(deleted);
  }
  const db = readJsonDb();
  const exists = db.reorders.some((r) => r.id === id);
  if (!exists) return false;
  db.reorders = db.reorders.filter((r) => r.id !== id);
  writeJsonDb(db);
  return true;
}

// ---------- Veterinary Records ----------
export async function listVetRecords() {
  if (getStorageMode() === 'mongodb') {
    const docs = await VetRecord.find().sort({ createdAt: -1 });
    return docs.map((d) => d.toJSON());
  }
  return readJsonDb().vetRecords;
}

export async function getVetRecordById(id) {
  if (getStorageMode() === 'mongodb') {
    const doc = await VetRecord.findById(id);
    return doc ? doc.toJSON() : null;
  }
  return readJsonDb().vetRecords.find((v) => v.id === id) || null;
}
export async function createVetRecord(payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await VetRecord.create(payload);
    return doc.toJSON();
  }
  const db = readJsonDb();
  const record = { ...payload, id: `vet-${Date.now()}` };
  db.vetRecords.unshift(record);
  writeJsonDb(db);
  return record;
}

export async function updateVetRecordById(id, payload) {
  if (getStorageMode() === 'mongodb') {
    const doc = await VetRecord.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    return doc ? doc.toJSON() : null;
  }
  const db = readJsonDb();
  const idx = db.vetRecords.findIndex((v) => v.id === id);
  if (idx === -1) return null;
  db.vetRecords[idx] = { ...db.vetRecords[idx], ...payload };
  writeJsonDb(db);
  return db.vetRecords[idx];
}

export async function deleteVetRecordById(id) {
  if (getStorageMode() === 'mongodb') {
    const deleted = await VetRecord.findByIdAndDelete(id);
    return Boolean(deleted);
  }
  const db = readJsonDb();
  const exists = db.vetRecords.some((v) => v.id === id);
  if (!exists) return false;
  db.vetRecords = db.vetRecords.filter((v) => v.id !== id);
  writeJsonDb(db);
  return true;
}
