import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface RightTimelineNavProps {
  activeSection: string;
  onSectionClick: (section: string) => void;
  visible: boolean;
}

interface Chapter {
  id: string;
  name: string;
  sub: string;
}

const CHAPTERS: Chapter[] = [
  { id: 'intro', name: '闻弦', sub: '听琴' },
  { id: 'book', name: '入画', sub: '展卷' },
  { id: 'scroll', name: '读诗', sub: '阅章' },
  { id: 'resonance', name: '共鸣', sub: '留心' }
];

export default function RightTimelineNav({ activeSection, onSectionClick, visible }: RightTimelineNavProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // If we are not visible (e.g. before full entry), we don't render or we fade out
  if (!visible) return null;

  return (
    <div 
      className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center space-y-8 select-none"
      id="right-timeline-nav"
    >
      {/* Vertical elegant connecting line */}
      <div className="absolute right-3.5 top-0 bottom-0 w-[1px] bg-[#C8AA73]/15 -z-10" />

      {CHAPTERS.map((chap, idx) => {
        const isActive = activeSection === chap.id;
        const isHovered = hoveredId === chap.id;

        return (
          <div
            key={chap.id}
            id={`nav-item-${chap.id}`}
            className="relative flex items-center justify-end cursor-pointer group py-2"
            onClick={() => onSectionClick(chap.id)}
            onMouseEnter={() => setHoveredId(chap.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Tooltip / Translation subtitle on hover */}
            <AnimatePresence>
              {(isHovered || isActive) && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: -6 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.3 }}
                  className="absolute right-12 text-[10px] font-sans tracking-[0.2em] text-[#C8AA73]/70 font-light flex items-center pr-2 whitespace-nowrap"
                >
                  {chap.sub}
                  <div className="w-1 h-1 rounded-full bg-[#C8AA73]/50 ml-1.5" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main traditional red-ink seal background under active/hover */}
            <div className="relative w-8 h-8 flex items-center justify-center">
              {/* Gold seal outline / Ink wash effect */}
              <AnimatePresence>
                {(isActive || isHovered) && (
                  <motion.div
                    layoutId="activeSeal"
                    initial={{ scale: 0.7, opacity: 0, rotate: -20 }}
                    animate={{ scale: 1, opacity: 0.85, rotate: 0 }}
                    exit={{ scale: 0.7, opacity: 0, rotate: 20 }}
                    transition={{ type: 'spring', stiffness: 150, damping: 15 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {/* Intricate ancient seal box pattern SVG */}
                    <div className="w-8 h-8 rounded-sm border border-[#7A4038]/50 bg-[#7A4038]/10 flex items-center justify-center relative">
                      {/* Corner markings for calligraphic look */}
                      <span className="absolute top-0.5 left-0.5 w-1 h-[1px] bg-[#C8AA73]/50" />
                      <span className="absolute top-0.5 left-0.5 w-[1px] h-1 bg-[#C8AA73]/50" />
                      <span className="absolute bottom-0.5 right-0.5 w-1 h-[1px] bg-[#C8AA73]/50" />
                      <span className="absolute bottom-0.5 right-0.5 w-[1px] h-1 bg-[#C8AA73]/50" />
                      {/* Inner ink-wash red spot */}
                      <div className="w-5 h-5 rounded-full bg-[#7A4038]/20 blur-[2px] absolute" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Minimal Hanzi Vertical character */}
              <span 
                className={`text-[12px] font-serif font-semibold tracking-widest relative z-10 transition-colors duration-300 ${
                  isActive 
                    ? 'text-[#C8AA73]' 
                    : isHovered 
                      ? 'text-[#E6DDC8]' 
                      : 'text-[#586067]'
                }`}
                style={{ writingMode: 'vertical-rl' }}
              >
                {chap.name}
              </span>
            </div>

            {/* Tiny timeline bullet point */}
            <div className="ml-3 relative flex items-center justify-center w-7 h-7">
              <motion.div 
                className={`w-1.5 h-1.5 rounded-full border transition-all duration-500 ${
                  isActive 
                    ? 'bg-[#C8AA73] border-[#C8AA73] scale-125 shadow-[0_0_6px_#C8AA73]' 
                    : 'bg-[#232D39] border-[#586067]/60 group-hover:border-[#C8AA73]'
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
