import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import business from '../data/business.json';
import menu from '../data/menu.json';

export type MenuItem = (typeof menu)[number];
export type CartLine = { itemId: string; qty: number };
export type FulfilmentMode = 'pickup' | 'delivery';
export type OrderStatus = 'Received' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';

export type Order = {
  id: string;
  createdAt: number;
  lines: { itemId: string; name: string; price: number; qty: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  mode: FulfilmentMode;
  customerName: string;
  phone: string;
  address?: string;
  note?: string;
  cancelled?: boolean;
};

const CART_KEY = 'kopikita.cart.v1';
const ORDERS_KEY = 'kopikita.orders.v1';
export const CANCEL_WINDOW_MS = 3 * 60 * 1000;

export const getItem = (id: string) => menu.find((m) => m.id === id);

export function deliveryFeeFor(subtotal: number, mode: FulfilmentMode) {
  if (mode === 'pickup' || subtotal === 0) return 0;
  return subtotal >= business.freeDeliveryMin ? 0 : business.deliveryFee;
}

/** Demo status timeline: compressed so reviewers can watch an order move. */
export function orderStatus(order: Order, now = Date.now()): OrderStatus {
  if (order.cancelled) return 'Cancelled';
  const mins = (now - order.createdAt) / 60000;
  if (mins < 1) return 'Received';
  if (mins < 3) return 'Preparing';
  if (mins < 10) return 'Ready';
  return 'Completed';
}

type Store = {
  ready: boolean;
  cart: CartLine[];
  orders: Order[];
  cartCount: number;
  subtotal: number;
  add: (itemId: string) => void;
  setQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  placeOrder: (details: Pick<Order, 'mode' | 'customerName' | 'phone' | 'address' | 'note'>) => Order;
  cancelOrder: (orderId: string) => void;
  reorder: (order: Order) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [c, o] = await Promise.all([AsyncStorage.getItem(CART_KEY), AsyncStorage.getItem(ORDERS_KEY)]);
        if (c) setCart(JSON.parse(c));
        if (o) setOrders(JSON.parse(o));
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders, ready]);

  const setQty = useCallback((itemId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((l) => l.itemId !== itemId);
      const exists = prev.some((l) => l.itemId === itemId);
      return exists ? prev.map((l) => (l.itemId === itemId ? { ...l, qty } : l)) : [...prev, { itemId, qty }];
    });
  }, []);

  const add = useCallback((itemId: string) => {
    setCart((prev) => {
      const line = prev.find((l) => l.itemId === itemId);
      return line ? prev.map((l) => (l.itemId === itemId ? { ...l, qty: l.qty + 1 } : l)) : [...prev, { itemId, qty: 1 }];
    });
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, l) => sum + (getItem(l.itemId)?.price ?? 0) * l.qty, 0),
    [cart],
  );

  const placeOrder: Store['placeOrder'] = (details) => {
    const lines = cart.flatMap((l) => {
      const item = getItem(l.itemId);
      return item ? [{ itemId: item.id, name: item.name, price: item.price, qty: l.qty }] : [];
    });
    const fee = deliveryFeeFor(subtotal, details.mode);
    const order: Order = {
      id: `KK${Date.now().toString().slice(-6)}`,
      createdAt: Date.now(),
      lines,
      subtotal,
      deliveryFee: fee,
      total: subtotal + fee,
      ...details,
    };
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    return order;
  };

  const cancelOrder = (orderId: string) =>
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, cancelled: true } : o)));

  const reorder = (order: Order) =>
    setCart((prev) => {
      const next = [...prev];
      for (const l of order.lines) {
        if (!getItem(l.itemId)) continue;
        const existing = next.find((c) => c.itemId === l.itemId);
        if (existing) existing.qty += l.qty;
        else next.push({ itemId: l.itemId, qty: l.qty });
      }
      return next.map((c) => ({ ...c }));
    });

  const value: Store = {
    ready,
    cart,
    orders,
    cartCount: cart.reduce((n, l) => n + l.qty, 0),
    subtotal,
    add,
    setQty,
    clearCart: () => setCart([]),
    placeOrder,
    cancelOrder,
    reorder,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
