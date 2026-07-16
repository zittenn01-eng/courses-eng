import React from 'react';
import { UserManager } from '@/components/admin/UserManager';

export const metadata = {
  title: '사용자 관리 - INU 관리자',
};

export default function AdminUsersPage() {
  return (
    <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto h-[100vh] flex flex-col">
      <div className="mb-8">
        <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight">사용자 관리</h1>
        <p className="text-gray-500 mt-2">가입된 사용자의 목록을 확인하고 관리자 권한을 부여할 수 있습니다.</p>
      </div>

      <div className="flex-1 min-h-0">
        <UserManager />
      </div>
    </div>
  );
}
