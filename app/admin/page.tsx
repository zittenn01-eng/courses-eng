import React from 'react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

// Admin Page should not be cached statically
export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // 1. Data Fetching
  const [
    { count: coursesCount },
    { data: authUsers },
    { data: orders },
    { data: orderItems },
    { data: courses },
    authUserResult
  ] = await Promise.all([
    supabase.from('courses-eng3').select('*', { count: 'exact', head: true }),
    supabase.auth.admin.listUsers(),
    supabase.from('orders').select('id, user_id, total_price, created_at').order('created_at', { ascending: false }),
    supabase.from('order_items').select('order_id, course_id, price'),
    supabase.from('courses-eng3').select('순번, 이수구분'),
    supabase.auth.getUser()
  ]);

  const adminUser = authUserResult.data?.user;
  const lastSignIn = adminUser?.last_sign_in_at 
    ? new Date(adminUser.last_sign_in_at).toLocaleString('ko-KR', {
        year: 'numeric', month: 'long', day: 'numeric', 
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }) 
    : '기록 없음';

  const usersCount = authUsers?.users?.length || 0;

  const now = new Date();
  // 오늘 기준 (자정)
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const todayOrdersCount = orders?.filter(o => new Date(o.created_at).getTime() >= todayStart).length || 0;

  // 이번 달 기준 (1일)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthSales = orders?.filter(o => new Date(o.created_at).getTime() >= monthStart)
                           .reduce((sum, order) => sum + (Number(order.total_price) || 0), 0) || 0;

  // 2. Category Breakdown
  // Map course_id -> category
  const courseCategoryMap = new Map<number, string>();
  courses?.forEach((c: any) => {
    courseCategoryMap.set(c.순번, c.이수구분 || '기타');
  });

  const categoryStats: Record<string, { count: number; total: number }> = {
    '학문의기초': { count: 0, total: 0 },
    '핵심교양': { count: 0, total: 0 },
    '심화교양': { count: 0, total: 0 },
    '기타': { count: 0, total: 0 }
  };

  orderItems?.forEach((item: any) => {
    const category = courseCategoryMap.get(item.course_id) || '기타';
    if (!categoryStats[category]) {
      categoryStats[category] = { count: 0, total: 0 };
    }
    categoryStats[category].count += 1;
    categoryStats[category].total += (Number(item.price) || 0);
  });

  // Filter out empty categories for display, or show all
  const categoriesList = Object.entries(categoryStats).filter(([_, stats]) => stats.count > 0 || _ !== '기타');

  // 3. Recent 5 Orders
  const recentOrders = orders?.slice(0, 5).map(order => {
    // Find user email
    const user = authUsers?.users?.find(u => u.id === order.user_id);
    // Find order item count
    const itemCount = orderItems?.filter(i => i.order_id === order.id).length || 0;
    
    return {
      ...order,
      email: user?.email || '알 수 없는 사용자',
      itemCount
    };
  }) || [];

  return (
    <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto min-h-screen">
      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight">대시보드</h1>
          <p className="text-gray-500 mt-2">전체 서비스 현황을 한눈에 확인하세요.</p>
        </div>
        <div className="text-right">
          <p className="text-[13px] text-gray-400 font-medium">마지막 접속 시간</p>
          <p className="text-[15px] font-bold text-gray-700">{lastSignIn}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="flex items-center gap-2 text-gray-400 font-bold text-[13px] mb-2 uppercase tracking-wider">
            <span>📚</span> 전체 교과목 수
          </span>
          <span className="text-gray-900 font-extrabold text-[32px]">{coursesCount?.toLocaleString() || 0}</span>
        </div>
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="flex items-center gap-2 text-gray-400 font-bold text-[13px] mb-2 uppercase tracking-wider">
            <span>👤</span> 전체 회원 수
          </span>
          <span className="text-gray-900 font-extrabold text-[32px]">{usersCount.toLocaleString()}</span>
        </div>
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="flex items-center gap-2 text-gray-400 font-bold text-[13px] mb-2 uppercase tracking-wider">
            <span>🧾</span> 오늘 수강신청 건수
          </span>
          <span className="text-[#4f46e5] font-extrabold text-[32px]">{todayOrdersCount.toLocaleString()}</span>
        </div>
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="flex items-center gap-2 text-gray-400 font-bold text-[13px] mb-2 uppercase tracking-wider">
            <span>💰</span> 이번 달 총 매출
          </span>
          <span className="text-[#4f46e5] font-extrabold text-[32px]">{monthSales.toLocaleString()}원</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Category Breakdown Table */}
        <div className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-100">
          <h2 className="text-[18px] font-bold text-gray-900 mb-6">이수구분별 수강신청 현황</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="pb-4 text-[13px] font-bold text-gray-400 tracking-wider">이수구분</th>
                  <th className="pb-4 text-[13px] font-bold text-gray-400 tracking-wider text-right">신청된 과목 수</th>
                  <th className="pb-4 text-[13px] font-bold text-gray-400 tracking-wider text-right">결제 금액 합계</th>
                </tr>
              </thead>
              <tbody>
                {categoriesList.map(([category, stats]) => (
                  <tr key={category} className="border-b border-gray-50 last:border-none">
                    <td className="py-4 text-[15px] font-medium text-gray-800">{category}</td>
                    <td className="py-4 text-[15px] font-semibold text-gray-900 text-right">{stats.count.toLocaleString()}개</td>
                    <td className="py-4 text-[15px] font-bold text-[#4f46e5] text-right">{stats.total.toLocaleString()}원</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[18px] font-bold text-gray-900">최근 주문 현황</h2>
            <Link href="/admin/orders" className="text-[13px] font-bold text-[#4f46e5] hover:underline">
              전체 보기
            </Link>
          </div>
          
          <div className="flex-1 flex flex-col gap-3">
            {recentOrders.length === 0 ? (
              <div className="text-center text-gray-400 py-10">최근 주문 내역이 없습니다.</div>
            ) : (
              recentOrders.map(order => (
                <Link 
                  key={order.id} 
                  href="/admin/orders"
                  className="flex items-center justify-between p-4 rounded-[16px] hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-[14px] font-semibold text-gray-900">{order.email}</span>
                    <span className="text-[12px] text-gray-400">
                      {new Date(order.created_at).toLocaleString('ko-KR', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-[13px] font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full group-hover:bg-white transition-colors">
                      {order.itemCount}개 과목
                    </span>
                    <span className="text-[15px] font-bold text-gray-900 w-[100px] text-right">
                      {(order.total_price || 0).toLocaleString()}원
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
