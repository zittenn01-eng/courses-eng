import React from 'react';
import { OrderManager } from '@/components/admin/OrderManager';

export const metadata = {
  title: '주문 관리 - INU 관리자',
};

export default function AdminOrdersPage() {
  return (
    <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto h-[100vh] flex flex-col">
      <div className="mb-8">
        <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight">주문 관리</h1>
        <p className="text-gray-500 mt-2">전체 수강신청 주문 내역을 필터링하고 엑셀로 다운로드할 수 있습니다.</p>
      </div>

      <div className="flex-1 min-h-0">
        <OrderManager />
      </div>
    </div>
  );
}
