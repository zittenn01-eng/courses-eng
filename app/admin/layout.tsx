import React from 'react';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { AdminHeader } from '@/components/layout/AdminHeader';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col h-screen w-full bg-gray-50">
      <AdminHeader />
      <div className="flex flex-1 overflow-hidden">
        <AdminSidebar />
        <div className="flex-1 overflow-y-auto">
          <AdminGuard>
            {children}
          </AdminGuard>
        </div>
      </div>
    </div>
  );
}
