import { useState, useEffect, useRef, TouchEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playWindSwoosh } from '../utils/audio';
import { Maximize2, Minimize2, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';

interface StoryPageData {
  imageUrl: string;
  title: string;
  pageNumber: number;
}

// Generate exactly 28 pages for the continuous Gongbi watercolor handscroll
const STORY_PAGES: StoryPageData[] = Array.from({ length: 28 }, (_, i) => {
  const customImages = [
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE_1.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-02.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-03.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-04.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-05.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-06.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-07.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-08.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-09.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-10.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-11.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-12.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-13.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-14.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-15.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-16.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-17.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-18.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-19.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-20.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-21.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-22.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-23.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-24.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-25.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-26.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-27.jpg",
    "https://raw.githubusercontent.com/shuanan07/pipa/main/PICTURE-28.jpg"
  ];
  return {
    imageUrl: customImages[i],
    title: i < 9 ? `页印 0${i + 1}` : `页印 ${i + 1}`,
    pageNumber: i + 1
  };
});

// Custom 3D leaf turn motion variants with realistic physical bend, lighting and depth scaling
const pageVariants = {
  enter: (dir: number) => ({
    rotateY: dir > 0 ? 0 : -110,
    opacity: dir > 0 ? 0 : 0.9,
    scale: dir > 0 ? 0.98 : 1,
    filter: dir > 0 ? 'brightness(1) blur(0px)' : 'brightness(0.55) blur(1px)',
    boxShadow: '0px 0px 0px rgba(0,0,0,0)',
  }),
  center: {
    rotateY: 0,
    opacity: 1,
    scale: 1,
    filter: 'brightness(1) blur(0px)',
    zIndex: 1,
    boxShadow: '0px 25px 50px rgba(0,0,0,0.65)',
  },
  exit: (dir: number) => ({
    rotateY: dir > 0 ? -110 : 0,
    opacity: dir > 0 ? 0 : 0,
    scale: dir > 0 ? 1 : 0.98,
    filter: dir > 0 ? 'brightness(0.55) blur(1px)' : 'brightness(1) blur(0px)',
    zIndex: 0,
    boxShadow: '0px 0px 0px rgba(0,0,0,0)',
  })
};

export default function StoryBook() {
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = next, -1 = prev
  const [isAnimating, setIsAnimating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const bookContainerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const getChapterTitle = (pageNum: number) => {
    if (pageNum <= 5) return '序章';
    if (pageNum <= 11) return '一章 · 忽闻水上琵琶声';
    if (pageNum <= 17) return '二章 · 犹抱琵琶半遮面';
    if (pageNum <= 23) return '三章 · 嘈嘈切切错杂弹';
    return '四章 · 唯见江心秋月白';
  };

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnimating) return;
      if (e.key === 'ArrowRight') {
        goToNextPage();
      } else if (e.key === 'ArrowLeft') {
        goToPrevPage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, isAnimating]);

  // Touch Swipe Gesture Detection
  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null || isAnimating) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const threshold = 50; 
    if (diffX > threshold) {
      goToNextPage();
    } else if (diffX < -threshold) {
      goToPrevPage();
    }
    touchStartX.current = null;
  };

  // Fullscreen support
  const toggleFullscreen = () => {
    setIsFullscreen(prev => !prev);
  };

  // Esc keyboard key support to exit custom fullscreen view
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const goToNextPage = () => {
    if (currentPage >= STORY_PAGES.length - 1 || isAnimating) return;
    setIsAnimating(true);
    playWindSwoosh();
    setDirection(1);
    setCurrentPage(prev => prev + 1);
    setTimeout(() => {
      setIsAnimating(false);
    }, 900);
  };

  const goToPrevPage = () => {
    if (currentPage <= 0 || isAnimating) return;
    setIsAnimating(true);
    playWindSwoosh();
    setDirection(-1);
    setCurrentPage(prev => prev - 1);
    setTimeout(() => {
      setIsAnimating(false);
    }, 900);
  };

  const jumpToPage = (index: number) => {
    if (index === currentPage || isAnimating) return;
    setIsAnimating(true);
    playWindSwoosh();
    setDirection(index > currentPage ? 1 : -1);
    setCurrentPage(index);
    setTimeout(() => {
      setIsAnimating(false);
    }, 900);
  };

  const currentBookData = STORY_PAGES[currentPage];

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 bg-[#0F1418] z-[99999] flex flex-col items-center justify-center select-none overflow-hidden p-2 sm:p-4">
        {/* Ambient background shading */}
        <div className="absolute inset-0 bg-radial-vignette opacity-60 pointer-events-none" />
        <div className="absolute inset-0 bg-paper-grain opacity-10 pointer-events-none z-10 mix-blend-overlay" />

        {/* Exit fullscreen button top right */}
        <button 
          onClick={() => setIsFullscreen(false)}
          className="absolute top-4 right-4 z-50 p-2.5 sm:p-3 bg-[#303B46]/70 hover:bg-[#7A4038]/85 border border-[#C8AA73]/35 rounded-full text-[#E6DDC8] hover:text-white transition-all duration-300 flex items-center justify-center shadow-2xl backdrop-blur"
          title="退出全屏"
        >
          <Minimize2 size={20} className="w-5 h-5 sm:w-6 sm:h-6 text-[#C8AA73] hover:text-[#E6DDC8]" />
        </button>

        {/* Left Click Navigation Chevron */}
        {currentPage > 0 && (
          <button
            onClick={goToPrevPage}
            disabled={isAnimating}
            className="absolute left-2 sm:left-6 p-3 sm:p-4 rounded-full bg-black/40 hover:bg-[#303B46]/70 border border-[#C8AA73]/25 text-[#C8AA73] hover:text-[#E6DDC8] transition-all duration-300 z-50 shadow-2xl backdrop-blur"
            title="上一页"
          >
            <ChevronLeft size={24} className="w-5 h-5 sm:w-7 sm:h-7" />
          </button>
        )}

        {/* Right Click Navigation Chevron */}
        {currentPage < STORY_PAGES.length - 1 && (
          <button
            onClick={goToNextPage}
            disabled={isAnimating}
            className="absolute right-2 sm:right-6 p-3 sm:p-4 rounded-full bg-black/40 hover:bg-[#303B46]/70 border border-[#C8AA73]/25 text-[#C8AA73] hover:text-[#E6DDC8] transition-all duration-300 z-50 shadow-2xl backdrop-blur"
            title="下一页"
          >
            <ChevronRight size={24} className="w-5 h-5 sm:w-7 sm:h-7" />
          </button>
        )}

        {/* Story page element completely filling screen responsibly with full view height aspect ratios */}
        <div className="relative w-full h-[85vh] max-w-full flex items-center justify-center p-2 sm:p-4">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={currentPage}
              custom={direction}
              variants={{
                enter: (dir: number) => ({
                  opacity: 0,
                  scale: 0.95,
                  x: dir > 0 ? 100 : -100
                }),
                center: {
                  opacity: 1,
                  scale: 1,
                  x: 0
                },
                exit: (dir: number) => ({
                  opacity: 0,
                  scale: 0.95,
                  x: dir > 0 ? -100 : 100
                })
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
              className="absolute w-full h-full flex items-center justify-center"
            >
              <img 
                src={STORY_PAGES[currentPage].imageUrl} 
                alt={STORY_PAGES[currentPage].title}
                className="max-w-full h-full object-contain filter brightness-[0.95] contrast-[1.02] shadow-[0_20px_60px_rgba(0,0,0,0.85)] border border-[#C8AA73]/20 rounded-sm"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation Ribbon */}
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-6 bg-[#303B46]/75 backdrop-blur border border-[#C8AA73]/30 px-6 py-2.5 rounded-full shadow-2xl select-none">
          <span className="text-[10px] sm:text-xs font-serif text-[#C8AA73] tracking-[0.25em]">第 {currentPage + 1} / {STORY_PAGES.length} 页</span>
          <div className="h-4 w-[1px] bg-[#C8AA73]/25" />
          <span className="text-[9px] sm:text-[10px] font-sans tracking-[0.15em] text-[#E6DDC8]/70 font-light">
            {getChapterTitle(currentPage + 1)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={bookContainerRef}
      className={`relative w-full min-h-[92vh] flex flex-col items-center justify-center py-12 px-4 md:px-12 bg-[#232D39] text-[#E6DDC8] select-none ${
        isFullscreen ? 'h-screen py-16' : ''
      }`}
      id="storybook-section"
    >
      {/* Handscroll Background ink shading & Traditional paper backing */}
      <div className="absolute inset-0 bg-radial-vignette opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-paper-grain opacity-5 pointer-events-none z-10" />

      {/* Chapter Title Head */}
      <div className="mb-6 text-center z-10 flex flex-col items-center">
        <div className="flex items-center space-x-2 text-[#C8AA73]">
          <BookOpen size={15} className="mr-0.5" />
          <span className="text-xs md:text-sm font-serif tracking-[0.4em] uppercase pl-1 shadow-text-gold">
            入画 · 余音千载
          </span>
        </div>
        <div className="h-[1.5px] w-24 bg-gradient-to-r from-transparent via-[#C8AA73]/50 to-transparent my-2" />
      </div>

      {/* Traditional Double Rod Wood Handscroll Viewport (横画长卷 / 收藏级古籍画页) */}
      <div 
        id="handscroll-viewport"
        className="relative w-full max-w-5xl aspect-[16/10] sm:aspect-[16/9] shadow-[0_30px_70px_rgba(0,0,0,0.9)] border-y border-[#C8AA73]/25 bg-[#171f27] overflow-hidden flex items-center rounded-sm"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Fine Silk texture inside backing */}
        <div className="absolute inset-0 bg-paper-grain opacity-10 mix-blend-overlay pointer-events-none z-20" />
        
        {/* Ambient Left & Right Inner Scroll Shading */}
        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/80 to-transparent pointer-events-none z-10" />
        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black/80 to-transparent pointer-events-none z-10" />

        {/* Traditional Thread Binding Spine (线装书脊 - Elegant Left-Bound Stitching System) */}
        <div className="absolute left-0 inset-y-0 w-8 sm:w-11 bg-gradient-to-r from-[#11171d] via-[#1d2630] to-[#2a3644] border-r border-[#C8AA73]/30 z-30 flex flex-col justify-around py-6 pointer-events-none shadow-2xl">
          {/* Suture threads binding loops */}
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="relative flex items-center justify-center w-full h-8">
              {/* Punch needle hole with dark ring wrapper */}
              <div className="w-2 h-2 rounded-full bg-black/95 border border-[#C8AA73]/35 shadow-inner" />
              {/* Delicate silk thread running diagonal wrap */}
              <div 
                className="absolute left-[6px] w-[26px] sm:w-[32px] h-[1.5px] bg-[#C8AA73]/55 origin-left shadow-sm"
                style={{ transform: 'rotate(-10deg)' }}
              />
            </div>
          ))}
          {/* Copper wrap reinforce corners */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#C8AA73]/80 bg-[#C8AA73]/15" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#C8AA73]/80 bg-[#C8AA73]/15" />
        </div>

        {/* Traditional Delicate Gold Metal corner hardware wrap on the outer folding side of pages */}
        <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none z-30 select-none">
          <svg className="w-full h-full" viewBox="0 0 40 40">
            <path d="M 12 0 L 40 28 L 40 0 Z" fill="#C8AA73" opacity="0.85" />
            <path d="M 16 0 L 40 24" stroke="#7A4038" strokeWidth="1.2" />
            <circle cx="31" cy="9" r="1.5" fill="#7A4038" />
          </svg>
        </div>
        <div className="absolute bottom-0 right-0 w-8 h-8 pointer-events-none z-30 select-none">
          <svg className="w-full h-full" viewBox="0 0 40 40">
            <path d="M 12 40 L 40 12 L 40 40 Z" fill="#C8AA73" opacity="0.85" />
            <path d="M 16 40 L 40 16" stroke="#7A4038" strokeWidth="1.2" />
            <circle cx="31" cy="31" r="1.5" fill="#7A4038" />
          </svg>
        </div>

        {/* Right side page deck stack thickness fibers overlay representing authentic vintage paper book stack depth */}
        <div className="absolute right-0 inset-y-0 w-2.5 md:w-3.5 bg-gradient-to-l from-[#0e1419] via-[#c8aa73]/15 to-[#1a232c] border-l border-[#C8AA73]/25 z-30 pointer-events-none flex flex-col justify-between py-2">
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="h-[0.5px] w-full bg-black/60" />
          ))}
        </div>

        {/* 3D Paper Viewport */}
        <div 
          className="w-full h-full overflow-hidden relative px-8 sm:px-12 flex items-center justify-center cursor-copy"
          style={{ perspective: 1800 }}
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={currentPage}
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute w-[91%] h-[91%] shrink-0 flex items-center justify-center rounded-sm overflow-hidden"
              style={{ 
                transformStyle: 'preserve-3d',
                transformOrigin: 'left center'
              }}
            >
              {/* Paper silk grain blending */}
              <div className="absolute inset-0 bg-paper-grain opacity-10 pointer-events-none z-20 mix-blend-overlay" />
              
              {/* Center spine gutter soft shadow for high-fidelity booklet aesthetic */}
              <div className="absolute left-0 inset-y-0 w-12 bg-gradient-to-r from-black/55 to-transparent pointer-events-none z-20" />
              
              {/* Outer edge book page folding glow/shading */}
              <div className="absolute right-0 inset-y-0 w-8 bg-gradient-to-l from-black/25 via-transparent to-transparent pointer-events-none z-20" />

              {/* Dynamic curling crease shadow layer */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-black/35 pointer-events-none z-25 mix-blend-multiply"
                initial={{ opacity: 0.7 }}
                animate={{ opacity: 0.15 }}
                exit={{ opacity: 0.7 }}
                transition={{ duration: 1.1 }}
              />

              {/* Watercolor painting image */}
              <img 
                src={STORY_PAGES[currentPage].imageUrl} 
                alt={STORY_PAGES[currentPage].title}
                className="w-full h-full object-cover filter brightness-[0.88] contrast-[1.02] shadow-xl border border-[#C8AA73]/15 rounded-sm"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Left Click Navigation Chevron */}
        {currentPage > 0 && (
          <button
            onClick={goToPrevPage}
            className="absolute left-10 p-3 rounded-full bg-black/50 hover:bg-black/75 border border-[#C8AA73]/25 text-[#C8AA73] hover:text-[#E6DDC8] transition-all duration-300 z-30 shadow-md backdrop-blur-sm scale-90 sm:scale-100"
            title="卷首一页"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        {/* Right Click Navigation Chevron */}
        {currentPage < STORY_PAGES.length - 1 && (
          <button
            onClick={goToNextPage}
            className="absolute right-10 p-3 rounded-full bg-black/50 hover:bg-black/75 border border-[#C8AA73]/25 text-[#C8AA73] hover:text-[#E6DDC8] transition-all duration-300 z-30 shadow-md backdrop-blur-sm scale-90 sm:scale-100"
            title="卷尾一页"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {/* Control Action Toolbar */}
      <div className="w-full max-w-5xl mt-6 flex justify-between items-center z-10 px-2 sm:px-4">
        
        {/* Page progress seal */}
        <div className="text-[11px] font-serif tracking-[0.2em] text-[#C8AA73] bg-[#7A4038]/5 border border-[#C8AA73]/25 px-3 py-1 rounded-[3px] select-none">
          页码 · <span className="text-sm font-serif font-bold text-[#E6DDC8] px-0.5">{currentPage + 1}</span> / {STORY_PAGES.length}
        </div>

        {/* Middle pagination dots/info label */}
        <div className="flex items-center space-x-6">
          <button 
            onClick={goToPrevPage}
            disabled={currentPage === 0 || isAnimating}
            className={`p-2 rounded-full border bg-[#303B46]/80 text-[#E6DDC8] hover:bg-[#7A4038]/20 transition-all ${
              currentPage === 0 ? 'opacity-20 cursor-not-allowed' : 'border-[#C8AA73]/30 hover:border-[#C8AA73]'
            }`}
          >
            <ChevronLeft size={15} />
          </button>

          <span className="text-[10px] font-sans tracking-[0.3em] uppercase text-[#E6DDC8]/65 font-light">
            {currentPage === 0 ? '初 启 长 卷' : currentPage === STORY_PAGES.length - 1 ? '卷 终 余 韵' : '展 卷 观 澜'}
          </span>

          <button 
            onClick={goToNextPage}
            disabled={currentPage === STORY_PAGES.length - 1 || isAnimating}
            className={`p-2 rounded-full border bg-[#303B46]/80 text-[#E6DDC8] hover:bg-[#7A4038]/20 transition-all ${
              currentPage === STORY_PAGES.length - 1 ? 'opacity-20 cursor-not-allowed' : 'border-[#C8AA73]/30 hover:border-[#C8AA73]'
            }`}
          >
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Fullscreen Button */}
        <button 
          onClick={toggleFullscreen}
          className="p-1.5 sm:px-3 text-[#E6DDC8] hover:text-[#C8AA73] border border-[#C8AA73]/20 hover:border-[#C8AA73]/60 bg-[#303B46]/45 hover:bg-[#232D39]/80 rounded transition-all flex items-center space-x-1 text-xs tracking-widest font-serif"
          title="全屏展卷"
        >
          {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          <span className="hidden sm:inline text-[11px] font-serif">{isFullscreen ? '退出全屏' : '全屏沉浸'}</span>
        </button>
      </div>

      {/* Horizontal Continuous Scroll Thumbnail Navigation Selector */}
      <div className="w-full max-w-5xl mt-6 px-4 py-5 bg-[#303B46]/25 border border-[#C8AA73]/15 rounded-md z-10 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-[#C8AA73]/10 pb-2">
          <div className="text-[10px] sm:text-[11px] font-serif text-[#C8AA73] tracking-[0.25em] uppercase whitespace-nowrap pl-1">
            画境手卷总览
          </div>
          <div className="text-[10px] font-serif text-[#E6DDC8]/50 tracking-wider">
            展读长卷 · 点选画帧或拖曳进度
          </div>
        </div>
        
        {/* Thumbnails list */}
        <div id="book-thumbnail-strip" className="flex items-center space-x-2.5 overflow-x-auto py-1.5 scrollbar-none max-w-full">
          {STORY_PAGES.map((page, idx) => {
            const isSelected = currentPage === idx;
            return (
              <div 
                key={idx}
                onClick={() => jumpToPage(idx)}
                className={`group relative w-[52px] sm:w-[68px] aspect-[16/10] cursor-pointer rounded-sm border transition-all duration-300 shrink-0 ${
                  isSelected 
                    ? 'border-[#C8AA73] scale-110 shadow-[0_0_8px_rgba(200,170,115,0.4)]' 
                    : 'border-[#586067]/40 hover:border-[#E6DDC8]/65 scale-95'
                }`}
              >
                {/* Micro Image */}
                <img 
                  src={page.imageUrl} 
                  alt={`页 ${idx + 1}`} 
                  className={`w-full h-full object-cover filter transition-all ${
                    isSelected ? 'brightness-[1.0]' : 'brightness-[0.45] group-hover:brightness-[0.7]'
                  }`}
                  referrerPolicy="no-referrer"
                />

                <div className="absolute inset-0 flex items-center justify-center bg-black/15">
                  <span className={`text-[10px] font-serif font-semibold tracking-tighter ${
                    isSelected ? 'text-[#C8AA73]' : 'text-white/60'
                  }`}>
                    {idx + 1}
                  </span>
                </div>

                {isSelected && (
                  <motion.div 
                    layoutId="thumbLine"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C8AA73]" 
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Brand New Redesigned Premium Gold Progress Bar */}
        <div className="flex flex-col gap-1 px-1 mt-1">
          <div 
            className="relative w-full h-[5px] bg-[#171f27] rounded-full cursor-pointer group/progress shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)] border border-[#C8AA73]/10"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const percentage = clickX / rect.width;
              const targetPage = Math.min(STORY_PAGES.length - 1, Math.max(0, Math.floor(percentage * STORY_PAGES.length)));
              jumpToPage(targetPage);
            }}
          >
            {/* The gold filling progress track with spring motion */}
            <motion.div 
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#7A4038] via-[#C8AA73] to-[#E6DDC8] rounded-full"
              style={{ width: `${((currentPage + 1) / STORY_PAGES.length) * 100}%` }}
              layoutId="storybookProgressTrack"
              transition={{ type: "spring", stiffness: 100, damping: 18 }}
            />

            {/* Premium Gold handle with traditional halo shadow */}
            <motion.div 
              className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#E6DDC8] border-2 border-[#7A4038] shadow-[0_0_8px_#C8AA73] cursor-grab active:cursor-grabbing flex items-center justify-center"
              style={{ left: `calc(${((currentPage + 1) / STORY_PAGES.length) * 100}% - 7px)` }}
              layoutId="storybookProgressHandle"
              transition={{ type: "spring", stiffness: 100, damping: 18 }}
            >
              <div className="w-1 h-1 rounded-full bg-[#7A4038]" />
            </motion.div>
          </div>

          <div className="flex justify-between items-center text-[9px] font-serif text-[#C8AA73]/65 tracking-wider mt-1 px-1">
            <span>司 马 悲 浔 阳</span>
            <span className="text-[#E6DDC8]/60 font-sans tracking-tight">第 {currentPage + 1} / {STORY_PAGES.length} 页</span>
            <span>乐 越 千 年 终</span>
          </div>
        </div>
      </div>
    </div>
  );
}
