'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { ChevronRight, Home, ShoppingCart, ChevronLeft } from 'lucide-react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { TiltCard } from '@/components/ui/TiltCard';

export default function CourseDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart, removeFromCart, isInCart } = useCart();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch('/api/courses');
        const json = await response.json();
        const found = json.data.find((c: any) => String(c.순번) === String(id));
        if (found) {
          setCourse({
            id: found.순번,
            name: found.교과목명,
            professor: found.담당교수 || '미정',
            schedule: found['시간표(교시)'] || '미정',
            credit: found.학점 || 0,
            capacity: found.정원 || 0,
            evaluation: found.성적평가 || '미정',
            price: found.수강가격 || 0,
            categoryMain: found.이수구분,
            categorySub: found.이수영역,
            courseCode: found.학수번호,
            nameEng: found['교과목명(영문)'],
            room: found.강의실,
            schedulePeriod: found['시간표(교시)'],
            scheduleTime: found['시간표(시간)'],
            periodType: found.교시유형,
            unitPrice: found.단가 || 0,
            hours: found.시수 || 0,
            theory: found.이론 || 0,
            practice: found.실습 || 0,
            classTypeMain: found.수업구분,
            classTypeSub: found.수업유형,
            foreignLang: found.원어강의
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchCourse();
  }, [id]);

  if (loading) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center relative z-10">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#FF5B22] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-bold">과목 정보를 불러오는 중입니다...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center relative z-10">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">과목을 찾을 수 없습니다.</h2>
          <button onClick={() => router.push('/')} className="text-[#FF5B22] font-bold underline">홈으로 돌아가기</button>
        </div>
      </div>
    );
  }

  const inCart = isInCart(course.id);
  const handleCartClick = () => {
    if (inCart) removeFromCart(course.id);
    else addToCart(course.id);
  };

  return (
    <div className="flex-1 p-8 lg:p-12 w-full max-w-[1200px] mx-auto relative min-h-screen z-10">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 font-medium mb-10 bg-white/50 backdrop-blur-md px-5 py-3 rounded-full border border-gray-100 shadow-sm w-fit">
        <button onClick={() => router.push('/')} className="hover:text-gray-900 flex items-center gap-1">
          <Home size={14} /> 홈
        </button>
        <ChevronRight size={14} className="text-gray-300" />
        <button onClick={() => router.push(`/?mainCategory=${course.categoryMain}`)} className="hover:text-gray-900">
          {course.categoryMain}
        </button>
        <ChevronRight size={14} className="text-gray-300" />
        <span className="text-gray-900 font-bold truncate max-w-[200px]">{course.name}</span>
      </div>

      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 font-bold transition-colors">
        <ChevronLeft size={20} /> 뒤로가기
      </button>

      <TiltCard className="w-full">
        <div className="bg-white/80 backdrop-blur-2xl border-2 border-white rounded-[32px] overflow-hidden shadow-2xl flex flex-col md:flex-row h-full">
          
          <div className="flex-1 p-10 md:p-12 border-b md:border-b-0 md:border-r border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-gray-900 text-white text-[12px] font-bold rounded-full">{course.categoryMain}</span>
              <span className="px-3 py-1 bg-white border border-gray-200 text-gray-600 text-[12px] font-bold rounded-full shadow-sm">{course.categorySub}</span>
            </div>
            
            <h1 className="text-[36px] font-extrabold text-gray-900 leading-tight mb-2 tracking-tight">
              {course.name}
            </h1>
            <p className="text-[16px] text-gray-500 font-medium mb-10">{course.nameEng}</p>

            <div className="grid grid-cols-2 gap-y-8 gap-x-6">
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">학수번호</span><span className="font-extrabold text-gray-800 text-[16px]">{course.courseCode}</span></div>
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">담당교수</span><span className="font-extrabold text-gray-800 text-[16px]">{course.professor}</span></div>
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">학점 / 시수</span><span className="font-extrabold text-gray-800 text-[16px]">{course.credit}학점 / {course.hours}시수</span></div>
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">시간표</span><span className="font-extrabold text-gray-800 text-[16px]">{course.schedule} ({course.schedulePeriod})</span></div>
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">강의실</span><span className="font-extrabold text-gray-800 text-[16px]">{course.room}</span></div>
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">정원</span><span className="font-extrabold text-gray-800 text-[16px]">{course.capacity}명</span></div>
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">성적평가</span><span className="font-extrabold text-gray-800 text-[16px]">{course.evaluation}</span></div>
              <div className="flex flex-col gap-1.5"><span className="text-gray-400 text-[13px] font-bold tracking-wider">원어강의</span><span className="font-extrabold text-gray-800 text-[16px]">{course.foreignLang}</span></div>
            </div>
          </div>
          
          <div className="w-full md:w-[350px] bg-gray-50/50 p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-[14px] font-bold text-gray-400 mb-6 uppercase tracking-widest">수강 비용</h3>
              <div className="flex flex-col gap-1 mb-8">
                <span className="text-gray-500 text-[14px] font-medium">총 수강가격</span>
                <span className="text-[32px] font-extrabold text-[#FF5B22]">{(course.price || 0).toLocaleString()}원</span>
              </div>
            </div>
            
            <MagneticButton 
              onClick={handleCartClick}
              className={`w-full py-4 rounded-[16px] text-[15px] font-bold transition-all shadow-xl flex items-center justify-center gap-2 ${
                inCart 
                  ? 'bg-gray-200 text-gray-600 hover:bg-gray-300' 
                  : 'bg-[#1F1F1F] text-white hover:bg-[#FF5B22] hover:-translate-y-1'
              }`}
            >
              <ShoppingCart size={18} strokeWidth={2.5} />
              {inCart ? '장바구니 담기 취소' : '장바구니 담기'}
            </MagneticButton>
          </div>
          
        </div>
      </TiltCard>
    </div>
  );
}
