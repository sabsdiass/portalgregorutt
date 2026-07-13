import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import {
  addToCart,
  CartOrder,
  cartRequest,
  checkoutCart,
  removeCartItem,
  updateCartItem,
} from '../api/client';

interface CartContextValue {
  cart: CartOrder | null;
  loading: boolean;
  itemCount: number;
  isInCart: (productId: string) => boolean;
  getCartItem: (productId: string) => { id: string; quantity: number } | undefined;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  checkout: () => Promise<CartOrder>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();
  const [cart, setCart] = useState<CartOrder | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token || user?.role !== 'CLIENTE') return;
    const data = await cartRequest(token);
    setCart(data.order);
  }, [token, user?.role]);

  useEffect(() => {
    if (token && user?.role === 'CLIENTE') {
      setLoading(true);
      refresh().finally(() => setLoading(false));
    } else {
      setCart(null);
    }
  }, [token, user?.role, refresh]);

  const addItem = useCallback(async (productId: string, quantity = 1) => {
    if (!token) return;
    const data = await addToCart(token, productId, quantity);
    setCart(data.order);
  }, [token]);

  const updateItem = useCallback(async (itemId: string, quantity: number) => {
    if (!token) return;
    const data = await updateCartItem(token, itemId, quantity);
    setCart(data.order);
  }, [token]);

  const removeItem = useCallback(async (itemId: string) => {
    if (!token) return;
    const data = await removeCartItem(token, itemId);
    setCart(data.order);
  }, [token]);

  const checkout = useCallback(async () => {
    if (!token) throw new Error('Not authenticated');
    const order = await checkoutCart(token);
    setCart(null);
    return order;
  }, [token]);

  const isInCart = useCallback((productId: string) => {
    return cart?.items.some((i) => i.product.id === productId) ?? false;
  }, [cart]);

  const getCartItem = useCallback((productId: string) => {
    const item = cart?.items.find((i) => i.product.id === productId);
    return item ? { id: item.id, quantity: item.quantity } : undefined;
  }, [cart]);

  const itemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ cart, loading, itemCount, isInCart, getCartItem, addItem, updateItem, removeItem, checkout, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
