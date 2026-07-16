'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { CourseModal } from './CourseModal';

export function CourseManager() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('name'); // 'name' or 'professor'
  const [categoryMain, setCategoryMain] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);

  // Fetch Courses
  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/courses');
      const json = await res.json();
      if (json.data) {
        setCourses(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Filter Data
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      // 1. Search filter
      const q = searchQuery.toLowerCase();
      if (q) {
        if (searchType === 'name' && !c.교과목명?.toLowerCase().includes(q)) return false;
        if (searchType === 'professor' && !c.해당교수?.toLowerCase().includes(q)) return false;
      }
      
      // 2. Category Filter
      if (categoryMain && c.이수구분 !== categoryMain) return false;

      return true;
    });
  }, [courses, searchQuery, searchType, categoryMain]);

  // Sort Data
  const [sortField, setSortField] = useState<'이수구분' | '이수영역' | ''>('');
  
  const sortedCourses = useMemo(() => {
    let result = [...filteredCourses];
    if (sortField) {
      result.sort((a, b) => {
        const valA = a[sortField] || '';
        const valB = b[sortField] || '';
        return valA.localeCompare(valB);
      });
    }
    return result;
  }, [filteredCourses, sortField]);

  // Pagination Logic
  const totalPages = Math.ceil(sortedCourses.length / ITEMS_PER_PAGE) || 1;
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedCourses.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedCourses, currentPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, searchType, categoryMain]);

  // Handlers
  const handleSave = async (formData: any) => {
    const isEdit = !!formData.순번;
    const url = '/api/admin/courses';
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    const json = await res.json();
    if (!json.success) {
      throw new Error(json.error || '저장 실패');
    }

    // Refresh
    await fetchCourses();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('이 교과목을 삭제하시겠습니까?')) return;

    try {
      const res = await fetch(`/api/admin/courses?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || '삭제 실패');
      
      // Refresh
      await fetchCourses();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openAddModal = () => {
    setEditingCourse(null);
    setIsModalOpen(true);
  };

  const openEditModal = (course: any) => {
    setEditingCourse(course);
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
      
      {/* Header & Controls */}
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-[20px] font-bold text-gray-900">교과목 관리</h2>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            value={searchType} 
            onChange={(e) => setSearchType(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-[14px] text-gray-700 outline-none"
          >
            <option value="name">교과목명</option>
            <option value="professor">담당교수</option>
          </select>
          
          <input 
            type="text" 
            placeholder="검색어 입력..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-[14px] text-gray-700 outline-none w-[200px]"
          />

          <select 
            value={categoryMain} 
            onChange={(e) => setCategoryMain(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-[14px] text-gray-700 outline-none"
          >
            <option value="">전체 이수구분</option>
            <option value="학문의기초">학문의기초</option>
            <option value="핵심교양">핵심교양</option>
            <option value="심화교양">심화교양</option>
            <option value="전공필수">전공필수</option>
            <option value="전공선택">전공선택</option>
          </select>

          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as any)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-[14px] text-gray-700 outline-none"
          >
            <option value="">기본 정렬</option>
            <option value="이수구분">이수구분순 정렬</option>
            <option value="이수영역">이수영역순 정렬</option>
          </select>

          <button 
            onClick={openAddModal}
            className="bg-[#4f46e5] hover:bg-[#4f46e5]/90 text-white font-bold px-5 py-2 rounded-xl text-[14px] transition-colors shadow-sm ml-auto md:ml-2"
          >
            + 교과목 추가
          </button>
        </div>
      </div>

      {/* Table Area */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-400">데이터를 불러오는 중...</div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="bg-white sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">이수구분</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">이수영역</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">교과목명</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">담당교수</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">학점</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">정원</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">수강인원(장바구니)</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-right">수강가격</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">관리</th>
              </tr>
            </thead>
            <tbody>
              {paginatedCourses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-400">검색 결과가 없습니다.</td>
                </tr>
              ) : (
                paginatedCourses.map((c) => (
                  <tr key={c.순번} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6 text-[14px] text-gray-600">{c.이수구분}</td>
                    <td className="py-4 px-6 text-[14px] text-gray-600">{c.이수영역}</td>
                    <td className="py-4 px-6 text-[15px] font-bold text-gray-900">{c.교과목명}</td>
                    <td className="py-4 px-6 text-[14px] font-medium text-gray-800">{c.해당교수}</td>
                    <td className="py-4 px-6 text-[14px] text-gray-600 text-center">{c.학점}</td>
                    <td className="py-4 px-6 text-[14px] text-gray-600 text-center">{c.정원}</td>
                    <td className="py-4 px-6 text-[14px] font-bold text-blue-600 text-center">{c.cartCount || 0}명</td>
                    <td className="py-4 px-6 text-[14px] font-bold text-[#4f46e5] text-right">
                      {c.수강가격?.toLocaleString() || 0}원
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => openEditModal(c)}
                          className="px-3 py-1.5 rounded-lg text-[13px] font-bold text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          수정
                        </button>
                        <button 
                          onClick={() => handleDelete(c.순번)}
                          className="px-3 py-1.5 rounded-lg text-[13px] font-bold text-red-600 hover:bg-red-50 transition-colors"
                        >
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
        <span className="text-[13px] text-gray-500 font-medium">
          총 <strong className="text-gray-900">{filteredCourses.length}</strong>건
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

      <CourseModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingCourse}
        onSave={handleSave}
      />
    </div>
  );
}
