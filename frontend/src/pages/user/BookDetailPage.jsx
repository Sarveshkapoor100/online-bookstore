import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { formatPrice } from '../../utils/helpers';
import { PLACEHOLDER_BOOK_COVER } from '../../utils/constants';
import Loader from '../../components/common/Loader';
import Alert from '../../components/common/Alert';

export default function BookDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, isAdmin } = useAuth();
  const { addToCart } = useCart();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await bookApi.getBook(id);
        setBook(res.data.data);
      } catch (err) {
        console.error('Failed to load book:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  const handleAddToCart = async () => {
    if (adding) return;
    setAdding(true);
    try {
      await addToCart(book._id, quantity);
      setMessage({ type: 'success', text: 'Added to cart successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to add to cart' });
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Loader size="lg" text="Loading book details..." />;

  if (!book) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-surface-900">Book Not Found</h2>
        <Link to="/books" className="text-primary-600 mt-4 inline-block">← Back to Books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-surface-500 mb-8">
        <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
        <span>/</span>
        <Link to="/books" className="hover:text-primary-600 transition-colors">Books</Link>
        <span>/</span>
        <span className="text-surface-900 font-medium truncate">{book.title}</span>
      </nav>

      {message && <div className="mb-6"><Alert type={message.type} message={message.text} onClose={() => setMessage(null)} /></div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Cover Image */}
        <div className="flex justify-center">
          <div className="relative group">
            <img
              src={book.cover_image_url || PLACEHOLDER_BOOK_COVER}
              alt={book.title}
              className="w-full max-w-sm rounded-2xl shadow-2xl object-cover aspect-[2/3]"
              id="book-detail-image"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Book Info */}
        <div className="space-y-6">
          <div>
            {book.category?.name && (
              <span className="inline-block px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full mb-3">
                {book.category.name}
              </span>
            )}
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-surface-900" id="book-detail-title">{book.title}</h1>
            <p className="text-lg text-surface-600 mt-2">by <span className="font-medium text-surface-800">{book.author}</span></p>
          </div>

          <div className="flex items-baseline gap-4">
            <span className="text-4xl font-bold text-primary-600">{formatPrice(book.price)}</span>
            {book.stock > 0 ? (
              <span className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">
                In Stock ({book.stock})
              </span>
            ) : (
              <span className="text-sm font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full">Out of Stock</span>
            )}
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 bg-surface-50 rounded-xl p-5">
            <div>
              <p className="text-xs text-surface-400 uppercase tracking-wider">Publisher</p>
              <p className="text-sm font-medium text-surface-800 mt-0.5">{book.publisher}</p>
            </div>
            <div>
              <p className="text-xs text-surface-400 uppercase tracking-wider">ISBN</p>
              <p className="text-sm font-medium text-surface-800 mt-0.5 font-mono">{book.isbn}</p>
            </div>
            <div>
              <p className="text-xs text-surface-400 uppercase tracking-wider">Category</p>
              <p className="text-sm font-medium text-surface-800 mt-0.5">{book.category?.name || 'General'}</p>
            </div>
            <div>
              <p className="text-xs text-surface-400 uppercase tracking-wider">Availability</p>
              <p className="text-sm font-medium text-surface-800 mt-0.5">{book.stock} copies</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold text-surface-900 uppercase tracking-wider mb-2">Description</h3>
            <p className="text-surface-600 leading-relaxed">{book.description}</p>
          </div>

          {/* Add to Cart */}
          {isAuthenticated && !isAdmin && book.stock > 0 && (
            <div className="flex items-center gap-4 pt-4 border-t border-surface-200">
              <div className="flex items-center border border-surface-200 rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center text-surface-600 hover:bg-surface-100 transition-colors" id="qty-minus">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                </button>
                <span className="w-14 h-10 flex items-center justify-center text-sm font-semibold bg-surface-50">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(book.stock, quantity + 1))} className="w-10 h-10 flex items-center justify-center text-surface-600 hover:bg-surface-100 transition-colors" id="qty-plus">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" /></svg>
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                id="add-to-cart-btn"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>
          )}

          {!isAuthenticated && book.stock > 0 && (
            <Link to="/login" className="block w-full text-center px-6 py-3 border-2 border-primary-600 text-primary-600 font-semibold rounded-xl hover:bg-primary-50 transition-colors" id="login-to-buy-btn">
              Log in to Purchase
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
