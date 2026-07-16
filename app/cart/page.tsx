'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useOrder } from '@/contexts/OrderContext';
import { createClient } from '@/lib/supabase/client';
import { loadTossPayments, ANONYMOUS } from '@tosspayments/tosspayments-sdk';
import { X, ChevronLeft, ChevronRight, Home, Trash2, ShoppingCart } from 'lucide-react';

const CartItemCard = ({ course, onRemove }: { course: any, onRemove: (id: number) => void }) => (
  <div className="bg-white/60 backdrop-blur-xl border-2 border-white/60 hover:border-[#FF5B22] rounded-2xl p-5 flex flex-col gap-5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_36px_-8px_rgba(255,91,34,0.25)] hover:ring-4 hover:ring-[#FF5B22]/20 transform hover:-translate-y-2 transition-all duration-300 ease-out relative group h-full">
    <div className="flex justify-between items-start gap-2">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold text-white bg-gray-800 px-2 py-0.5 rounded-full">{course.categoryMain}</span>
          <span className="text-[10px] font-bold text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full shadow-sm">{course.categorySub}</span>
        </div>
        <h3 className="font-bold text-[16px] text-gray-900 leading-tight line-clamp-2 mt-2">
          {course.name}
        </h3>
      </div>
      <button 
        onClick={() => onRemove(course.id)}
        className="flex-shrink-0 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
        title="삭제"
      >
        <X size={18} strokeWidth={2.5} />
      </button>
    </div>
    
    <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-[13px] bg-white/40 p-3 rounded-xl border border-white/60 flex-1 group-hover:bg-white/70 transition-colors duration-300 mt-auto">
      <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">담당교수</span><span className="font-semibold text-gray-700">{course.professor}</span></div>
      <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">시간표</span><span className="font-semibold text-gray-700">{course.schedule}</span></div>
      <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">학점</span><span className="font-semibold text-gray-700">{course.credit}학점</span></div>
      <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">성적평가</span><span className="font-semibold text-gray-700">{course.evaluation}</span></div>
      <div className="flex flex-col gap-0.5 col-span-2 pt-1 border-t border-gray-100/50">
        <span className="text-gray-400 text-[11px] font-medium tracking-wider">수강가격</span>
        <span className="font-bold text-[#FF5B22] text-[15px] group-hover:scale-105 origin-left transition-transform duration-300">{(course.price || 0).toLocaleString()}원</span>
      </div>
    </div>
  </div>
);

export default function CartPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { cartItems, cartCount, totalCredits, totalPrice, removeFromCart, clearCart } = useCart();
  const { placeOrder } = useOrder();
  const supabase = createClient();
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);

  const handleCheckout = async () => {
    if (window.confirm(`총 ${cartCount}과목, ${totalCredits}학점, ${totalPrice.toLocaleString()}원을 수강 신청하시겠습니까?`)) {
      setIsCheckoutLoading(true);
      try {
        const tossPayments = await loadTossPayments(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!);
        const payment = tossPayments.payment({ customerKey: user?.id || ANONYMOUS });
        const orderId = crypto.randomUUID();
        const orderName = cartCount > 1 
          ? `${cartItems[0].name} 외 ${cartCount - 1}건` 
          : cartItems[0].name;

        await payment.requestPayment({
          method: 'CARD',
          amount: { currency: 'KRW', value: totalPrice },
          orderId,
          orderName,
          customerName: user?.user_metadata?.full_name || user?.user_metadata?.name || 'Customer',
          customerEmail: user?.email || '',
          successUrl: `${window.location.origin}/orders/success`,
          failUrl: `${window.location.origin}/orders/fail`,
        });
      } catch (error: any) {
        if (error?.message === '취소되었습니다.' || error?.code === 'USER_CANCEL') {
          console.log('사용자가 결제를 취소했습니다.');
        } else {
          console.error('Payment request failed:', error);
        }
        setIsCheckoutLoading(false);
      }
    }
  };

  const handleOrderClick = async () => {
    if (user) {
      router.push('/orders');
    } else {
      await supabase.auth.signInWithOAuth({ 
        provider: 'google', 
        options: { redirectTo: window.location.origin + '/orders' } 
      });
    }
  };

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

  if (loading || !user) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center bg-[#F2F2F2]">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#FF5B22] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-bold">로그인 정보를 확인 중입니다...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 lg:p-12 w-full max-w-[1600px] mx-auto relative min-h-screen">

      
      <div className="relative z-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium mb-6 bg-white/50 backdrop-blur-md px-5 py-3 rounded-full border border-gray-100 shadow-sm w-fit">
          <button onClick={() => router.push('/')} className="hover:text-gray-900 flex items-center gap-1">
            <Home size={14} /> 홈
          </button>
          <ChevronRight size={14} className="text-gray-300" />
          <span className="text-gray-900 font-bold">내 장바구니</span>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-200/50">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push('/')} 
              className="p-2.5 bg-white/50 hover:bg-white rounded-xl shadow-sm border border-white/60 transition-all text-gray-500 hover:text-[#FF5B22] group"
            >
              <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
            </button>
            <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
              내 장바구니
              <span className="text-gray-400 font-medium text-[20px]">· {cartCount}과목</span>
            </h1>
          </div>
          <button onClick={handleOrderClick} className="p-2.5 bg-white/40 hover:bg-white rounded-xl shadow-sm border border-white/60 transition-all text-gray-500 hover:text-[#FF5B22] font-semibold text-sm">
            주문내역
          </button>
        </div>

        {cartCount === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white/40 rounded-[32px] border border-white/60 backdrop-blur-xl shadow-sm">
            <div className="w-24 h-24 bg-white/80 rounded-full flex items-center justify-center mb-6 shadow-sm border border-white">
              <ShoppingCart size={40} className="text-gray-300" />
            </div>
            <p className="text-gray-600 font-bold text-[20px] mb-8">담긴 과목이 없습니다.</p>
            <button 
              onClick={() => router.push('/')} 
              className="bg-[#1F1F1F] hover:bg-[#FF5B22] text-white px-10 py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center gap-2 hover:-translate-y-1"
            >
              과목 둘러보기
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {cartItems.map(course => (
                <CartItemCard key={course.id} course={course} onRemove={removeFromCart} />
              ))}
            </div>
            
            {/* Summary area */}
            <div className="flex justify-end">
              <div className="bg-white/70 backdrop-blur-xl border-2 border-white p-8 rounded-[24px] shadow-[0_8px_32px_rgba(0,0,0,0.05)] w-full max-w-[420px]">
                <h3 className="text-[18px] font-extrabold text-gray-900 mb-6 border-b border-gray-200/50 pb-4">
                  결제 예상 금액
                </h3>
                
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center text-gray-600">
                    <span className="font-bold text-[15px]">총 학점</span>
                    <span className="font-extrabold text-gray-900 text-[18px]">{totalCredits}학점</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-600 pt-2">
                    <span className="font-bold text-[15px]">총 수강가격</span>
                    <span className="font-extrabold text-[#FF5B22] text-[26px]">
                      {totalPrice.toLocaleString()}원
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => { 
                      if(window.confirm('장바구니를 모두 비우시겠습니까?')) {
                        clearCart(); 
                      }
                    }}
                    className="px-6 py-4 bg-white/60 hover:bg-red-50 hover:text-red-500 text-gray-600 border border-white hover:border-red-100 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 flex-[0.7]"
                  >
                    <Trash2 size={18} /> 
                    전체 삭제
                  </button>
                  <button 
                    onClick={handleCheckout}
                    disabled={isCheckoutLoading}
                    className={`px-6 py-4 rounded-xl font-bold transition-all flex-1 shadow-md flex items-center justify-center gap-2
                      ${isCheckoutLoading 
                        ? 'bg-gray-400 text-white cursor-not-allowed' 
                        : 'bg-[#1F1F1F] hover:bg-[#FF5B22] text-white hover:shadow-xl hover:-translate-y-0.5'
                      }`}
                  >
                    {isCheckoutLoading && (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    )}
                    {isCheckoutLoading ? '신청 중...' : '수강 신청'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
