import { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { cartApi } from '../api/cartApi';
import { AuthContext } from './AuthContext';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch cart when user is authenticated
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await cartApi.getCart();
      setCartItems(res.data.data?.items || []);
    } catch {
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(async (bookId, quantity = 1) => {
    const res = await cartApi.addToCart({ book_id: bookId, quantity });
    setCartItems(res.data.data?.items || []);
    return res.data;
  }, []);

  const updateQuantity = useCallback(async (bookId, quantity) => {
    const res = await cartApi.updateCartItem(bookId, { quantity });
    setCartItems(res.data.data?.items || []);
    return res.data;
  }, []);

  const removeFromCart = useCallback(async (bookId) => {
    const res = await cartApi.removeFromCart(bookId);
    setCartItems(res.data.data?.items || []);
    return res.data;
  }, []);

  const clearCart = useCallback(async () => {
    await cartApi.clearCart();
    setCartItems([]);
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + (item.book?.price || 0) * item.quantity,
    0
  );

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    fetchCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
