'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from './AuthContext';
import { Info } from 'lucide-react';

type CartContextType = {
  cartItems: any[];
  cartCount: number;
  totalCredits: number;
  totalPrice: number;
  addToCart: (courseId: number) => Promise<void>;
  removeFromCart: (courseId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  isInCart: (courseId: number) => boolean;
  checkout: () => Promise<boolean>;
};

const CartContext = createContext<CartContextType>({
  cartItems: [],
  cartCount: 0,
  totalCredits: 0,
  totalPrice: 0,
  addToCart: async () => {},
  removeFromCart: async () => {},
  clearCart: async () => {},
  isInCart: () => false,
  checkout: async () => false,
});

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<number[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const supabase = createClient();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Fetch all courses so we can map course_id to full course details
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('/api/courses');
        const json = await response.json();
        
        if (json.data) {
          const mapped = json.data.map((c: any) => ({
            id: c.순번,
            name: c.교과목명,
            professor: c.담당교수 || '미정',
            schedule: c['시간표(교시)'] || '미정',
            credit: c.학점 || 0,
            capacity: c.정원 || 0,
            evaluation: c.성적평가 || '미정',
            price: c.수강가격 || 0,
            categoryMain: c.이수구분,
            categorySub: c.이수영역,
            courseCode: c.학수번호,
            nameEng: c['교과목명(영문)'],
            room: c.강의실,
            schedulePeriod: c['시간표(교시)'],
            scheduleTime: c['시간표(시간)'],
            periodType: c.교시유형,
            unitPrice: c.단가 || 0,
            hours: c.시수 || 0,
            theory: c.이론 || 0,
            practice: c.실습 || 0,
            classTypeMain: c.수업구분,
            classTypeSub: c.수업유형,
            foreignLang: c.원어강의
          }));
          setAllCourses(mapped);
        }
      } catch (err) {
        console.error('Failed to fetch courses in CartContext', err);
      }
    };

    fetchCourses();
  }, []);

  // 2. Fetch cart items from Supabase when user changes
  useEffect(() => {
    if (!user) {
      setCartItems([]);
      return;
    }

    const fetchCartItems = async () => {
      const { data, error } = await supabase
        .from('cart_items')
        .select('course_id')
        .eq('user_id', user.id);
      
      if (error) {
        console.error('Error fetching cart items:', error);
      } else if (data) {
        const courseIds = data.map((item: any) => item.course_id);
        setCartItems(courseIds);
      }
    };

    fetchCartItems();
  }, [user, supabase]);

  // Combine cart item IDs with course data
  const populatedCartItems = useMemo(() => {
    if (!allCourses.length) return [];
    return cartItems.map(id => allCourses.find(c => c.id === id)).filter(Boolean);
  }, [cartItems, allCourses]);

  const cartCount = populatedCartItems.length;
  
  const totalCredits = useMemo(() => {
    return populatedCartItems.reduce((sum, course) => sum + (Number(course.credit) || 0), 0);
  }, [populatedCartItems]);

  const totalPrice = useMemo(() => {
    return populatedCartItems.reduce((sum, course) => sum + (Number(course.price) || 0), 0);
  }, [populatedCartItems]);

  const isInCart = (courseId: number) => {
    return cartItems.includes(courseId);
  };

  const addToCart = async (courseId: number) => {
    if (!user) {
      await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
      return;
    }
    
    if (isInCart(courseId)) {
      showToast('이미 담긴 과목입니다.');
      return;
    }

    // DB Insert
    const { error } = await supabase
      .from('cart_items')
      .insert([{ user_id: user.id, course_id: courseId }]);

    if (error) {
      console.error('Error adding to cart:', error);
      showToast('장바구니 담기에 실패했습니다.');
    } else {
      setCartItems(prev => [...prev, courseId]);
      showToast('장바구니에 담겼습니다.');
    }
  };

  const removeFromCart = async (courseId: number) => {
    if (!user) return;
    
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)
      .eq('course_id', courseId);
      
    if (error) {
      console.error('Error removing from cart:', error);
      showToast('삭제에 실패했습니다.');
    } else {
      setCartItems(prev => prev.filter(id => id !== courseId));
    }
  };

  const clearCart = async () => {
    if (!user) return;
    
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id);
      
    if (error) {
      console.error('Error clearing cart:', error);
      showToast('장바구니 비우기에 실패했습니다.');
    } else {
      setCartItems([]);
    }
  };

  const checkout = async (): Promise<boolean> => {
    if (!user || cartItems.length === 0 || populatedCartItems.length === 0) return false;

    try {
      // 1. Create order record
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{
          user_id: user.id,
          total_credits: totalCredits,
          total_price: totalPrice,
          status: '완료'
        }])
        .select()
        .single();

      if (orderError || !orderData) {
        console.error('Error creating order:', orderError);
        showToast('수강 신청 중 오류가 발생했습니다. 다시 시도해주세요.');
        return false;
      }

      // 2. Prepare items for order_items table (snapshot data)
      const itemsToInsert = populatedCartItems.map(course => ({
        order_id: orderData.id,
        course_id: course.id,
        course_name: course.name,
        professor: course.professor,
        credits: Number(course.credit) || 0,
        price: Number(course.price) || 0
      }));

      // 3. Insert into order_items
      const { error: insertError } = await supabase
        .from('order_items')
        .insert(itemsToInsert);

      if (insertError) {
        console.error('Error creating order items:', insertError);
        showToast('수강 신청 중 오류가 발생했습니다. 다시 시도해주세요.');
        return false;
      }

      // 4. Clear cart_items
      await supabase.from('cart_items').delete().eq('user_id', user.id);
      
      // 5. Update local state
      setCartItems([]);
      showToast('수강 신청이 완료되었습니다!');
      return true;
    } catch (err) {
      console.error(err);
      showToast('수강 신청 중 오류가 발생했습니다. 다시 시도해주세요.');
      return false;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: populatedCartItems,
        cartCount,
        totalCredits,
        totalPrice,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        checkout
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[200] bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl font-bold flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <Info size={18} className="text-[#FF5B22]" />
          {toastMessage}
        </div>
      )}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
