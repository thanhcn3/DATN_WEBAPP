import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { CartItem } from '../types';
import * as cartApi from '../api/cartApi';

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
  syncCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);

const isLoggedIn = () => !!localStorage.getItem('access_token');

/** Chuyển CartItemData từ API → CartItem FE */
const fromApi = (d: cartApi.CartItemData): CartItem => ({
  id: d.id,
  productId: d.productId,
  productName: d.productName,
  price: d.price,
  quantity: d.quantity,
  imageUrl: d.imageUrl,
  brand: d.brand,
});

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  /** Lưu giỏ hàng local (dùng cho guest) */
  const saveLocal = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem('cart', JSON.stringify(newItems));
  };

  /** Đồng bộ giỏ hàng từ server (dùng khi đã đăng nhập) */
  const syncCart = useCallback(async () => {
    if (!isLoggedIn()) return;
    try {
      const res = await cartApi.getCart();
      const serverItems = (res.data.data?.items ?? []).map(fromApi);
      setItems(serverItems);
    } catch {
      // Token hết hạn hoặc lỗi mạng → giữ nguyên local
    }
  }, []);

  /** Load cart khi mount */
  useEffect(() => {
    if (isLoggedIn()) {
      syncCart();
    } else {
      const stored = localStorage.getItem('cart');
      if (stored) {
        try { setItems(JSON.parse(stored)); } catch {}
      }
    }
  }, [syncCart]);

  const addItem = async (item: CartItem) => {
    if (isLoggedIn()) {
      try {
        const res = await cartApi.addToCart(item.productId, item.quantity, item.price);
        setItems((res.data.data?.items ?? []).map(fromApi));
      } catch {
        // fallback: thêm local nếu API lỗi
        setItems(prev => {
          const exist = prev.find(i => i.productId === item.productId);
          return exist
            ? prev.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i)
            : [...prev, item];
        });
      }
    } else {
      // Guest: lưu localStorage
      setItems(prev => {
        const exist = prev.find(i => i.productId === item.productId);
        const updated = exist
          ? prev.map(i => i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i)
          : [...prev, item];
        localStorage.setItem('cart', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const removeItem = async (productId: string) => {
    if (isLoggedIn()) {
      const item = items.find(i => i.productId === productId);
      if (item?.id) {
        try {
          const res = await cartApi.removeCartItem(item.id);
          setItems((res.data.data?.items ?? []).map(fromApi));
          return;
        } catch {}
      }
    }
    saveLocal(items.filter(i => i.productId !== productId));
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) { await removeItem(productId); return; }

    if (isLoggedIn()) {
      const item = items.find(i => i.productId === productId);
      if (item?.id) {
        try {
          const res = await cartApi.updateCartItem(item.id, quantity);
          setItems((res.data.data?.items ?? []).map(fromApi));
          return;
        } catch {}
      }
    }
    saveLocal(items.map(i => i.productId === productId ? { ...i, quantity } : i));
  };

  const clearCart = async () => {
    if (isLoggedIn()) {
      try {
        await cartApi.clearCart();
      } catch {}
    }
    saveLocal([]);
  };

  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  const totalPrice = items.reduce((acc, i) => acc + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice, syncCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
