import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { formatPrice } from '../../utils/helpers';
import { PLACEHOLDER_BOOK_COVER } from '../../utils/constants';

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();
  const [updating, setUpdating] = useState(false);

  const book = item.book || {};

  const handleQuantityChange = async (newQty) => {
    if (newQty < 1 || updating) return;
    setUpdating(true);
    try {
      await updateQuantity(book._id, newQty);
    } catch (err) {
      console.error('Failed to update quantity:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleRemove = async () => {
    if (updating) return;
    setUpdating(true);
    try {
      await removeFromCart(book._id);
    } catch (err) {
      console.error('Failed to remove item:', err);
      setUpdating(false);
    }
  };

  return (
    <div className={`flex gap-4 p-4 bg-white rounded-xl border border-surface-100 transition-opacity ${updating ? 'opacity-50' : ''}`} id={`cart-item-${book._id}`}>
      {/* Image */}
      <Link to={`/books/${book._id}`} className="flex-shrink-0">
        <img
          src={book.cover_image_url || PLACEHOLDER_BOOK_COVER}
          alt={book.title}
          className="w-20 h-28 object-cover rounded-lg shadow-sm"
        />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link to={`/books/${book._id}`} className="text-sm font-semibold text-surface-900 hover:text-primary-600 transition-colors line-clamp-1">
          {book.title}
        </Link>
        <p className="text-xs text-surface-500 mt-0.5">{book.author}</p>
        <p className="text-base font-bold text-surface-900 mt-2">{formatPrice(book.price)}</p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center border border-surface-200 rounded-lg overflow-hidden">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={item.quantity <= 1 || updating}
              className="w-8 h-8 flex items-center justify-center text-surface-600 hover:bg-surface-100 disabled:opacity-30 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
            </button>
            <span className="w-10 h-8 flex items-center justify-center text-sm font-medium bg-surface-50">
              {item.quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={updating}
              className="w-8 h-8 flex items-center justify-center text-surface-600 hover:bg-surface-100 disabled:opacity-30 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" /></svg>
            </button>
          </div>

          <button
            onClick={handleRemove}
            disabled={updating}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>

      {/* Subtotal */}
      <div className="text-right flex-shrink-0">
        <p className="text-xs text-surface-400">Subtotal</p>
        <p className="text-sm font-bold text-primary-600">{formatPrice(book.price * item.quantity)}</p>
      </div>
    </div>
  );
}
