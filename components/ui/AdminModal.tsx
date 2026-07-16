'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminModal({ isOpen, onClose }: AdminModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'rlchrydbrdnjs') {
      setError('');
      setPassword('');
      onClose();
      router.push('/admin');
    } else {
      setError('비밀번호가 올바르지 않습니다.');
    }
  };

  const handleClose = () => {
    setError('');
    setPassword('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1F1F1F] border border-white/10 rounded-[24px] p-7 w-[360px] shadow-2xl relative">
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        
        <h2 className="text-white font-bold text-[20px] tracking-tight mb-2">관리자 인증</h2>
        <p className="text-[#A1A1AA] text-[13px] mb-6">관리자 비밀번호를 입력하세요.</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="비밀번호"
              className={`w-full bg-white/5 border ${error ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-[#FF5B22]/50'} rounded-xl px-4 py-3 text-white text-[14px] outline-none transition-colors`}
              autoFocus
            />
            {error && (
              <span className="text-red-400 text-[12px] pl-1 font-medium">{error}</span>
            )}
          </div>
          
          <div className="flex gap-2 mt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 bg-white/5 hover:bg-white/10 text-[#A1A1AA] hover:text-white rounded-xl py-3 text-[14px] font-bold transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#FF5B22] hover:bg-[#FF5B22]/90 text-white rounded-xl py-3 text-[14px] font-bold transition-colors shadow-[0_4px_14px_rgba(255,91,34,0.3)]"
            >
              확인
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
