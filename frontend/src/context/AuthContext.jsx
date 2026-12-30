import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);
const GUEST_CART_KEY = 'ss_guest_cart';

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildCartState(items) {
  const normalized = items.map((item) => {
    const unitPrice = Number(item.unitPrice || 0);
    const quantity = Number(item.quantity || 1);
    return {
      ...item,
      unitPrice,
      quantity,
      lineTotal: Number((unitPrice * quantity).toFixed(2))
    };
  });
  const totalItems = normalized.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = Number(normalized.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2));
  return { items: normalized, totalItems, subtotal };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ss_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ss_token'));
  const [cart, setCart] = useState(() => buildCartState(readGuestCart()));
  const [isCartOpen, setIsCartOpen] = useState(false);

  const isAuthenticated = Boolean(token && user);
  const isAdmin = user?.role === 'ADMIN';
  const isCustomer = user?.role === 'CUSTOMER';

  const saveGuestItems = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    setCart(buildCartState(items));
  };

  const refreshCart = useCallback(async () => {
    if (token && user?.role === 'CUSTOMER') {
      try {
        const res = await api.get('/cart');
        setCart(res.data || { items: [], totalItems: 0, subtotal: 0 });
      } catch {
        setCart({ items: [], totalItems: 0, subtotal: 0 });
      }
      return;
    }
    if (user?.role === 'ADMIN') {
      setCart({ items: [], totalItems: 0, subtotal: 0 });
      return;
    }
    setCart(buildCartState(readGuestCart()));
  }, [token, user?.role]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated && isCustomer) {
      const res = await api.post('/cart/items', { productId: product.id, quantity });
      setCart(res.data);
      return res.data;
    }

    if (isAdmin) {
      throw new Error('Administrator accounts cannot add items to a customer cart.');
    }

    const current = readGuestCart();
    const existingIdx = current.findIndex((i) => i.productId === product.id);
    const maxStock = Number(product.stockQuantity ?? 99);
    const existingQty = existingIdx >= 0 ? current[existingIdx].quantity : 0;
    const nextQty = existingQty + quantity;
    if (nextQty > maxStock) {
      throw new Error(`Requested quantity exceeds available stock (${maxStock}).`);
    }

    if (existingIdx >= 0) {
      current[existingIdx].quantity = nextQty;
    } else {
      current.push({
        id: `guest-${product.id}`,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        imageUrl: product.imageUrls?.[0] || null,
        unitPrice: Number(product.price),
        quantity,
        availableStock: maxStock
      });
    }
    saveGuestItems(current);
    return buildCartState(current);
  };

  const updateCartItem = async (itemId, quantity) => {
    if (isAuthenticated && isCustomer) {
      const res = await api.put(`/cart/items/${itemId}`, { quantity });
      setCart(res.data);
      return res.data;
    }

    const current = readGuestCart();
    if (quantity <= 0) {
      const filtered = current.filter((i) => i.id !== itemId);
      saveGuestItems(filtered);
      return buildCartState(filtered);
    }

    const updated = current.map((i) => {
      if (i.id !== itemId) return i;
      if (quantity > i.availableStock) {
        throw new Error(`Requested quantity exceeds available stock (${i.availableStock}).`);
      }
      return { ...i, quantity };
    });
    saveGuestItems(updated);
    return buildCartState(updated);
  };

  const removeCartItem = async (itemId) => {
    if (isAuthenticated && isCustomer) {
      const res = await api.delete(`/cart/items/${itemId}`);
      setCart(res.data);
      return res.data;
    }

    const filtered = readGuestCart().filter((i) => i.id !== itemId);
    saveGuestItems(filtered);
    return buildCartState(filtered);
  };

  const syncGuestCartToBackend = async () => {
    const guestItems = readGuestCart();
    if (!guestItems.length) return;
    for (const item of guestItems) {
      try {
        await api.post('/cart/items', { productId: item.productId, quantity: item.quantity });
      } catch {
        // Ignore individual out-of-stock errors during sync
      }
    }
    localStorage.removeItem(GUEST_CART_KEY);
  };

  const setSession = async (authPayload) => {
    localStorage.setItem('ss_token', authPayload.token);
    localStorage.setItem('ss_user', JSON.stringify(authPayload.user));
    setToken(authPayload.token);
    setUser(authPayload.user);

    if (authPayload.user?.role === 'CUSTOMER') {
      await syncGuestCartToBackend();
      try {
        const res = await api.get('/cart');
        setCart(res.data);
      } catch {
        // ignore
      }
    }
  };

  const updateStoredUser = (updatedUser) => {
    localStorage.setItem('ss_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const logout = () => {
    localStorage.removeItem('ss_token');
    localStorage.removeItem('ss_user');
    setToken(null);
    setUser(null);
    setCart(buildCartState(readGuestCart()));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        isCustomer,
        cart,
        cartCount: cart?.totalItems || 0,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        refreshCart,
        refreshCartCount: refreshCart,
        addToCart,
        updateCartItem,
        removeCartItem,
        setSession,
        updateStoredUser,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
