'use client';

import React, { useState, useEffect, useMemo } from 'react';

export function OrderManager() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [emailSearch, setEmailSearch] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  // Accordion State
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Fetch Orders
  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/orders');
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

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filter Data
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // 1. Date Range
      if (startDate) {
        if (new Date(order.created_at) < new Date(startDate)) return false;
      }
      if (endDate) {
        // Include the entire end date day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        if (new Date(order.created_at) > end) return false;
      }
      // 2. Status
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      // 3. Name or Email
      if (emailSearch) {
        const query = emailSearch.toLowerCase();
        if (!order.email.toLowerCase().includes(query) && 
            !order.display_name?.toLowerCase().includes(query)) {
          return false;
        }
      }
      
      return true;
    });
  }, [orders, startDate, endDate, statusFilter, emailSearch]);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE) || 1;
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrders.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOrders, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
    setExpandedOrderId(null);
  }, [startDate, endDate, statusFilter, emailSearch]);

  const toggleAccordion = (id: string) => {
    setExpandedOrderId(prev => prev === id ? null : id);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (filteredOrders.length === 0) return alert('다운로드할 데이터가 없습니다.');

    const headers = ['주문일시', '사용자이메일', '교과목명', '담당교수', '학점', '수강가격'];
    const rows: string[] = [];
    rows.push(headers.join(','));

    filteredOrders.forEach(order => {
      const dateStr = new Date(order.created_at).toLocaleString('ko-KR');
      const email = order.email;
      
      order.order_items?.forEach((item: any) => {
        const courseName = `"${(item.course_name || '').replace(/"/g, '""')}"`;
        const professor = `"${(item.professor || '').replace(/"/g, '""')}"`;
        const credits = item.credits || 0;
        const price = item.price || 0;
        
        rows.push(`${dateStr},${email},${courseName},${professor},${credits},${price}`);
      });
    });

    const csvContent = "\uFEFF" + rows.join('\n'); // Add BOM for Excel UTF-8 compatibility
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `orders_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>, id: string) => {
    e.stopPropagation(); // Prevent accordion toggle
    const newStatus = e.target.value;
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });
      const json = await res.json();
      if (json.success) {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
      } else {
        alert(json.error || '상태 변경 실패');
      }
    } catch (err: any) {
      alert('오류가 발생했습니다: ' + err.message);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
      
      {/* Header & Filters */}
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-[20px] font-bold text-gray-900">전체 주문 내역</h2>
          <button 
            onClick={handleExportCSV}
            className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-xl text-[13px] transition-colors shadow-sm flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            엑셀 다운로드
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
            <span className="text-[12px] font-bold text-gray-400">기간</span>
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-[14px] text-gray-700 outline-none bg-transparent"
            />
            <span className="text-gray-400">~</span>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="text-[14px] text-gray-700 outline-none bg-transparent"
            />
          </div>

          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-[14px] text-gray-700 outline-none"
          >
            <option value="all">전체 상태</option>
            <option value="완료">완료</option>
            <option value="취소">취소</option>
          </select>

          <input 
            type="text" 
            placeholder="신청자명 또는 이메일 검색..." 
            value={emailSearch}
            onChange={(e) => setEmailSearch(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-[14px] text-gray-700 outline-none w-[240px]"
          />
        </div>
      </div>

      {/* Table Area */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-400">데이터를 불러오는 중...</div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead className="bg-white sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">주문번호</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">신청자명</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">주문 일시</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">신청 과목 수</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">총 학점</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-right">총 결제 금액</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">상태 관리</th>
              </tr>
            </thead>
            <tbody>
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">조건에 맞는 주문 내역이 없습니다.</td>
                </tr>
              ) : (
                paginatedOrders.map((order) => (
                  <React.Fragment key={order.id}>
                    {/* Main Row */}
                    <tr 
                      onClick={() => toggleAccordion(order.id)}
                      className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer ${expandedOrderId === order.id ? 'bg-indigo-50/30' : ''}`}
                    >
                      <td className="py-4 px-6 text-[14px] font-medium text-gray-900">
                        {order.id.slice(0, 8)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-bold text-gray-900">{order.display_name}</span>
                          <span className="text-[12px] text-gray-500">{order.email}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-[14px] text-gray-600">
                        {new Date(order.created_at).toLocaleString('ko-KR', {
                          year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td className="py-4 px-6 text-[14px] text-gray-600 text-center">{(order.order_items?.length || 0)}개</td>
                      <td className="py-4 px-6 text-[14px] font-medium text-gray-800 text-center">{order.total_credits}학점</td>
                      <td className="py-4 px-6 text-[15px] font-bold text-[#4f46e5] text-right">
                        {(order.total_price || 0).toLocaleString()}원
                      </td>
                      <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                        <select 
                          value={order.status || '완료'} 
                          onChange={(e) => handleStatusChange(e, order.id)}
                          className={`px-2 py-1.5 rounded-lg text-[12px] font-bold outline-none cursor-pointer border ${
                            order.status === '취소' 
                              ? 'bg-gray-100 text-gray-600 border-gray-200' 
                              : 'bg-green-50 text-green-700 border-green-200'
                          }`}
                        >
                          <option value="완료">완료</option>
                          <option value="취소">취소</option>
                        </select>
                      </td>
                    </tr>
                    
                    {/* Expanded Row */}
                    {expandedOrderId === order.id && (
                      <tr className="bg-gray-50/80 border-b border-gray-100">
                        <td colSpan={8} className="p-6">
                          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full text-left">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="py-2.5 px-4 text-[12px] font-bold text-gray-500">교과목명</th>
                                  <th className="py-2.5 px-4 text-[12px] font-bold text-gray-500">담당교수</th>
                                  <th className="py-2.5 px-4 text-[12px] font-bold text-gray-500 text-center">학점</th>
                                  <th className="py-2.5 px-4 text-[12px] font-bold text-gray-500 text-right">수강가격</th>
                                </tr>
                              </thead>
                              <tbody>
                                {order.order_items?.map((item: any) => (
                                  <tr key={item.id} className="border-t border-gray-50">
                                    <td className="py-3 px-4 text-[13px] font-bold text-gray-900">{item.course_name}</td>
                                    <td className="py-3 px-4 text-[13px] text-gray-600">{item.professor}</td>
                                    <td className="py-3 px-4 text-[13px] text-gray-600 text-center">{item.credits}</td>
                                    <td className="py-3 px-4 text-[13px] font-medium text-gray-900 text-right">
                                      {(item.price || 0).toLocaleString()}원
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot className="bg-gray-50 border-t border-gray-100">
                                <tr>
                                  <td colSpan={2} className="py-3 px-4 text-[13px] font-bold text-gray-900 text-right">합계</td>
                                  <td className="py-3 px-4 text-[14px] font-bold text-gray-900 text-center">{order.total_credits}</td>
                                  <td className="py-3 px-4 text-[14px] font-bold text-[#4f46e5] text-right">
                                    {(order.total_price || 0).toLocaleString()}원
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
        <span className="text-[13px] text-gray-500 font-medium">
          총 <strong className="text-gray-900">{filteredOrders.length}</strong>건
        </span>
        <div className="flex items-center gap-1">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors text-gray-600"
          >
            ←
          </button>
          <span className="text-[13px] font-bold text-gray-900 px-3">
            {currentPage} / {totalPages}
          </span>
          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors text-gray-600"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
