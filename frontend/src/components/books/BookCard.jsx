import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { formatPrice, truncateText } from '../../utils/helpers';
import { PLACEHOLDER_BOOK_COVER } from '../../utils/constants';
import { useState } from 'react';

export default function BookCard({ book }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (adding || !isAuthenticated || isAdmin) return;
    setAdding(true);
    try {
      await addToCart(book._id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error('Failed to add to cart:', err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <Link
      to={`/books/${book._id}`}
      className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-surface-100 overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col"
      id={`book-card-${book._id}`}
    >
      {/* Cover Image */}
      <div className="relative aspect-[2/3] bg-surface-100 overflow-hidden">
        <img
          src={book.cover_image_url || PLACEHOLDER_BOOK_COVER}
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {book.stock === 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
        {book.stock > 0 && book.stock <= 5 && (
          <div className="absolute top-3 right-3">
            <span className="bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
              Only {book.stock} left
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs font-medium text-primary-600 mb-1">{book.category?.name || 'General'}</p>
        <h3 className="text-sm font-semibold text-surface-900 mb-1 line-clamp-2 group-hover:text-primary-600 transition-colors">
          {book.title}
        </h3>
        <p className="text-xs text-surface-500 mb-3">{truncateText(book.author, 30)}</p>

        <div className="mt-auto flex items-center justify-between">
          <span className="text-lg font-bold text-surface-900">{formatPrice(book.price)}</span>
          {isAuthenticated && !isAdmin && book.stock > 0 && (
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className={`p-2 rounded-lg transition-all ${
                added
                  ? 'bg-green-100 text-green-600'
                  : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
              }`}
              id={`add-cart-${book._id}`}
            >
              {added ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              )}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
