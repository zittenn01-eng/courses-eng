'use client';
import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { Search, Info, ShoppingCart, ChevronDown, X, Plus, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useSearchParams, useRouter } from 'next/navigation';
import { MENU_DATA } from '@/lib/constants/menu';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

const CourseSkeleton = () => (
  <div className="bg-white/40 backdrop-blur-xl border border-white/40 rounded-2xl p-5 flex flex-col gap-5 shadow-sm h-full relative overflow-hidden">
    <div className="absolute inset-0 animate-shimmer z-10 pointer-events-none" />
    <div className="flex justify-between items-start gap-2">
      <div className="h-5 w-3/4 bg-gray-200/60 rounded-md animate-pulse"></div>
      <div className="h-7 w-16 bg-gray-200/60 rounded-lg animate-pulse"></div>
    </div>
    <div className="grid grid-cols-2 gap-y-3 gap-x-2 p-3 rounded-xl border border-white/20 flex-1">
      <div className="flex flex-col gap-1"><div className="h-3 w-10 bg-gray-200/60 rounded animate-pulse"></div><div className="h-4 w-16 bg-gray-200/60 rounded animate-pulse"></div></div>
      <div className="flex flex-col gap-1"><div className="h-3 w-10 bg-gray-200/60 rounded animate-pulse"></div><div className="h-4 w-16 bg-gray-200/60 rounded animate-pulse"></div></div>
      <div className="flex flex-col gap-1"><div className="h-3 w-16 bg-gray-200/60 rounded animate-pulse"></div><div className="h-4 w-20 bg-gray-200/60 rounded animate-pulse"></div></div>
      <div className="flex flex-col gap-1"><div className="h-3 w-12 bg-gray-200/60 rounded animate-pulse"></div><div className="h-4 w-16 bg-gray-200/60 rounded animate-pulse"></div></div>
      <div className="flex flex-col gap-1 col-span-2 pt-1 border-t border-gray-200/50 mt-1"><div className="h-3 w-12 bg-gray-200/60 rounded animate-pulse"></div><div className="h-5 w-24 bg-gray-200/60 rounded animate-pulse"></div></div>
    </div>
    <div className="mt-auto pt-2">
      <div className="w-full h-10 bg-gray-200/60 rounded-xl animate-pulse"></div>
    </div>
  </div>
);

const CourseCard = ({ course, onOpenDetails }: { course: any, onOpenDetails: (c: any) => void }) => {
  const { addToCart, removeFromCart, isInCart } = useCart();
  const inCart = isInCart(course.id);

  const handleCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inCart) {
      removeFromCart(course.id);
    } else {
      addToCart(course.id);
    }
  };

  return (
    <div className="bg-white/60 backdrop-blur-xl border-2 border-white/60 hover:border-[#FF5B22] rounded-2xl p-5 flex flex-col gap-5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_36px_-8px_rgba(255,91,34,0.25)] hover:ring-4 hover:ring-[#FF5B22]/20 transform hover:-translate-y-2 transition-all duration-300 ease-out relative group h-full">
      <div className="flex justify-between items-start gap-2">
        <h3 className="font-bold text-[16px] text-gray-900 leading-tight line-clamp-2">
          {course.name}
        </h3>
        <button 
          onClick={() => onOpenDetails(course)}
          className="flex-shrink-0 text-[11px] font-semibold flex items-center gap-1 text-gray-500 hover:text-gray-900 transition-colors bg-white/60 hover:bg-white px-2 py-1.5 rounded-lg border border-gray-100 backdrop-blur-sm"
        >
          <Info size={12} strokeWidth={2.5} />
          자세히
        </button>
      </div>
      <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-[13px] bg-white/40 p-3 rounded-xl border border-white/60 flex-1 group-hover:bg-white/70 transition-colors duration-300">
        <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">담당교수</span><span className="font-semibold text-gray-700">{course.professor}</span></div>
        <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">시간표</span><span className="font-semibold text-gray-700">{course.schedule}</span></div>
        <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">학점 / 정원</span><span className="font-semibold text-gray-700">{course.credit}학점 / {course.capacity}명</span></div>
        <div className="flex flex-col gap-0.5"><span className="text-gray-400 text-[11px] font-medium tracking-wider">성적평가</span><span className="font-semibold text-gray-700">{course.evaluation}</span></div>
        <div className="flex flex-col gap-0.5 col-span-2 pt-1 border-t border-gray-100/50">
          <span className="text-gray-400 text-[11px] font-medium tracking-wider">수강가격</span>
          <span className="font-bold text-[#FF5B22] text-[15px] group-hover:scale-105 origin-left transition-transform duration-300">{(course.price || 0).toLocaleString()}원</span>
        </div>
      </div>
      <div className="mt-auto pt-2">
        <button 
          onClick={handleCartClick}
          className={`w-full py-2.5 rounded-xl text-[13px] font-semibold transition-colors duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg ${
            inCart 
              ? 'bg-gray-200 text-gray-500 hover:bg-gray-300' 
              : 'bg-[#1F1F1F] text-white hover:bg-[#FF5B22]'
          }`}
        >
          <ShoppingCart size={14} strokeWidth={2.5} />
          {inCart ? '담기 취소' : '장바구니 담기'}
        </button>
      </div>
    </div>
  );
};

const DetailModal = ({ course, onClose }: { course: any, onClose: () => void }) => {
  const { addToCart, removeFromCart, isInCart } = useCart();
  if (!course) return null;
  const inCart = isInCart(course.id);

  const handleCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inCart) {
      removeFromCart(course.id);
    } else {
      addToCart(course.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white/95 backdrop-blur-xl border border-white/20 rounded-[24px] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div><h2 className="text-[22px] font-bold text-gray-900">{course.name}</h2><p className="text-gray-500 text-sm mt-1">{course.nameEng}</p></div>
          <button onClick={onClose} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors text-gray-500"><X size={20} strokeWidth={2.5} /></button>
        </div>
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="col-span-2 md:col-span-3 pb-2 border-b border-gray-100 mb-2"><h3 className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">기본 정보</h3></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">이수구분</span><span className="font-semibold text-[14px] text-gray-900">{course.categoryMain}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">이수영역</span><span className="font-semibold text-[14px] text-gray-900">{course.categorySub}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">학수번호</span><span className="font-semibold text-[14px] text-gray-900">{course.courseCode}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">담당교수</span><span className="font-semibold text-[14px] text-gray-900">{course.professor}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">학점 / 시수</span><span className="font-semibold text-[14px] text-gray-900">{course.credit}학점 / {course.hours}시수</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">이론 / 실습</span><span className="font-semibold text-[14px] text-gray-900">{course.theory}이론 / {course.practice}실습</span></div>
            <div className="col-span-2 md:col-span-3 pb-2 border-b border-gray-100 mb-2 mt-4"><h3 className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">수업 및 시간표</h3></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">강의실</span><span className="font-semibold text-[14px] text-gray-900">{course.room}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">시간표(교시)</span><span className="font-semibold text-[14px] text-gray-900">{course.schedule} ({course.schedulePeriod})</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">시간표(시간)</span><span className="font-semibold text-[14px] text-gray-900">{course.scheduleTime}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">교시유형</span><span className="font-semibold text-[14px] text-gray-900">{course.periodType}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">수업구분/유형</span><span className="font-semibold text-[14px] text-gray-900">{course.classTypeMain} / {course.classTypeSub}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">원어강의</span><span className="font-semibold text-[14px] text-gray-900">{course.foreignLang}</span></div>
            <div className="col-span-2 md:col-span-3 pb-2 border-b border-gray-100 mb-2 mt-4"><h3 className="text-[13px] font-bold text-gray-400 uppercase tracking-widest">기타 및 수강정보</h3></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">정원</span><span className="font-semibold text-[14px] text-gray-900">{course.capacity}명</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">성적평가</span><span className="font-semibold text-[14px] text-gray-900">{course.evaluation}</span></div>
            <div className="flex flex-col gap-1"><span className="text-[12px] text-gray-500">단가</span><span className="font-semibold text-[14px] text-gray-900">{(course.unitPrice || 0).toLocaleString()}원</span></div>
          </div>
        </div>
        <div className="p-6 bg-white/50 border-t border-gray-100 flex items-center justify-between">
          <div className="flex flex-col"><span className="text-[12px] text-gray-500 font-medium">총 수강가격</span><span className="text-[20px] font-bold text-[#FF5B22]">{(course.price || 0).toLocaleString()}원</span></div>
          <button 
            onClick={handleCartClick}
            className={`px-8 py-3.5 rounded-[16px] text-[14px] font-bold transition-colors shadow-md hover:shadow-lg flex items-center gap-2 ${
              inCart 
                ? 'bg-gray-200 text-gray-500 hover:bg-gray-300' 
                : 'bg-[#1F1F1F] text-white hover:bg-[#FF5B22]'
            }`}
          >
            <ShoppingCart size={16} strokeWidth={2.5} />
            {inCart ? '담기 취소' : '장바구니 담기'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ITEMS_PER_PAGE = 24;

function HomeContent() {
  const { user, signOut } = useAuth();
  const { cartCount } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const mainCategory = searchParams.get('mainCategory') || '';
  const subCategory = searchParams.get('subCategory') || '';
  const queryParam = searchParams.get('query') || '';
  const typeParam = searchParams.get('type') || 'name';
  const pageParam = searchParams.get('page');
  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;

  // Search form local state
  const [searchInput, setSearchInput] = useState(queryParam);
  const [searchTypeInput, setSearchTypeInput] = useState(typeParam);
  const [mainCategoryInput, setMainCategoryInput] = useState(mainCategory);
  const [subCategoryInput, setSubCategoryInput] = useState(subCategory);

  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Sync state when URL changes
  useEffect(() => {
    setSearchInput(queryParam);
    setSearchTypeInput(typeParam);
    setMainCategoryInput(mainCategory);
    setSubCategoryInput(subCategory);
  }, [queryParam, typeParam, mainCategory, subCategory]);

  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/courses');
        const json = await response.json();
        
        if (json.data) {
          const mapped = json.data.map((c: any) => ({
            id: c.순번,
            name: c.교과목명,
            professor: c.담당교수 || '미정',
            schedule: c['시간표(교시)'] || '미정',
            credit: c.학점 || 0,
            capacity: c.정원 || 0,
            evaluation: c.성적평가 || '미정',
            price: c.수강가격 || 0,
            categoryMain: c.이수구분,
            categorySub: c.이수영역,
            courseCode: c.학수번호,
            nameEng: c['교과목명(영문)'],
            room: c.강의실,
            schedulePeriod: c['시간표(교시)'],
            scheduleTime: c['시간표(시간)'],
            periodType: c.교시유형,
            unitPrice: c.단가 || 0,
            hours: c.시수 || 0,
            theory: c.이론 || 0,
            practice: c.실습 || 0,
            classTypeMain: c.수업구분,
            classTypeSub: c.수업유형,
            foreignLang: c.원어강의
          }));
          setAllCourses(mapped.sort(() => 0.5 - Math.random()));
        }
      } catch (err) {
        console.error('Failed to fetch courses', err);
      }
      setIsLoading(false);
    };

    fetchCourses();
  }, []);

  const isListView = !!mainCategory || !!subCategory || !!queryParam;

  const listCourses = useMemo(() => {
    let filtered = allCourses;
    if (mainCategory) filtered = filtered.filter(c => c.categoryMain === mainCategory);
    if (subCategory) filtered = filtered.filter(c => c.categorySub === subCategory);
    if (queryParam) {
      const q = queryParam.toLowerCase();
      if (typeParam === 'name') {
        filtered = filtered.filter(c => c.name.toLowerCase().includes(q));
      } else if (typeParam === 'professor') {
        filtered = filtered.filter(c => c.professor.toLowerCase().includes(q));
      }
    }
    return filtered;
  }, [allCourses, mainCategory, subCategory, queryParam, typeParam]);

  const totalPages = Math.max(1, Math.ceil(listCourses.length / ITEMS_PER_PAGE));
  const paginatedCourses = listCourses.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage.toString());
    router.push(`/?${params.toString()}`);
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchInput.trim()) {
      params.set('query', searchInput.trim());
      params.set('type', searchTypeInput);
    }
    if (mainCategoryInput) params.set('mainCategory', mainCategoryInput);
    if (subCategoryInput) params.set('subCategory', subCategoryInput);
    
    router.push(`/?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const SectionHeader = ({ title, categoryParam }: { title: string, categoryParam: string }) => (
    <div className="flex items-center justify-between mb-6 px-1">
      <div className="flex items-center gap-3">
        <h2 className="text-[22px] font-bold text-gray-900 tracking-tight">{title}</h2>
        <button
          onClick={() => router.push(`/?mainCategory=${encodeURIComponent(categoryParam)}`)}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-white/60 hover:bg-white text-gray-500 hover:text-[#FF5B22] border border-white hover:border-[#FF5B22]/30 shadow-sm transition-all hover:scale-105"
          title={`${title} 전체보기`}
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>
      <span className="text-[13px] text-gray-500 font-semibold bg-white/60 backdrop-blur-md px-3 py-1 rounded-full border border-white">8개 교과목</span>
    </div>
  );

  const selectedMenuSection = MENU_DATA.find(s => s.category === mainCategoryInput);



  const handleLogout = async () => {
    await signOut();
  };

  const handleOrderClick = async () => {
    if (user) {
      router.push('/orders');
    } else {
      setShowLoginModal(true);
    }
  };

  return (
    <div className="flex-1 p-8 lg:p-12 w-full max-w-[1600px] mx-auto relative min-h-screen">
      {/* Grain Background */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-20 mix-blend-overlay z-0" 
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
      />

      <div className="relative z-10">
        {/* Top Header with Login / User Profile */}
        <div className="flex justify-end items-center gap-3 mb-6">
          <button 
            onClick={handleOrderClick} 
            className="text-gray-700 hover:text-[#FF5B22] font-bold text-[14px] bg-white/50 hover:bg-white px-4 py-2.5 rounded-xl transition-all border border-white/60 shadow-sm hover:shadow backdrop-blur-sm flex items-center gap-2"
          >
            <FileText size={18} />
            주문내역
          </button>
          <button 
            onClick={() => user ? router.push('/cart') : setShowLoginModal(true)} 
            className="text-gray-700 hover:text-[#FF5B22] font-bold text-[14px] bg-white/50 hover:bg-white px-4 py-2.5 rounded-xl transition-all border border-white/60 shadow-sm hover:shadow backdrop-blur-sm flex items-center gap-2"
          >
            <ShoppingCart size={18} />
            <span>장바구니</span>
            {cartCount > 0 && (
              <span className="ml-1 bg-[#FF5B22] text-white text-[11px] px-2 py-0.5 rounded-full font-bold">
                {cartCount}
              </span>
            )}
          </button>
          {user ? (
            <div className="relative group z-50">
              <button className="flex items-center gap-3 bg-white/50 hover:bg-white px-4 py-2 rounded-xl transition-all border border-white/60 shadow-sm backdrop-blur-sm">
                <img 
                  src={user.user_metadata.avatar_url || '/Mascot.png'} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full border border-gray-200"
                />
                <span className="text-gray-800 font-bold text-[14px]">
                  {user.user_metadata.full_name || '사용자'}
                </span>
                <ChevronDown size={16} className="text-gray-500" />
              </button>
              {/* Hover Popover */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white/90 backdrop-blur-xl border border-gray-100 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform origin-top-right group-hover:translate-y-0 translate-y-2">
                <div className="p-2">
                  <div className="px-3 py-2 border-b border-gray-100 mb-2">
                    <p className="text-[12px] text-gray-500 font-medium truncate">{user.email}</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2.5 text-[14px] font-bold text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    로그아웃
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => router.push('/auth')} 
              className="text-gray-700 hover:text-gray-900 font-bold text-[14px] bg-white/50 hover:bg-white px-5 py-2.5 rounded-xl transition-all border border-white/60 shadow-sm hover:shadow backdrop-blur-sm flex items-center gap-2"
            >
              로그인
            </button>
          )}
        </div>

        {/* Search Area */}
        <div className="bg-white/70 backdrop-blur-2xl p-5 rounded-[24px] shadow-[0_8px_32px_rgba(0,0,0,0.03)] border border-white mb-12">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            
            {/* Search Input Group */}
            <div className="flex-1 flex items-center bg-white/50 border border-white/60 rounded-[16px] focus-within:border-gray-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-gray-100 transition-all backdrop-blur-sm">
              <select 
                value={searchTypeInput}
                onChange={(e) => setSearchTypeInput(e.target.value)}
                className="appearance-none bg-transparent text-gray-700 text-[14px] font-bold pl-5 pr-8 py-3.5 outline-none cursor-pointer border-r border-gray-200/50"
              >
                <option value="name">교과목명</option>
                <option value="professor">담당교수</option>
              </select>
              <div className="pl-3 pr-2 text-gray-400">
                <Search size={18} />
              </div>
              <input 
                type="text" 
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchTypeInput === 'name' ? "교과목명으로 검색..." : "교수명으로 검색..."} 
                className="flex-1 bg-transparent border-none outline-none text-[15px] text-gray-800 placeholder-gray-400 font-medium py-3.5 pr-4"
              />
            </div>
            
            {/* Filters */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <select 
                  value={mainCategoryInput}
                  onChange={(e) => {
                    setMainCategoryInput(e.target.value);
                    setSubCategoryInput(''); // Reset sub category when main changes
                  }}
                  className="appearance-none bg-white/50 border border-white/60 text-gray-700 text-[14px] font-medium rounded-[16px] pl-4 pr-10 py-3.5 focus:border-gray-300 focus:bg-white focus:ring-4 focus:ring-gray-100 cursor-pointer outline-none min-w-[150px] transition-all backdrop-blur-sm"
                >
                  <option value="">이수구분 전체</option>
                  {MENU_DATA.map(section => (
                    <option key={section.category} value={section.category}>{section.category}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              
              <div className="relative">
                <select 
                  value={subCategoryInput}
                  onChange={(e) => setSubCategoryInput(e.target.value)}
                  className="appearance-none bg-white/50 border border-white/60 text-gray-700 text-[14px] font-medium rounded-[16px] pl-4 pr-10 py-3.5 focus:border-gray-300 focus:bg-white focus:ring-4 focus:ring-gray-100 cursor-pointer outline-none min-w-[150px] transition-all backdrop-blur-sm"
                >
                  <option value="">이수영역 전체</option>
                  {selectedMenuSection && selectedMenuSection.items.map(item => (
                    <option key={item.id} value={item.name}>{item.name}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              
              <button 
                onClick={handleSearch} 
                className="bg-[#1F1F1F] text-white px-8 py-3.5 rounded-[16px] text-[14px] font-bold hover:bg-[#FF5B22] transition-colors shadow-md hover:shadow-lg backdrop-blur-sm flex-shrink-0"
              >
                검색
              </button>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-14">
          {isListView ? (
            <section>
              <div className="flex items-center justify-between mb-6 px-1 border-b border-white/50 pb-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-[24px] font-extrabold text-gray-900 tracking-tight">
                    {queryParam ? `"${queryParam}" 검색 결과` : (mainCategory || subCategory)}
                  </h2>
                  <span className="text-[13px] text-white font-bold bg-[#FF5B22] px-3 py-1 rounded-full shadow-sm">
                    {listCourses.length}개 교과목
                  </span>
                </div>
                <button 
                  onClick={() => router.push('/')}
                  className="text-[13px] text-gray-500 hover:text-gray-900 font-medium bg-white/50 hover:bg-white px-4 py-2 rounded-xl transition-colors border border-white"
                >
                  대시보드로 돌아가기
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {isLoading 
                  ? Array.from({length: 24}).map((_, i) => <CourseSkeleton key={`sk-${i}`} />)
                  : paginatedCourses.map((course: any) => (
                  <CourseCard key={course.id} course={course} onOpenDetails={setSelectedCourse} />
                ))}
              </div>

              {/* Pagination */}
              {!isLoading && totalPages > 1 && (
                <div className="mt-12 flex justify-center items-center gap-2">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/60 hover:bg-white disabled:opacity-50 disabled:hover:bg-white/60 transition-colors border border-white text-gray-600"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  
                  {Array.from({length: totalPages}).map((_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => handlePageChange(p)}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold text-[14px] transition-all border ${
                          currentPage === p 
                            ? 'bg-[#FF5B22] text-white border-[#FF5B22] shadow-md shadow-[#FF5B22]/20 scale-110' 
                            : 'bg-white/60 hover:bg-white text-gray-600 border-white hover:border-gray-200'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}

                  <button 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/60 hover:bg-white disabled:opacity-50 disabled:hover:bg-white/60 transition-colors border border-white text-gray-600"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </section>
          ) : (
            <>
              <section>
                <SectionHeader title="학문의 기초" categoryParam="기초교양" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {isLoading 
                  ? Array.from({length: 8}).map((_, i) => <CourseSkeleton key={`sk1-${i}`} />)
                  : allCourses.filter(c => c.categoryMain === '기초교양').slice(0, 8).map((course: any) => (
                  <CourseCard key={course.id} course={course} onOpenDetails={setSelectedCourse} />
                ))}
                </div>
              </section>
              
              <section>
                <SectionHeader title="핵심교양" categoryParam="핵심교양" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {isLoading 
                  ? Array.from({length: 8}).map((_, i) => <CourseSkeleton key={`sk2-${i}`} />)
                  : allCourses.filter(c => c.categoryMain === '핵심교양').slice(0, 8).map((course: any) => (
                  <CourseCard key={course.id} course={course} onOpenDetails={setSelectedCourse} />
                ))}
                </div>
              </section>
              
              <section>
                <SectionHeader title="심화교양" categoryParam="심화교양" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {isLoading 
                  ? Array.from({length: 8}).map((_, i) => <CourseSkeleton key={`sk3-${i}`} />)
                  : allCourses.filter(c => c.categoryMain === '심화교양').slice(0, 8).map((course: any) => (
                  <CourseCard key={course.id} course={course} onOpenDetails={setSelectedCourse} />
                ))}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Modal Overlay */}
        <DetailModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />

        {/* Login Required Modal */}
        {showLoginModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="bg-white/95 backdrop-blur-xl border border-white/20 rounded-[24px] w-full max-w-sm shadow-2xl overflow-hidden flex flex-col">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h2 className="text-[18px] font-bold text-gray-900">로그인 필요</h2>
                <button onClick={() => setShowLoginModal(false)} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors text-gray-500"><X size={18} strokeWidth={2.5} /></button>
              </div>
              <div className="p-6 text-center">
                <p className="text-gray-600 mb-6 font-medium leading-relaxed">로그인 후 이용할 수 있는 서비스입니다.<br/>로그인 페이지로 이동하시겠습니까?</p>
                <div className="flex gap-3">
                  <button onClick={() => setShowLoginModal(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors">취소</button>
                  <button onClick={() => router.push('/auth')} className="flex-1 py-3 bg-[#FF5B22] text-white rounded-xl font-bold hover:bg-[#E04815] transition-colors shadow-md">로그인하기</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="flex-1 p-8 h-screen overflow-y-auto"><CourseSkeleton /></div>}>
      <HomeContent />
    </Suspense>
  );
}
