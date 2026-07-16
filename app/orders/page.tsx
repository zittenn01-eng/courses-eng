'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useOrder } from '@/contexts/OrderContext';
import { createClient } from '@/lib/supabase/client';
import { ChevronLeft, ChevronRight, Home, Package, CheckCircle2, Clock, Trash2 } from 'lucide-react';

const OrderItemCard = ({ item }: { item: any }) => (
  <div className="flex flex-col gap-2 py-3 border-b border-gray-100/60 last:border-0">
    <div className="flex justify-between items-start">
      <h4 className="font-bold text-gray-800 text-[15px]">{item.course_name}</h4>
      <span className="font-bold text-[#FF5B22] text-[14px]">{(item.price || 0).toLocaleString()}원</span>
    </div>
    <div className="flex items-center gap-4 text-[13px] text-gray-500">
      <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span>담당교수: {item.professor}</span>
      <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span>학점: {item.credits}학점</span>
    </div>
  </div>
);

const OrderCard = ({ order }: { order: any }) => (
  <div className="bg-white/60 backdrop-blur-xl border-2 border-white/60 rounded-[24px] p-6 flex flex-col gap-4 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)] hover:shadow-xl hover:border-white/80 transition-all duration-300 relative group w-full mb-6">
    <div className="flex justify-between items-center border-b border-gray-200/50 pb-4">
      <div className="flex items-center gap-2 text-gray-500 text-[14px] font-medium">
        <Clock size={16} />
        {new Date(order.created_at).toLocaleString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </div>
      <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-3 py-1 rounded-full text-[13px] font-bold border border-green-100 shadow-sm">
        <CheckCircle2 size={14} />
        {order.status}
      </div>
    </div>

    <div className="flex flex-col">
      {order.order_items?.map((item: any) => (
        <OrderItemCard key={item.id} item={item} />
      ))}
    </div>

    <div className="bg-white/40 p-4 rounded-xl border border-white/60 mt-2 flex justify-between items-center shadow-sm">
      <span className="text-gray-500 font-bold text-[14px]">총 {order.order_items?.length || 0}과목 · {order.total_credits}학점</span>
      <span className="font-extrabold text-gray-900 text-[20px]">{order.total_price.toLocaleString()}원</span>
    </div>
  </div>
);

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { orders, orderCount, clearOrders } = useOrder();
  const supabase = createClient();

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
      <div className="flex-1 min-h-screen flex items-center justify-center relative z-10 bg-[#F2F2F2]">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#FF5B22] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-bold">로그인 정보를 확인 중입니다...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 lg:p-12 w-full max-w-[1600px] mx-auto relative min-h-screen z-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 font-medium mb-6 bg-white/50 backdrop-blur-md px-5 py-3 rounded-full border border-gray-100 shadow-sm w-fit">
        <button onClick={() => router.push('/')} className="hover:text-gray-900 flex items-center gap-1">
          <Home size={14} /> 홈
        </button>
        <ChevronRight size={14} className="text-gray-300" />
        <span className="text-gray-900 font-bold">주문내역</span>
      </div>

      <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-200/50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/')} 
            className="p-2.5 bg-white/50 hover:bg-white rounded-xl shadow-sm border border-white/60 transition-all text-gray-500 hover:text-[#FF5B22] group"
          >
            <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            주문내역
            {orderCount > 0 && <span className="text-gray-400 font-medium text-[20px]">· {orderCount}건</span>}
          </h1>
        </div>
        
        {orderCount > 0 && (
          <button 
            onClick={async () => {
              if (window.confirm('정말 모든 주문 내역을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
                await clearOrders();
                alert('모든 주문 내역이 삭제되었습니다.');
              }
            }}
            className="px-4 py-2 bg-white hover:bg-red-50 text-gray-500 hover:text-red-500 border border-gray-200 hover:border-red-100 rounded-xl font-bold transition-all shadow-sm flex items-center gap-2 text-sm"
          >
            <Trash2 size={16} /> 전체 삭제
          </button>
        )}
      </div>

      {orderCount === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 bg-white/40 rounded-[32px] border border-white/60 backdrop-blur-xl shadow-sm">
          <div className="w-24 h-24 bg-white/80 rounded-full flex items-center justify-center mb-6 shadow-sm border border-white">
            <Package size={40} className="text-gray-300" />
          </div>
          <p className="text-gray-600 font-bold text-[20px] mb-8">아직 주문한 내역이 없습니다.</p>
          <button 
            onClick={() => router.push('/')} 
            className="bg-[#1F1F1F] hover:bg-[#FF5B22] text-white px-10 py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center gap-2 hover:-translate-y-1"
          >
            홈으로 돌아가기
          </button>
        </div>
      ) : (
        <div className="flex flex-col max-w-4xl mx-auto">
          {orders.map(order => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
