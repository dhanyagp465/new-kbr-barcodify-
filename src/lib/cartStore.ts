import { useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  brand: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
}

// Simple event-based store for the cart
let cart: CartItem[] = [];
let orders: Order[] = [];
try {
  const raw = localStorage.getItem('barcodeify.orders');
  if (raw) orders = JSON.parse(raw);
  if (!Array.isArray(orders)) orders = [];
} catch (e) {
  console.error("Failed to load order history:", e);
  orders = [];
}
const listeners: Set<(cart: CartItem[]) => void> = new Set();
const orderListeners: Set<(orders: Order[]) => void> = new Set();

const notify = () => {
  listeners.forEach(l => l([...cart]));
};

const notifyOrders = () => {
  orderListeners.forEach(l => l([...orders]));
  localStorage.setItem('barcodeify.orders', JSON.stringify(orders));
};

export const cartStore = {
  getCart: () => [...cart],
  getOrders: () => [...orders],
  subscribe: (listener: (cart: CartItem[]) => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  subscribeOrders: (listener: (orders: Order[]) => void) => {
    orderListeners.add(listener);
    return () => { orderListeners.delete(listener); };
  },
  addToCart: (product: any) => {
    // Simulated price in INR
    const price = product.price || Math.floor(Math.random() * 450) + 49; 
    const existing = cart.find(item => item.id === (product.code || product.id));
    
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.code || product.id || Math.random().toString(36).substr(2, 9),
        name: product.name || product.product_name || "Unknown Product",
        brand: product.brand || product.brands || "Unknown Brand",
        price,
        imageUrl: product.imageUrl || product.image_url || "",
        quantity: 1
      });
    }
    notify();
    window.dispatchEvent(new CustomEvent("openCart"));
  },
  addOrder: (items: CartItem[], total: number) => {
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      items: [...items],
      total,
      date: new Date().toISOString()
    };
    orders.unshift(newOrder); // Newest first
    notifyOrders();
    return newOrder;
  },
  clearCart: () => {
    cart = [];
    notify();
  }
};

export const useCart = () => {
  const [items, setItems] = useState<CartItem[]>(cartStore.getCart());
  const [orderHistory, setOrderHistory] = useState<Order[]>(cartStore.getOrders());
  
  useEffect(() => {
    const unsubCart = cartStore.subscribe(setItems);
    const unsubOrders = cartStore.subscribeOrders(setOrderHistory);
    return () => { unsubCart(); unsubOrders(); };
  }, []);
  
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return { 
    items, 
    totalItems, 
    totalPrice, 
    orderHistory,
    addToCart: cartStore.addToCart, 
    addOrder: cartStore.addOrder,
    clearCart: cartStore.clearCart 
  };
};
