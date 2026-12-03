async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  bootstrap: () => request('/bootstrap'),
  resetSeed: () => request('/seed/reset', { method: 'POST' }),

  createOwner: (body) =>
    request('/owners', { method: 'POST', body: JSON.stringify(body) }),
  updateOwner: (id, body) =>
    request(`/owners/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteOwner: (id) => request(`/owners/${id}`, { method: 'DELETE' }),

  createPet: (body) =>
    request('/pets', { method: 'POST', body: JSON.stringify(body) }),
  updatePet: (id, body) =>
    request(`/pets/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePet: (id) => request(`/pets/${id}`, { method: 'DELETE' }),

  createServiceCategory: (body) =>
    request('/service-categories', { method: 'POST', body: JSON.stringify(body) }),
  updateServiceCategory: (id, body) =>
    request(`/service-categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteServiceCategory: (id) =>
    request(`/service-categories/${id}`, { method: 'DELETE' }),

  createBooking: (body) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  updateBooking: (id, body) =>
    request(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteBooking: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),

  createProduct: (body) =>
    request('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  checkoutOrder: (body) =>
    request('/orders/checkout', { method: 'POST', body: JSON.stringify(body) }),

  createReorder: (body) =>
    request('/reorders', { method: 'POST', body: JSON.stringify(body) }),
  updateReorder: (id, body) =>
    request(`/reorders/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteReorder: (id) => request(`/reorders/${id}`, { method: 'DELETE' }),

  createVetRecord: (body) =>
    request('/vet-records', { method: 'POST', body: JSON.stringify(body) }),
  updateVetRecord: (id, body) =>
    request(`/vet-records/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteVetRecord: (id) => request(`/vet-records/${id}`, { method: 'DELETE' }),
};
