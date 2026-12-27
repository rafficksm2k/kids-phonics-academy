const API_URL = import.meta.env.VITE_API_URL || '/api';

export function apiBase() {
  return API_URL;
}

function shouldRetry(attempt, status, message) {
  if (attempt >= 4) return false;
  if (!status) return true;
  if (status === 502 || status === 503) return true;
  return String(message || '').includes('API is not running on port 5000');
}

async function request(path, options = {}, attempt = 1) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });
  } catch (error) {
    if (shouldRetry(attempt)) {
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
      return request(path, options, attempt + 1);
    }
    const network = new Error(
      API_URL.startsWith('http')
        ? 'Cannot reach the API. Check CORS (CLIENT_URL on Render must include this site) and that the API is awake.'
        : 'Cannot reach the API on port 5000. Keep `cd server && npm run dev` running, then try again.'
    );
    network.cause = error;
    throw network;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (shouldRetry(attempt, response.status, data.message)) {
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
      return request(path, options, attempt + 1);
    }
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const api = {
  listProducts: (params) => {
    const query = new URLSearchParams(params).toString();
    return request(`/products?${query}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  freeDownload: (id) => request(`/products/${id}/free-download`),
  createStripeCheckout: (body) =>
    request('/payments/stripe/create-checkout', { method: 'POST', body: JSON.stringify(body) }),
  confirmStripe: (sessionId) => request(`/payments/stripe/confirm?session_id=${sessionId}`),
  createRazorpayOrder: (body) =>
    request('/payments/razorpay/create-order', { method: 'POST', body: JSON.stringify(body) }),
  verifyRazorpay: (body) =>
    request('/payments/razorpay/verify', { method: 'POST', body: JSON.stringify(body) }),
  download: (token) => request(`/download/${token}`),
  contact: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
  getSettings: () => request('/settings')
};
