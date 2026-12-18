const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const CUSTOMERS_URL = `${API_BASE_URL}/customers`;

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const validationMessage = Array.isArray(result.errors) ? result.errors.join(' ') : '';
    throw new Error(validationMessage || result.message || 'The request could not be completed.');
  }

  return result;
}

export const customerService = {
  getAll: () => request(CUSTOMERS_URL),
  getById: (id) => request(`${CUSTOMERS_URL}/${encodeURIComponent(id)}`),
  create: (customer) => request(CUSTOMERS_URL, {
    method: 'POST',
    body: JSON.stringify(customer),
  }),
  update: (id, customer) => request(`${CUSTOMERS_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(customer),
  }),
  remove: (id) => request(`${CUSTOMERS_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }),
};
