'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useOrder } from '@/contexts/OrderContext';
import { createClient } from '@/lib/supabase/client';

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuth();
  const { cartItems, clearCart } = useCart();
  const { fetchOrders } = useOrder();
  const supabase = createClient();
  const hasConfirmed = useRef(false);

  useEffect(() => {
    if (!loading && !user) {
      const triggerLogin = async () => {
        await supabase.auth.signInWithOAuth({ 
          provider: 'google', 
          options: { redirectTo: window.location.origin } 
        });
      };
      triggerLogin();
      router.push('/');
    }
  }, [user, loading, router, supabase]);

  useEffect(() => {
    if (loading || !user || cartItems.length === 0 || hasConfirmed.current) return;
    
    const paymentKey = searchParams.get('paymentKey');
    const orderId = searchParams.get('orderId');
    const amount = searchParams.get('amount');

    if (!paymentKey || !orderId || !amount) {
      alert('유효하지 않은 결제 정보입니다.');
      router.push('/orders/fail');
      return;
    }

    hasConfirmed.current = true;

    const confirmPayment = async () => {
      try {
        const response = await fetch('/api/orders/confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: Number(amount),
            userId: user.id,
            cartItems: cartItems.map(item => ({
              course_id: item.id,
              course_name: item.name,
              professor: item.professor,
              credits: item.credit,
              price: item.price
            }))
          }),
        });

        if (response.ok) {
          clearCart();
          await fetchOrders();
          alert('수강 신청이 완료되었습니다!');
          router.push('/orders');
        } else {
          alert('결제 승인 중 오류가 발생했습니다.');
          router.push('/orders/fail');
        }
      } catch (error) {
        console.error('Payment confirmation error:', error);
        alert('결제 승인 중 오류가 발생했습니다.');
        router.push('/orders/fail');
      }
    };

    confirmPayment();
  }, [user, loading, searchParams, router, clearCart, cartItems, fetchOrders]);

  return (
    <div className="flex-1 min-h-screen flex items-center justify-center bg-[#F2F2F2]">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#FF5B22] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-bold">결제 승인 중입니다...</p>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 min-h-screen flex items-center justify-center bg-[#F2F2F2]">
        <div className="w-12 h-12 border-4 border-[#FF5B22] border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
