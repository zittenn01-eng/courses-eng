'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

export type OrderItem = {
  id: string;
  course_id: number;
  course_name: string;
  professor: string;
  credits: number;
  price: number;
};

export type Order = {
  id: string;
  user_id: string;
  total_credits: number;
  total_price: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
};

type OrderContextType = {
  orders: Order[];
  orderCount: number;
  fetchOrders: () => Promise<void>;
  placeOrder: () => Promise<boolean>;
  clearOrders: () => Promise<boolean>;
};

const OrderContext = createContext<OrderContextType>({
  orders: [],
  orderCount: 0,
  fetchOrders: async () => {},
  placeOrder: async () => false,
  clearOrders: async () => false,
});

export const OrderProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const { checkout } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const supabase = createClient();

  const fetchOrders = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
      } else if (data) {
        setOrders(data as Order[]);
      }
    } catch (err) {
      console.error('Failed to fetch orders', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setOrders([]);
    }
  }, [user]);

  const placeOrder = async () => {
    // CartContext의 checkout 호출
    const success = await checkout();
    if (success) {
      // 주문 성공 시 목록 갱신
      await fetchOrders();
    }
    return success;
  };

  const clearOrders = async () => {
    if (!user) return false;
    try {
      const { data: userOrders } = await supabase.from('orders').select('id').eq('user_id', user.id);
      if (userOrders && userOrders.length > 0) {
        const orderIds = userOrders.map(o => o.id);
        await supabase.from('order_items').delete().in('order_id', orderIds);
        await supabase.from('orders').delete().eq('user_id', user.id);
      }
      setOrders([]);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        orderCount: orders.length,
        fetchOrders,
        placeOrder,
        clearOrders,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => useContext(OrderContext);
