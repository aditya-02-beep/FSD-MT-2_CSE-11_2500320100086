const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const BOOKINGS_URL = `${API_BASE_URL}/bookings`;
const CUSTOMERS_URL = `${API_BASE_URL}/customers`;
const ROOMS_URL = `${API_BASE_URL}/rooms`;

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
    throw new Error(result.message || 'The request could not be completed.');
  }
  return result;
}

export const bookingService = {
  getCustomers: () => request(CUSTOMERS_URL),
  getRooms: () => request(ROOMS_URL),
  getAll: () => request(BOOKINGS_URL),
  getById: (id) => request(`${BOOKINGS_URL}/${encodeURIComponent(id)}`),
  getByCustomer: (customerId) => request(`${BOOKINGS_URL}/customer/${encodeURIComponent(customerId)}`),
  create: (booking) => request(BOOKINGS_URL, {
    method: 'POST',
    body: JSON.stringify(booking),
  }),
  cancel: (id) => request(`${BOOKINGS_URL}/${encodeURIComponent(id)}/cancel`, {
    method: 'PUT',
  }),
};
