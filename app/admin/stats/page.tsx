import React from 'react';
import { createClient } from '@supabase/supabase-js';
import { StatsDashboard } from '@/components/admin/StatsDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminStatsPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // 1. Fetch raw data
  const [
    { data: orders },
    { data: orderItems },
    { data: courses }
  ] = await Promise.all([
    supabase.from('orders').select('id, created_at, total_price, status'),
    supabase.from('order_items').select('*'),
    supabase.from('courses-eng3').select('순번, 이수구분')
  ]);

  // Use only non-cancelled orders for revenue.
  const validOrders = orders?.filter(o => o.status !== '취소') || [];

  const now = new Date();
  
  // 1. 기간별 매출
  const todayStr = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const currentDayOfWeek = now.getDay();
  const distanceToMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1;
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - distanceToMonday).getTime();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const periodSales = { today: 0, week: 0, month: 0, total: 0 };
  validOrders.forEach(o => {
    const d = new Date(o.created_at).getTime();
    const price = Number(o.total_price) || 0;
    if (d >= todayStr) periodSales.today += price;
    if (d >= weekStart) periodSales.week += price;
    if (d >= monthStart) periodSales.month += price;
    periodSales.total += price;
  });

  // 2. 월별 매출 (최근 6개월)
  const monthlyMap = new Map();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(label, 0);
  }

  validOrders.forEach(o => {
    const d = new Date(o.created_at);
    const label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (monthlyMap.has(label)) {
      monthlyMap.set(label, monthlyMap.get(label) + (Number(o.total_price) || 0));
    }
  });

  const monthlyChartData = Array.from(monthlyMap.entries()).map(([month, sales]) => ({ name: month, 매출: sales }));

  // 3. 이수구분별 수강신청 현황
  const validOrderIds = new Set(validOrders.map(o => o.id));
  const validItems = orderItems?.filter(i => validOrderIds.has(i.order_id)) || [];

  const courseCategoryMap = new Map();
  courses?.forEach((c: any) => courseCategoryMap.set(c.순번, c.이수구분 || '기타'));

  const categoryMap = new Map();
  validItems.forEach((item: any) => {
    const cat = courseCategoryMap.get(item.course_id) || '기타';
    const stats = categoryMap.get(cat) || { count: 0, revenue: 0 };
    stats.count += 1;
    stats.revenue += Number(item.price) || 0;
    categoryMap.set(cat, stats);
  });

  const categoryChartData = Array.from(categoryMap.entries()).map(([name, stats]) => ({
    name, value: stats.count, revenue: stats.revenue
  }));

  // 4. 인기 교과목 TOP 10
  const courseStatsMap = new Map();
  validItems.forEach((item: any) => {
    const id = item.course_id;
    const stats = courseStatsMap.get(id) || { 
      id, name: item.course_name, professor: item.professor, count: 0, totalRevenue: 0 
    };
    stats.count += 1;
    stats.totalRevenue += Number(item.price) || 0;
    courseStatsMap.set(id, stats);
  });

  const topCourses = Array.from(courseStatsMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
    .map((c, i) => ({ ...c, rank: i + 1 }));

  return (
    <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto min-h-screen">
      <div className="mb-10">
        <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight">정산 및 매출 현황</h1>
        <p className="text-gray-500 mt-2">전체 매출 및 등록 통계를 확인하고 데이터를 다운로드하세요.</p>
      </div>

      <StatsDashboard 
        periodSales={periodSales} 
        monthlyChartData={monthlyChartData}
        categoryChartData={categoryChartData}
        topCourses={topCourses}
        allOrders={orders || []}
        allOrderItems={orderItems || []}
      />
    </div>
  );
}
