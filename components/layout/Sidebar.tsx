'use client';

import React, { Suspense, useState } from 'react';
import { MENU_DATA } from '@/lib/constants/menu';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

function SidebarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSubCategory = searchParams.get('subCategory');
  const { isAdmin } = useAuth();
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'rlchrydbrdnjs') {
      sessionStorage.setItem('adminAuth', 'true');
      document.cookie = "adminAuth=true; path=/; max-age=86400;";
      setIsAdminModalOpen(false);
      setPassword('');
      setPasswordError('');
      router.push('/admin');
    } else {
      setPasswordError('비밀번호가 올바르지 않습니다.');
    }
  };

  return (
    <div className="bg-[#1F1F1F] text-[#A1A1AA] h-full rounded-[24px] p-5 flex flex-col overflow-y-auto custom-scrollbar shadow-2xl border border-white/5">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-2 text-white/90">
        <button onClick={() => router.push('/')} className="font-semibold text-[17px] tracking-tight hover:text-white transition-colors">
          INU 기초교육원
        </button>
      </div>

      {/* Menu Sections */}
      <div className="flex-1 space-y-4">
        {MENU_DATA.map((section, idx) => (
          <div key={idx} className="flex flex-col gap-0.5">
            <div className="px-3 text-[11px] font-bold tracking-widest text-white/30 mb-0.5">
              {section.category}
            </div>
            
            <ul className="flex flex-col gap-0">
              {section.items.map((item) => {
                const isActive = activeSubCategory === item.name;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        router.push(`/?subCategory=${encodeURIComponent(item.name)}`);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-[13px] transition-all duration-200",
                        isActive 
                          ? "bg-white/10 text-white font-medium shadow-sm" 
                          : "hover:bg-white/5 hover:text-white/80"
                      )}
                    >
                      <span className="truncate">{item.name}</span>
                      {isActive && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white/80 shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Admin Button */}
      <div className="pt-4 mt-auto flex justify-end pb-2">
        {isAdmin ? (
          <Link
            href="/admin"
            className="text-[12px] font-bold text-orange-500/80 hover:text-orange-500 transition-colors"
          >
            관리자 (접속중)
          </Link>
        ) : (
          <button
            onClick={() => setIsAdminModalOpen(true)}
            className="text-[11px] font-medium text-white/20 hover:text-white/50 transition-colors"
          >
            관리자
          </button>
        )}
      </div>

      {/* Admin Auth Modal */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1F1F1F] rounded-[24px] shadow-2xl w-full max-w-[400px] border border-white/10 overflow-hidden flex flex-col">
            <div className="p-6 border-b border-white/5">
              <h2 className="text-[18px] font-bold text-white mb-2">관리자 인증</h2>
              <p className="text-[13px] text-[#A1A1AA]">관리자 비밀번호를 입력하세요.</p>
            </div>
            
            <form onSubmit={handleAdminAuth} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError('');
                  }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[14px] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
                  placeholder="비밀번호"
                  autoFocus
                />
                {passwordError && (
                  <span className="text-red-400 text-[12px] ml-1 mt-1 font-medium">{passwordError}</span>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminModalOpen(false);
                    setPassword('');
                    setPasswordError('');
                  }}
                  className="px-5 py-2.5 rounded-xl font-bold text-[#A1A1AA] hover:bg-white/5 transition-colors text-[14px]"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-white bg-orange-500 hover:bg-orange-600 transition-colors shadow-md text-[14px]"
                >
                  확인
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <aside className="w-[280px] flex-shrink-0 p-4 h-screen">
      <Suspense fallback={<div className="bg-[#1F1F1F] h-full rounded-[24px]" />}>
        <SidebarContent />
      </Suspense>
    </aside>
  );
}
