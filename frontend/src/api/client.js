const rawBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const normalizedBase = rawBase.replace(/\/api$/i, '');
export const API_PREFIX = normalizedBase ? `${normalizedBase}/api` : '/api';

async function request(path, options = {}) {
  const url = `${API_PREFIX}${path.startsWith('/') ? path : `/${path}`}`;
  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    throw new Error(
      `Unable to reach Sanchu PetCare backend (${url}). Check that the server is running and CORS/VITE_API_URL are configured.`
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  bootstrap: () => request('/bootstrap'),
  resetSeed: () => request('/seed/reset', { method: 'POST' }),

  listOwners: () => request('/owners'),
  createOwner: (body) =>
    request('/owners', { method: 'POST', body: JSON.stringify(body) }),
  updateOwner: (id, body) =>
    request(`/owners/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteOwner: (id) => request(`/owners/${id}`, { method: 'DELETE' }),

  listPets: () => request('/pets'),
  createPet: (body) =>
    request('/pets', { method: 'POST', body: JSON.stringify(body) }),
  updatePet: (id, body) =>
    request(`/pets/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePet: (id) => request(`/pets/${id}`, { method: 'DELETE' }),

  listServiceCategories: () => request('/service-categories'),
  createServiceCategory: (body) =>
    request('/service-categories', { method: 'POST', body: JSON.stringify(body) }),
  updateServiceCategory: (id, body) =>
    request(`/service-categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteServiceCategory: (id) =>
    request(`/service-categories/${id}`, { method: 'DELETE' }),

  listBookings: () => request('/bookings'),
  createBooking: (body) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  updateBooking: (id, body) =>
    request(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteBooking: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),

  listProducts: () => request('/products'),
  createProduct: (body) =>
    request('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  checkoutOrder: (body) =>
    request('/orders/checkout', { method: 'POST', body: JSON.stringify(body) }),

  listReorders: () => request('/reorders'),
  createReorder: (body) =>
    request('/reorders', { method: 'POST', body: JSON.stringify(body) }),
  updateReorder: (id, body) =>
    request(`/reorders/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteReorder: (id) => request(`/reorders/${id}`, { method: 'DELETE' }),

  listVetRecords: () => request('/vet-records'),
  createVetRecord: (body) =>
    request('/vet-records', { method: 'POST', body: JSON.stringify(body) }),
  updateVetRecord: (id, body) =>
    request(`/vet-records/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteVetRecord: (id) => request(`/vet-records/${id}`, { method: 'DELETE' }),
};
