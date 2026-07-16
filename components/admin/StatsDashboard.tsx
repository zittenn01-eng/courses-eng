'use client';

import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

interface StatsDashboardProps {
  periodSales: { today: number; week: number; month: number; total: number };
  monthlyChartData: any[];
  categoryChartData: any[];
  topCourses: any[];
  allOrders: any[];
  allOrderItems: any[];
}

const COLORS = ['#4f46e5', '#FACC15', '#4ADE80', '#60A5FA', '#A78BFA'];

export function StatsDashboard({ 
  periodSales, monthlyChartData, categoryChartData, topCourses, allOrders, allOrderItems 
}: StatsDashboardProps) {
  
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleExportCSV = () => {
    if (!startDate || !endDate) {
      alert('기간을 모두 선택해주세요.');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const filteredOrders = allOrders.filter(o => {
      const d = new Date(o.created_at);
      return d >= start && d <= end && o.status !== '취소';
    });

    if (filteredOrders.length === 0) {
      alert('해당 기간에 정산할 주문 내역이 없습니다.');
      return;
    }

    const validOrderIds = new Set(filteredOrders.map(o => o.id));
    const filteredItems = allOrderItems.filter(i => validOrderIds.has(i.order_id));

    const headers = ['주문일시', '주문번호', '상태', '교과목명', '담당교수', '학점', '수강가격'];
    const rows: string[] = [];
    rows.push(headers.join(','));

    // Map items to orders
    const itemsByOrder = new Map();
    filteredItems.forEach(i => {
      if (!itemsByOrder.has(i.order_id)) itemsByOrder.set(i.order_id, []);
      itemsByOrder.get(i.order_id).push(i);
    });

    filteredOrders.forEach(order => {
      const dateStr = new Date(order.created_at).toLocaleString('ko-KR');
      const orderId = order.id.slice(0, 8);
      const items = itemsByOrder.get(order.id) || [];
      
      if (items.length === 0) {
        // Just order
        rows.push(`${dateStr},${orderId},${order.status},-,-,-,0`);
      } else {
        items.forEach((item: any) => {
          const courseName = `"${(item.course_name || '').replace(/"/g, '""')}"`;
          const professor = `"${(item.professor || '').replace(/"/g, '""')}"`;
          const credits = item.credits || 0;
          const price = item.price || 0;
          rows.push(`${dateStr},${orderId},${order.status},${courseName},${professor},${credits},${price}`);
        });
      }
    });

    const csvContent = "\uFEFF" + rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `settlement_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* 1. 기간별 매출 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="text-gray-400 font-bold text-[13px] mb-2 tracking-wider">오늘 매출</span>
          <span className="text-gray-900 font-extrabold text-[32px]">{periodSales.today.toLocaleString()}원</span>
        </div>
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="text-gray-400 font-bold text-[13px] mb-2 tracking-wider">이번 주 매출</span>
          <span className="text-gray-900 font-extrabold text-[32px]">{periodSales.week.toLocaleString()}원</span>
        </div>
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="text-gray-400 font-bold text-[13px] mb-2 tracking-wider">이번 달 매출</span>
          <span className="text-gray-900 font-extrabold text-[32px]">{periodSales.month.toLocaleString()}원</span>
        </div>
        <div className="bg-[#1e293b] rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col justify-center">
          <span className="text-gray-300 font-bold text-[13px] mb-2 tracking-wider">전체 매출 합계</span>
          <span className="text-[#4f46e5] font-extrabold text-[32px]">{periodSales.total.toLocaleString()}원</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 2. 월별 매출 차트 */}
        <div className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-100">
          <h2 className="text-[18px] font-bold text-gray-900 mb-6">최근 6개월 월별 매출</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value.toLocaleString()}`} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }} 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => {
                    const num = typeof value === 'number' ? value : Number(value) || 0;
                    return [`${num.toLocaleString()}원`, '매출'];
                  }}
                />
                <Bar dataKey="매출" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. 이수구분별 수강신청 현황 */}
        <div className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-100 flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[18px] font-bold text-gray-900">이수구분별 신청 건수 현황</h2>
          </div>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any, name: any, props: any) => [
                    `${value}건 (매출: ${props.payload.revenue.toLocaleString()}원)`, 
                    name
                  ]}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. 인기 교과목 TOP 10 & 5. 정산 데이터 다운로드 */}
      <div className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-100 flex flex-col">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-[18px] font-bold text-gray-900">인기 교과목 TOP 10</h2>
          <button 
            onClick={() => setIsExportModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white font-bold px-5 py-2.5 rounded-xl text-[14px] transition-colors shadow-sm flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            정산 데이터 다운로드
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="py-3 px-4 text-[13px] font-bold text-gray-400 tracking-wider text-center">순위</th>
                <th className="py-3 px-4 text-[13px] font-bold text-gray-400 tracking-wider">교과목명</th>
                <th className="py-3 px-4 text-[13px] font-bold text-gray-400 tracking-wider">담당교수</th>
                <th className="py-3 px-4 text-[13px] font-bold text-gray-400 tracking-wider text-center">신청 횟수</th>
                <th className="py-3 px-4 text-[13px] font-bold text-gray-400 tracking-wider text-right">총 수강가격 합계</th>
              </tr>
            </thead>
            <tbody>
              {topCourses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-400">데이터가 없습니다.</td>
                </tr>
              ) : (
                topCourses.map((c) => (
                  <tr key={c.id} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[13px] font-bold ${
                        c.rank === 1 ? 'bg-yellow-100 text-yellow-700' :
                        c.rank === 2 ? 'bg-gray-200 text-gray-700' :
                        c.rank === 3 ? 'bg-indigo-100 text-indigo-700' :
                        'bg-gray-50 text-gray-500'
                      }`}>
                        {c.rank}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-[14px] font-bold text-gray-900">{c.name}</td>
                    <td className="py-4 px-4 text-[14px] text-gray-600">{c.professor}</td>
                    <td className="py-4 px-4 text-[14px] font-medium text-gray-800 text-center">{c.count}회</td>
                    <td className="py-4 px-4 text-[14px] font-bold text-[#4f46e5] text-right">
                      {c.totalRevenue.toLocaleString()}원
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-[400px] p-6">
            <h3 className="text-[18px] font-bold text-gray-900 mb-4">정산 데이터 다운로드</h3>
            <p className="text-[13px] text-gray-500 mb-6">다운로드할 정산 기간을 선택해주세요. 해당 기간 동안의 완료된 주문 내역이 CSV로 다운로드됩니다.</p>
            
            <div className="flex flex-col gap-4 mb-8">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-gray-700">시작일</label>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-[14px] text-gray-700 outline-none focus:border-[#4f46e5] transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-gray-700">종료일</label>
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-[14px] text-gray-700 outline-none focus:border-[#4f46e5] transition-colors"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setIsExportModalOpen(false)}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-[14px] transition-colors"
              >
                취소
              </button>
              <button 
                onClick={handleExportCSV}
                className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-[14px] transition-colors"
              >
                다운로드
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
