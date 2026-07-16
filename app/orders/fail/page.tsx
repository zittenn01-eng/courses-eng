'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Home } from 'lucide-react';

function FailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const message = searchParams.get('message') || '알 수 없는 오류가 발생했습니다.';

  return (
    <div className="flex-1 p-8 lg:p-12 w-full max-w-[1600px] mx-auto relative min-h-screen flex items-center justify-center">
      <div className="bg-white/70 backdrop-blur-xl border-2 border-white p-10 rounded-[32px] shadow-[0_8px_32px_rgba(0,0,0,0.05)] w-full max-w-[500px] flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-red-100">
          <AlertCircle size={48} className="text-red-500" />
        </div>
        
        <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight mb-4">
          결제에 실패하였습니다
        </h1>
        
        <p className="text-gray-500 font-medium text-[16px] mb-2 px-4 break-keep">
          {message}
        </p>
        
        {code && (
          <p className="text-gray-400 text-sm mb-10 bg-gray-50 px-4 py-2 rounded-xl">
            오류 코드: {code}
          </p>
        )}
        
        <div className="flex flex-col w-full gap-3 mt-4">
          <button 
            onClick={() => router.push('/cart')}
            className="w-full px-6 py-4 bg-[#1F1F1F] hover:bg-[#FF5B22] text-white rounded-2xl font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            장바구니로 돌아가기
          </button>
          <button 
            onClick={() => router.push('/')}
            className="w-full px-6 py-4 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 hover:border-gray-300 rounded-2xl font-bold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <Home size={20} />
            홈으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderFailPage() {
  return (
    <div className="flex-1 bg-[#F2F2F2] min-h-screen flex flex-col">
      <Suspense fallback={
        <div className="flex-1 min-h-screen flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#FF5B22] border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <FailContent />
      </Suspense>
    </div>
  );
}
