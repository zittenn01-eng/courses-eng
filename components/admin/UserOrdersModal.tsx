'use client';

import React, { useState, useEffect } from 'react';

interface UserOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userEmail: string;
}

export function UserOrdersModal({ isOpen, onClose, userId, userEmail }: UserOrdersModalProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !userId) return;

    const fetchOrders = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/admin/orders?userId=${userId}`);
        const json = await res.json();
        if (json.success && json.data) {
          setOrders(json.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
    setExpandedOrderId(null);
  }, [isOpen, userId]);

  if (!isOpen) return null;

  const toggleAccordion = (id: string) => {
    setExpandedOrderId(prev => prev === id ? null : id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-[900px] max-h-[85vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50">
          <h2 className="text-[20px] font-bold text-gray-900">
            <span className="text-[#4f46e5]">{userEmail}</span> 님의 주문 내역
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-white">
          {isLoading ? (
            <div className="flex items-center justify-center h-[200px] text-gray-400">데이터를 불러오는 중...</div>
          ) : orders.length === 0 ? (
            <div className="flex items-center justify-center h-[200px] text-gray-400">주문 내역이 없습니다.</div>
          ) : (
            <div className="border border-gray-100 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="py-3 px-4 text-[13px] font-bold text-gray-500">주문번호</th>
                    <th className="py-3 px-4 text-[13px] font-bold text-gray-500">주문 일시</th>
                    <th className="py-3 px-4 text-[13px] font-bold text-gray-500 text-center">과목 수</th>
                    <th className="py-3 px-4 text-[13px] font-bold text-gray-500 text-center">총 학점</th>
                    <th className="py-3 px-4 text-[13px] font-bold text-gray-500 text-right">결제 금액</th>
                    <th className="py-3 px-4 text-[13px] font-bold text-gray-500 text-center">상태</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <React.Fragment key={order.id}>
                      <tr 
                        onClick={() => toggleAccordion(order.id)}
                        className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer ${expandedOrderId === order.id ? 'bg-indigo-50/30' : ''}`}
                      >
                        <td className="py-4 px-4 text-[13px] font-bold text-gray-900">
                          {order.id.slice(0, 8)}
                        </td>
                        <td className="py-4 px-4 text-[14px] text-gray-600">
                          {new Date(order.created_at).toLocaleString('ko-KR')}
                        </td>
                        <td className="py-4 px-4 text-[14px] font-medium text-gray-800 text-center">
                          {order.order_items?.length || 0}개
                        </td>
                        <td className="py-4 px-4 text-[14px] font-medium text-gray-800 text-center">
                          {order.total_credits}학점
                        </td>
                        <td className="py-4 px-4 text-[15px] font-bold text-[#4f46e5] text-right">
                          {(order.total_price || 0).toLocaleString()}원
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`px-2 py-1 rounded-md text-[12px] font-bold ${
                            order.status === '완료' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {order.status || '완료'}
                          </span>
                        </td>
                      </tr>
                      
                      {expandedOrderId === order.id && (
                        <tr className="bg-gray-50/80 border-b border-gray-100">
                          <td colSpan={6} className="p-4">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                              <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                  <tr>
                                    <th className="py-2 px-3 text-[12px] font-bold text-gray-500">교과목명</th>
                                    <th className="py-2 px-3 text-[12px] font-bold text-gray-500">담당교수</th>
                                    <th className="py-2 px-3 text-[12px] font-bold text-gray-500 text-center">학점</th>
                                    <th className="py-2 px-3 text-[12px] font-bold text-gray-500 text-right">수강가격</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {order.order_items?.map((item: any) => (
                                    <tr key={item.id} className="border-b border-gray-50 last:border-none">
                                      <td className="py-2.5 px-3 text-[13px] font-bold text-gray-900">{item.course_name}</td>
                                      <td className="py-2.5 px-3 text-[13px] text-gray-600">{item.professor}</td>
                                      <td className="py-2.5 px-3 text-[13px] text-gray-600 text-center">{item.credits}</td>
                                      <td className="py-2.5 px-3 text-[13px] font-medium text-gray-900 text-right">
                                        {(item.price || 0).toLocaleString()}원
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
