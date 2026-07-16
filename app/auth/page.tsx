'use client';

import React from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AuthPage() {
  const handleGoogleLogin = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
  };

  return (
    <div className="flex-1 p-8 lg:p-12 w-full max-w-[1600px] mx-auto relative min-h-screen flex items-center justify-center">
      {/* Grain Background */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-20 mix-blend-overlay z-0" 
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
      />
      
      <div className="relative z-10 w-full max-w-md animate-in fade-in zoom-in duration-500">
        <div className="bg-white/60 backdrop-blur-2xl border-2 border-white/60 rounded-[32px] p-10 flex flex-col items-center gap-8 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.1)] hover:shadow-[0_16px_50px_-12px_rgba(255,91,34,0.15)] transition-all duration-500">
          
          {/* Mascot Image */}
          <div className="w-36 h-36 relative flex items-center justify-center group cursor-pointer">
            <div className="absolute inset-0 bg-[#FF5B22]/10 rounded-full blur-xl group-hover:bg-[#FF5B22]/20 transition-all duration-500"></div>
            <img 
              src="/Mascot.png" 
              alt="INU Mascot" 
              className="w-full h-full object-contain drop-shadow-md relative z-10 group-hover:-translate-y-2 transition-transform duration-300"
            />
          </div>
          
          {/* Titles */}
          <div className="text-center space-y-2">
            <h1 className="text-[28px] font-extrabold text-gray-900 tracking-tight">환영합니다!</h1>
            <p className="text-gray-500 font-medium text-[15px]">INU 기초교육원 통합 로그인</p>
          </div>

          {/* Login Button */}
          <div className="w-full pt-2">
            <button onClick={handleGoogleLogin} className="w-full flex items-center justify-center gap-3 bg-white/80 hover:bg-white text-gray-800 font-bold text-[15px] py-4 rounded-[16px] transition-all border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 group">
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google 계정으로 계속하기
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
}
