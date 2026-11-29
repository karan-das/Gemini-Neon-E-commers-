import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  CartItem,
  OrderRecord,
  PageRoute,
  Product,
  ShippingAddress,
  UserProfile,
} from '../types';
import { DISCOUNT_CODES, INITIAL_ORDERS, PRODUCTS } from '../data/products';

const STORAGE_KEYS = {
  cart: 'kova_cart_v1',
  wishlist: 'kova_wishlist_v1',
  user: 'kova_user_v1',
  orders: 'kova_orders_v1',
  discount: 'kova_discount_v1',
};

interface ToastMessage {
  id: number;
  message: string;
}

interface StoreContextValue {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  products: Product[];
  getProduct: (id: string) => Product | undefined;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  discountCode: string | null;
  discountAmount: number;
  discountLabel: string | null;
  addToCart: (productId: string, size: string, color: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  applyDiscountCode: (code: string) => { ok: boolean; message: string };
  removeDiscountCode: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // User & Orders
  user: UserProfile | null;
  loginUser: (email: string, name?: string) => void;
  registerUser: (name: string, email: string, phone?: string) => void;
  logoutUser: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  orders: OrderRecord[];
  placeOrder: (payload: {
    shippingAddress: ShippingAddress;
    deliveryMethod: OrderRecord['deliveryMethod'];
    shippingCost: number;
  }) => OrderRecord;

  // Overlays & Feedback
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  toasts: ToastMessage[];
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>({ page: 'home' });
  const [cart, setCart] = useState<CartItem[]>(() => safeReadStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => safeReadStorage<string[]>(STORAGE_KEYS.wishlist, ['kv-01', 'kv-05']));
  const [user, setUser] = useState<UserProfile | null>(() => safeReadStorage<UserProfile | null>(STORAGE_KEYS.user, null));
  const [orders, setOrders] = useState<OrderRecord[]>(() => safeReadStorage<OrderRecord[]>(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [discountCode, setDiscountCode] = useState<string | null>(() => safeReadStorage<string | null>(STORAGE_KEYS.discount, null));

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.user);
      }
    } catch {
      // Ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      if (discountCode) {
        window.localStorage.setItem(STORAGE_KEYS.discount, JSON.stringify(discountCode));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.discount);
      }
    } catch {
      // Ignore
    }
  }, [discountCode]);

  const showToast = useCallback((message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    setCartOpen(false);
    setSearchOpen(false);
    setQuickViewProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const getProduct = useCallback((id: string) => PRODUCTS.find((p) => p.id === id), []);

  const addToCart = useCallback(
    (productId: string, size: string, color: string, quantity = 1, openDrawer = true) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === productId && item.size === size && item.color === color
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
          return updated;
        }
        return [...prev, { productId, size, color, quantity }];
      });

      showToast(`Added ${product.name} (${size}) to bag`);
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (item) => !(item.productId === productId && item.size === size && item.color === color)
          )
        );
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.size === size && item.color === color
            ? { ...item, quantity }
            : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, size: string, color: string) => {
      setCart((prev) =>
        prev.filter(
          (item) => !(item.productId === productId && item.size === size && item.color === color)
        )
      );
      showToast('Removed item from bag');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setDiscountCode(null);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0),
    [cart]
  );

  const { discountAmount, discountLabel } = useMemo(() => {
    if (!discountCode) return { discountAmount: 0, discountLabel: null };
    const entry = DISCOUNT_CODES[discountCode];
    if (!entry) return { discountAmount: 0, discountLabel: null };
    const amount =
      entry.type === 'percent'
        ? Math.round(cartSubtotal * (entry.value / 100) * 100) / 100
        : Math.min(entry.value, cartSubtotal);
    return { discountAmount: amount, discountLabel: entry.label };
  }, [discountCode, cartSubtotal]);

  const applyDiscountCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Enter a privilege or archive code.' };
      }
      const entry = DISCOUNT_CODES[normalized];
      if (!entry) {
        return { ok: false, message: 'Code not recognized. Try KOVA10, ATELIER20, or WELCOME.' };
      }
      setDiscountCode(normalized);
      showToast(`Applied ${normalized} — ${entry.label}`);
      return { ok: true, message: `Applied ${entry.label}` };
    },
    [showToast]
  );

  const removeDiscountCode = useCallback(() => {
    setDiscountCode(null);
    showToast('Discount code removed');
  }, [showToast]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (product) showToast(`Removed ${product.name} from wishlist`);
          return prev.filter((id) => id !== productId);
        }
        if (product) showToast(`Saved ${product.name} to wishlist`);
        return [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const loginUser = useCallback(
    (email: string, name?: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const derivedName =
        name?.trim() ||
        cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase());

      setUser((prev) => ({
        name: prev?.email === cleanEmail ? prev.name : derivedName,
        email: cleanEmail,
        phone: prev?.phone || '+1 (212) 555-0194',
        memberSince: prev?.memberSince || 'November 2026',
        savedAddress: prev?.savedAddress || INITIAL_ORDERS[0].shippingAddress,
      }));
      showToast(`Signed in as ${derivedName}`);
    },
    [showToast]
  );

  const registerUser = useCallback(
    (name: string, email: string, phone = '') => {
      setUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || '+1 (212) 555-0194',
        memberSince: 'November 2026',
      });
      showToast(`Welcome to KOVA, ${name.trim()}`);
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    showToast('Signed out');
  }, [showToast]);

  const updateUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
      showToast('Account profile updated');
    },
    [showToast]
  );

  const placeOrder = useCallback(
    ({
      shippingAddress,
      deliveryMethod,
      shippingCost,
    }: {
      shippingAddress: ShippingAddress;
      deliveryMethod: OrderRecord['deliveryMethod'];
      shippingCost: number;
    }): OrderRecord => {
      const items = cart
        .map((c) => {
          const p = PRODUCTS.find((prod) => prod.id === c.productId);
          if (!p) return null;
          return {
            productId: p.id,
            name: p.name,
            price: p.price,
            size: c.size,
            color: c.color,
            quantity: c.quantity,
            image: p.primaryImage,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const discountedBase = Math.max(0, subtotal - discountAmount);
      const tax = Math.round(discountedBase * 0.08 * 100) / 100;
      const total = Math.round((discountedBase + shippingCost + tax) * 100) / 100;

      const orderNumber = `KV-2026-${String(Math.floor(1000 + Math.random() * 8999))}`;
      const newOrder: OrderRecord = {
        id: orderNumber,
        date: new Date().toLocaleDateString('en-US', {
          month: 'long',
          day: '2-digit',
          year: 'numeric',
        }),
        status: 'Confirmed',
        deliveryMethod,
        items,
        subtotal,
        discount: discountAmount,
        shipping: shippingCost,
        tax,
        total,
        shippingAddress,
      };

      setOrders((prev) => [newOrder, ...prev]);
      if (user) {
        setUser({ ...user, savedAddress: shippingAddress });
      }
      clearCart();
      showToast(`Order ${orderNumber} confirmed`);
      return newOrder;
    },
    [cart, discountAmount, user, clearCart, showToast]
  );

  const value: StoreContextValue = {
    route,
    navigate,
    products: PRODUCTS,
    getProduct,
    cart,
    cartCount,
    cartSubtotal,
    discountCode,
    discountAmount,
    discountLabel,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyDiscountCode,
    removeDiscountCode,
    wishlist,
    toggleWishlist,
    isWishlisted,
    user,
    loginUser,
    registerUser,
    logoutUser,
    updateUserProfile,
    orders,
    placeOrder,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    quickViewProduct,
    setQuickViewProduct,
    toasts,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
