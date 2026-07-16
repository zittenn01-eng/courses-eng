'use client';

import React, { useState, useEffect } from 'react';

interface CourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  initialData?: any; // The course being edited, if any
}

const DEFAULT_FORM_DATA = {
  이수구분: '',
  이수영역: '',
  교과목명: '',
  '교과목명(영문)': '',
  해당교수: '',
  학수번호: '',
  학점: 3,
  정원: 40,
  수강가격: 0,
  성적평가: '상대평가',
  강의실: '',
  '시간(교시)': '',
  '시간(시간)': '',
  교시유형: '',
  단가: '',
  시수: '',
  이론: '',
  실습: '',
  수업구분: '',
  수업유형: '',
  원어강의: ''
};

export function CourseModal({ isOpen, onClose, onSave, initialData }: CourseModalProps) {
  const [formData, setFormData] = useState<any>(DEFAULT_FORM_DATA);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({ ...initialData });
      } else {
        setFormData({ ...DEFAULT_FORM_DATA });
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      console.error(err);
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass = "w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-[14px] text-gray-900 focus:border-[#4f46e5] focus:ring-1 focus:ring-[#4f46e5] outline-none transition-all";
  const labelClass = "block text-[13px] font-bold text-gray-700 mb-1.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-[800px] max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50">
          <h2 className="text-[20px] font-bold text-gray-900">
            {initialData ? '교과목 수정' : '새 교과목 추가'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <form id="courseForm" onSubmit={handleSubmit} className="flex flex-col gap-8">
            
            {/* Section 1: Basic Info */}
            <section>
              <h3 className="text-[15px] font-bold text-[#4f46e5] mb-4 pb-2 border-b border-gray-100">기본 정보</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>교과목명</label>
                  <input required name="교과목명" value={formData.교과목명} onChange={handleChange} className={inputClass} placeholder="예: 소프트웨어공학" />
                </div>
                <div>
                  <label className={labelClass}>교과목명(영문)</label>
                  <input name="교과목명(영문)" value={formData['교과목명(영문)']} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>이수구분</label>
                  <select required name="이수구분" value={formData.이수구분} onChange={handleChange} className={inputClass}>
                    <option value="">선택</option>
                    <option value="학문의기초">학문의기초</option>
                    <option value="핵심교양">핵심교양</option>
                    <option value="심화교양">심화교양</option>
                    <option value="전공필수">전공필수</option>
                    <option value="전공선택">전공선택</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>이수영역</label>
                  <input name="이수영역" value={formData.이수영역} onChange={handleChange} className={inputClass} placeholder="예: 자연과과학" />
                </div>
                <div>
                  <label className={labelClass}>해당교수</label>
                  <input required name="해당교수" value={formData.해당교수} onChange={handleChange} className={inputClass} placeholder="예: 홍길동" />
                </div>
                <div>
                  <label className={labelClass}>학수번호</label>
                  <input required name="학수번호" value={formData.학수번호} onChange={handleChange} className={inputClass} />
                </div>
              </div>
            </section>

            {/* Section 2: Numbers & Pricing */}
            <section>
              <h3 className="text-[15px] font-bold text-[#4f46e5] mb-4 pb-2 border-b border-gray-100">수강 조건 및 가격</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>학점</label>
                  <input required type="number" name="학점" value={formData.학점} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>정원</label>
                  <input required type="number" name="정원" value={formData.정원} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>수강가격 (원)</label>
                  <input required type="number" name="수강가격" value={formData.수강가격} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>단가</label>
                  <input name="단가" value={formData.단가} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>성적평가</label>
                  <input name="성적평가" value={formData.성적평가} onChange={handleChange} className={inputClass} />
                </div>
              </div>
            </section>

            {/* Section 3: Details */}
            <section>
              <h3 className="text-[15px] font-bold text-[#4f46e5] mb-4 pb-2 border-b border-gray-100">강의 상세 정보</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>시간(교시)</label>
                  <input name="시간(교시)" value={formData['시간(교시)']} onChange={handleChange} className={inputClass} placeholder="예: 월1,2/수3" />
                </div>
                <div>
                  <label className={labelClass}>시간(시간)</label>
                  <input name="시간(시간)" value={formData['시간(시간)']} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>교시유형</label>
                  <input name="교시유형" value={formData.교시유형} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>강의실</label>
                  <input name="강의실" value={formData.강의실} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>수업구분</label>
                  <input name="수업구분" value={formData.수업구분} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>수업유형</label>
                  <input name="수업유형" value={formData.수업유형} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>시수 / 이론 / 실습</label>
                  <div className="flex gap-2">
                    <input name="시수" value={formData.시수} onChange={handleChange} className={inputClass} placeholder="시수" />
                    <input name="이론" value={formData.이론} onChange={handleChange} className={inputClass} placeholder="이론" />
                    <input name="실습" value={formData.실습} onChange={handleChange} className={inputClass} placeholder="실습" />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>원어강의</label>
                  <input name="원어강의" value={formData.원어강의} onChange={handleChange} className={inputClass} />
                </div>
              </div>
            </section>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-200 transition-colors"
          >
            취소
          </button>
          <button
            type="submit"
            form="courseForm"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl font-bold text-white bg-[#4f46e5] hover:bg-[#4f46e5]/90 disabled:opacity-50 transition-colors shadow-md"
          >
            {isSaving ? '저장 중...' : '저장하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
