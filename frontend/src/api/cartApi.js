import api from './axios';

export const cartApi = {
  getCart: () => api.get('/cart'),
  addToCart: (data) => api.post('/cart', data),
  updateCartItem: (bookId, data) => api.put(`/cart/${bookId}`, data),
  removeFromCart: (bookId) => api.delete(`/cart/${bookId}`),
  clearCart: () => api.delete('/cart'),
};
