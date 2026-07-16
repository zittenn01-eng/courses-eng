import React from 'react';
import { CourseManager } from '@/components/admin/CourseManager';

export const metadata = {
  title: '교과목 관리 - INU 관리자',
};

export default function AdminCoursesPage() {
  return (
    <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto h-[100vh] flex flex-col">
      <div className="mb-8">
        <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight">교과목 관리</h1>
        <p className="text-gray-500 mt-2">전체 교과목을 조회하고 추가, 수정, 삭제할 수 있습니다.</p>
      </div>

      <div className="flex-1 min-h-0">
        <CourseManager />
      </div>
    </div>
  );
}
