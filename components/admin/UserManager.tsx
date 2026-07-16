'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { UserOrdersModal } from './UserOrdersModal';

export function UserManager() {
  const [users, setUsers] = useState<any[]>([]);
  const [currentAdminId, setCurrentAdminId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{ id: string; email: string } | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const json = await res.json();
      if (json.success && json.data) {
        setUsers(json.data);
        setCurrentAdminId(json.currentAdminId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!window.confirm(`이 사용자의 권한을 '${newRole}'(으)로 변경하시겠습니까?`)) return;

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole })
      });
      const json = await res.json();

      if (!json.success) {
        throw new Error(json.error || '권한 변경 실패');
      }

      // Refresh data
      await fetchUsers();
      alert('권한이 성공적으로 변경되었습니다.');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openOrdersModal = (user: any) => {
    setSelectedUser({ id: user.id, email: user.email });
    setIsModalOpen(true);
  };

  // Filter Data
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(u => 
      u.email.toLowerCase().includes(query) || 
      (u.name && u.name.toLowerCase().includes(query))
    );
  }, [users, searchQuery]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  return (
    <div className="flex flex-col h-full bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
      
      {/* Header & Controls */}
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-[20px] font-bold text-gray-900">사용자 목록</h2>
        
        <div className="flex items-center gap-3">
          <input 
            type="text" 
            placeholder="이름 또는 이메일 검색..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-[14px] text-gray-700 outline-none w-[250px]"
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
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">프로필</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">이름</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">이메일</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider">가입일</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">수강신청 횟수</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-right">총 결제금액</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">역할(Role)</th>
                <th className="py-4 px-6 text-[13px] font-bold text-gray-400 tracking-wider text-center">관리</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">조건에 맞는 사용자가 없습니다.</td>
                </tr>
              ) : (
                paginatedUsers.map((u) => (
                  <tr 
                    key={u.id} 
                    onClick={() => openOrdersModal(u)}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-6">
                      <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-gray-500 font-bold">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} alt="profile" className="w-full h-full object-cover" />
                        ) : (
                          (u.name || u.email).charAt(0).toUpperCase()
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-[14px] font-bold text-gray-900">{u.name || '-'}</td>
                    <td className="py-4 px-6 text-[14px] text-gray-600">{u.email}</td>
                    <td className="py-4 px-6 text-[14px] text-gray-600">
                      {new Date(u.created_at).toLocaleString('ko-KR')}
                    </td>
                    <td className="py-4 px-6 text-[14px] font-bold text-gray-700 text-center">
                      {u.orderCount}회
                    </td>
                    <td className="py-4 px-6 text-[14px] font-bold text-[#4f46e5] text-right">
                      {(u.totalSpent || 0).toLocaleString()}원
                    </td>
                    <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        disabled={u.id === currentAdminId}
                        className={`border rounded-lg px-2 py-1.5 text-[13px] font-bold outline-none cursor-pointer ${
                          u.role === 'admin' 
                            ? 'bg-purple-50 border-purple-200 text-purple-700' 
                            : 'bg-gray-50 border-gray-200 text-gray-700'
                        } ${u.id === currentAdminId ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => openOrdersModal(u)}
                        className="px-3 py-1.5 rounded-lg text-[13px] font-bold text-blue-600 hover:bg-blue-50 transition-colors"
                      >
                        주문보기
                      </button>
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
          총 <strong className="text-gray-900">{filteredUsers.length}</strong>명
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

      <UserOrdersModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userId={selectedUser?.id || ''}
        userEmail={selectedUser?.email || ''}
      />
    </div>
  );
}
