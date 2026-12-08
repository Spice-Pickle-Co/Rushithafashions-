import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

/** One cart line per product + colour. */
export const keyOf = (i) => `${i.id}|${i.colour || ''}`;

export const EMPTY_PROFILE = { name: '', phone: '', email: '', address: '', landmark: '', city: '', state: '', pincode: '' };

const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const useStored = (k, fallback) => {
  const [v, setV] = useState(() => load(k, fallback));
  useEffect(() => { localStorage.setItem(k, JSON.stringify(v)); }, [k, v]);
  return [v, setV];
};

export function CartProvider({ children }) {
  const [items, setItems] = useStored('rf_cart', []);
  const [wishlist, setWishlist] = useStored('rf_wish', []);
  const [profile, setProfileState] = useStored('rf_profile', EMPTY_PROFILE);
  const [orders, setOrders] = useStored('rf_orders', []);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const value = useMemo(() => ({
    items, wishlist, profile, orders, drawerOpen, setDrawerOpen,
    add: (product, qty = 1, colour) => {
      const line = { id: product.id, colour };
      setItems((cur) => {
        const found = cur.find((i) => keyOf(i) === keyOf(line));
        return found
          ? cur.map((i) => (keyOf(i) === keyOf(line) ? { ...i, qty: Math.min(10, i.qty + qty) } : i))
          : [...cur, { ...line, qty: Math.min(10, qty) }];
      });
      setDrawerOpen(true);
    },
    setQty: (key, qty) => setItems((cur) => (qty <= 0 ? cur.filter((i) => keyOf(i) !== key) : cur.map((i) => (keyOf(i) === key ? { ...i, qty: Math.min(10, qty) } : i)))),
    remove: (key) => setItems((cur) => cur.filter((i) => keyOf(i) !== key)),
    clear: () => setItems([]),
    toggleWish: (id) => setWishlist((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])),
    setProfile: (p) => setProfileState({ ...EMPTY_PROFILE, ...p }),
    clearProfile: () => { setProfileState(EMPTY_PROFILE); setOrders([]); },
    addOrder: (o) => setOrders((cur) => [o, ...cur]),
    count: items.reduce((s, i) => s + i.qty, 0),
  }), [items, wishlist, profile, orders, drawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
