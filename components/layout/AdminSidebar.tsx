'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

const ADMIN_MENU = [
  { name: '대시보드', path: '/admin', icon: '📊' },
  { name: '교과목 관리', path: '/admin/courses', icon: '📚' },
  { name: '수강신청 내역 조회', path: '/admin/orders', icon: '🧾' },
  { name: '회원 관리', path: '/admin/users', icon: '👤' },
  { name: '정산 및 매출 현황', path: '/admin/stats', icon: '📈' },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[280px] flex-shrink-0 p-4 h-full bg-gray-50 border-r border-gray-200">
      <div className="h-full flex flex-col">

        {/* Menu Sections */}
        <div className="flex-1 space-y-2 mt-4">
          <div className="px-3 text-[11px] font-bold tracking-widest text-gray-400 mb-2">
            ADMIN MENU
          </div>
          
          <ul className="flex flex-col gap-1">
            {ADMIN_MENU.map((item) => {
              const isActive = pathname === item.path || (item.path !== '/admin' && pathname.startsWith(item.path));
              
              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] transition-all duration-200",
                      isActive 
                        ? "bg-[#4f46e5] text-white font-bold shadow-md" 
                        : "text-gray-600 hover:bg-gray-100 font-medium"
                    )}
                  >
                    <span className="text-[16px]">{item.icon}</span>
                    <span className="truncate">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
}
