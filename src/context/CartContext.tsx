'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Product,
  CartItem,
  SelectedOption,
  Order,
  OrderStatus,
  OrderDetails,
  PaymentStatus,
} from '@/types';

interface CartContextType {
  items: CartItem[];
  addItem: (
    product: Product,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  totalItems: number;
  subtotal: number;
  initialDepositTotal: number;
  orders: Order[];
  isLoadingOrders: boolean;
  refreshOrders: () => Promise<void>;
  createOrder: (customer: OrderDetails) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  updatePaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => Promise<void>;
  lastCreatedOrder: Order | null;
  clearLastOrder: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [lastCreatedOrder, setLastCreatedOrder] = useState<Order | null>(null);

  const refreshOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  // Load cart from localStorage (guest checkout — no automatic /api/orders call)
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('mimo_cart');
      if (savedCart) {
        setItems(JSON.parse(savedCart));
      }
    } catch {
      // ignore SSR or storage exceptions
    }
  }, []);

  // Persist cart items to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mimo_cart', JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const addItem = (
    product: Product,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => {
    const optionsKey = selectedOptions
      .map((o) => `${o.groupId}:${o.optionId}`)
      .sort()
      .join('|');
    const itemId = `${product.id}-${optionsKey}-${(specialInstructions || '').trim()}`;

    const extrasTotal = selectedOptions.reduce((acc, curr) => acc + curr.priceDelta, 0);
    const unitPrice = product.price + extrasTotal;

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((i) => i.id === itemId);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: newQty * unitPrice,
        };
        return updated;
      }

      return [
        ...prevItems,
        {
          id: itemId,
          product,
          quantity,
          selectedOptions,
          specialInstructions,
          unitPrice,
          totalPrice: unitPrice * quantity,
        },
      ];
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              quantity,
              totalPrice: item.unitPrice * quantity,
            }
          : item
      )
    );
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);
  const initialDepositTotal = items.reduce((acc, item) => {
    const unitDeposit =
      item.product.initialDeposit !== undefined
        ? Math.min(item.product.initialDeposit, item.unitPrice)
        : Math.round(item.unitPrice * 0.5);
    return acc + unitDeposit * item.quantity;
  }, 0);

  const createOrder = async (customer: OrderDetails): Promise<Order> => {
    const payload = {
      customer,
      items: items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        selectedOptions: item.selectedOptions.map((o) => ({
          groupId: o.groupId,
          optionId: o.optionId,
        })),
        specialInstructions: item.specialInstructions || undefined,
      })),
    };

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Não foi possível registar o seu pedido.');
    }

    const created: Order = data.order;
    setOrders((prev) => [created, ...prev]);
    setLastCreatedOrder(created);
    clearCart();
    return created;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, note?: string) => {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, note }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Erro ao atualizar estado do pedido');
    }

    const data = await res.json();
    const updated: Order = data.order;

    setOrders((prev) => prev.map((ord) => (ord.id === orderId ? updated : ord)));
    if (lastCreatedOrder && lastCreatedOrder.id === orderId) {
      setLastCreatedOrder(updated);
    }
  };

  const updatePaymentStatus = async (orderId: string, paymentStatus: PaymentStatus) => {
    const res = await fetch(`/api/orders/${orderId}/payment`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Erro ao atualizar estado do pagamento');
    }

    const data = await res.json();
    const updated: Order = data.order;

    setOrders((prev) => prev.map((ord) => (ord.id === orderId ? updated : ord)));
    if (lastCreatedOrder && lastCreatedOrder.id === orderId) {
      setLastCreatedOrder(updated);
    }
  };

  const clearLastOrder = () => setLastCreatedOrder(null);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        totalItems,
        subtotal,
        initialDepositTotal,
        orders,
        isLoadingOrders,
        refreshOrders,
        createOrder,
        updateOrderStatus,
        updatePaymentStatus,
        lastCreatedOrder,
        clearLastOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
