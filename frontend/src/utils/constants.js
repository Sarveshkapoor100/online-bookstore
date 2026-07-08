// API base URL from environment variable
let baseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
if (baseUrl.startsWith('http') && !baseUrl.endsWith('/api')) {
  baseUrl = baseUrl.replace(/\/$/, '') + '/api';
}
export const API_BASE_URL = baseUrl;

// Order status labels and colors
export const ORDER_STATUS = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
};

// Payment methods
export const PAYMENT_METHODS = [
  { value: 'cod', label: 'Cash on Delivery' },
  { value: 'card', label: 'Credit / Debit Card' },
  { value: 'upi', label: 'UPI' },
];

// Sort options for books
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'title_asc', label: 'Title: A → Z' },
  { value: 'title_desc', label: 'Title: Z → A' },
];

// Pagination defaults
export const ITEMS_PER_PAGE = 12;

// Placeholder image for books with no cover
export const PLACEHOLDER_BOOK_COVER = 'https://placehold.co/300x450/e2e8f0/64748b?text=No+Cover';
