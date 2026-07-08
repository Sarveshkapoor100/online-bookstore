import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { formatPrice } from '../../utils/helpers';

export default function CartSummary() {
  const { cartItems, cartTotal, cartCount } = useCart();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6 sticky top-24" id="cart-summary">
      <h2 className="text-lg font-semibold text-surface-900 mb-4">Order Summary</h2>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-surface-600">
          <span>Items ({cartCount})</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>
        <div className="flex justify-between text-surface-600">
          <span>Delivery</span>
          <span className="text-green-600 font-medium">Free</span>
        </div>
        <hr className="border-surface-200" />
        <div className="flex justify-between text-lg font-bold text-surface-900">
          <span>Total</span>
          <span className="text-primary-600">{formatPrice(cartTotal)}</span>
        </div>
      </div>

      <Link
        to="/checkout"
        className={`mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all ${
          cartItems.length > 0
            ? 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg'
            : 'bg-surface-300 cursor-not-allowed'
        }`}
        onClick={(e) => cartItems.length === 0 && e.preventDefault()}
        id="checkout-btn"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
        Proceed to Checkout
      </Link>

      <Link to="/books" className="mt-3 w-full flex items-center justify-center text-sm text-primary-600 hover:text-primary-700 transition-colors">
        ← Continue Shopping
      </Link>
    </div>
  );
}
