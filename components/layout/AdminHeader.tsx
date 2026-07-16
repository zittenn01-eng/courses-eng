'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function AdminHeader() {
  const router = useRouter();

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    document.cookie = "adminAuth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;";
    router.push('/');
  };

  return (
    <header className="bg-[#1e293b] text-white flex items-center justify-between px-8 py-4 shadow-md z-20 relative">
      <div className="flex items-center gap-3">
        <span className="text-[22px]">⚙️</span>
        <h1 className="text-[20px] font-extrabold tracking-tight">기초교육원 관리자</h1>
      </div>
      <div className="flex items-center gap-6">
        <Link href="/" className="text-[14px] font-medium text-white/70 hover:text-white transition-colors">
          메인으로 돌아가기
        </Link>
        <button 
          onClick={handleLogout}
          className="text-[13px] font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          로그아웃
        </button>
      </div>
    </header>
  );
}
