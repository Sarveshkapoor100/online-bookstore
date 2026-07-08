import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { orderApi } from '../../api/orderApi';
import { formatPrice, getErrorMessage } from '../../utils/helpers';
import { PAYMENT_METHODS, PLACEHOLDER_BOOK_COVER } from '../../utils/constants';
import Alert from '../../components/common/Alert';

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip_code: user?.address?.zip_code || '',
    country: user?.address?.country || 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const handleAddressChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await orderApi.placeOrder({ shipping_address: address, payment_method: paymentMethod });
      await clearCart();
      navigate('/orders', { state: { orderPlaced: true } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  const inputClass = 'w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 fade-in">
      <h1 className="text-3xl font-serif font-bold text-surface-900 mb-8">Checkout</h1>

      {error && <div className="mb-6"><Alert type="error" message={error} onClose={() => setError('')} /></div>}

      <form onSubmit={handleSubmit} id="checkout-form">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Address & Payment */}
          <div className="lg:col-span-2 space-y-8">
            {/* Shipping Address */}
            <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6">
              <h2 className="text-lg font-semibold text-surface-900 mb-5 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Shipping Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">Street Address *</label>
                  <input type="text" name="street" value={address.street} onChange={handleAddressChange} required className={inputClass} placeholder="123 Main St, Apt 4B" id="checkout-street" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">City *</label>
                  <input type="text" name="city" value={address.city} onChange={handleAddressChange} required className={inputClass} placeholder="Mumbai" id="checkout-city" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">State *</label>
                  <input type="text" name="state" value={address.state} onChange={handleAddressChange} required className={inputClass} placeholder="Maharashtra" id="checkout-state" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">ZIP Code *</label>
                  <input type="text" name="zip_code" value={address.zip_code} onChange={handleAddressChange} required className={inputClass} placeholder="400001" id="checkout-zip" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">Country *</label>
                  <input type="text" name="country" value={address.country} onChange={handleAddressChange} required className={inputClass} id="checkout-country" />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6">
              <h2 className="text-lg font-semibold text-surface-900 mb-5 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                Payment Method
              </h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.value}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === method.value ? 'border-primary-500 bg-primary-50' : 'border-surface-200 hover:border-surface-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-surface-800">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right — Order Summary */}
          <div>
            <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-surface-900 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.book?._id} className="flex gap-3">
                    <img src={item.book?.cover_image_url || PLACEHOLDER_BOOK_COVER} alt="" className="w-12 h-16 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-800 truncate">{item.book?.title}</p>
                      <p className="text-xs text-surface-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-surface-900">{formatPrice((item.book?.price || 0) * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <hr className="border-surface-200 my-4" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-surface-600">
                  <span>Subtotal</span><span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-surface-600">
                  <span>Delivery</span><span className="text-green-600 font-medium">Free</span>
                </div>
                <hr className="border-surface-200" />
                <div className="flex justify-between text-lg font-bold text-surface-900">
                  <span>Total</span><span className="text-primary-600">{formatPrice(cartTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                id="place-order-btn"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Placing order...
                  </span>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    Place Order — {formatPrice(cartTotal)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
