import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import PipaIntro from './components/PipaIntro';
import StoryBook from './components/StoryBook';
import TextScroll from './components/TextScroll';
import ResonanceCave from './components/ResonanceCave';
import EndPage from './components/EndPage';
import RightTimelineNav from './components/RightTimelineNav';
import { Music, MapPin, Sparkles } from 'lucide-react';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [activeSection, setActiveSection] = useState('book');

  // Intersection Observer to track active section while scrolling
  useEffect(() => {
    if (!entered) return;

    const sections = [
      { id: 'book', selector: '#book-section' },
      { id: 'scroll', selector: '#textscroll-section' },
      { id: 'resonance', selector: '#resonance-section' }
    ];

    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -40% 0px', // active when section occupies center third of viewport
      threshold: 0.1
    };

    const observers = sections.map(sec => {
      const el = document.querySelector(sec.selector);
      if (!el) return null;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveSection(sec.id);
          }
        });
      }, observerOptions);

      observer.observe(el);
      return { observer, el };
    });

    return () => {
      observers.forEach(obs => {
        if (obs) obs.observer.unobserve(obs.el);
      });
    };
  }, [entered]);

  // Click handler for sidebar Chapters Navigation
  const handleSectionClick = (sectionId: string) => {
    if (sectionId === 'intro') {
      // Go back to the interactive Pipa intro
      setEntered(false);
      window.scrollTo(0, 0);
      return;
    }

    const mapping: Record<string, string> = {
      book: '#book-section',
      scroll: '#textscroll-section',
      resonance: '#resonance-section'
    };

    const targetSelector = mapping[sectionId];
    if (targetSelector) {
      const targetElement = document.querySelector(targetSelector);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(sectionId);
      }
    }
  };

  // Helper inside EndPage to jump down to treehole inputs
  const handleGoToTreehole = () => {
    const el = document.querySelector('#btn-trigger-post');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#232D39] text-[#E6DDC8] selection:bg-[#7A4038] selection:text-[#E6DDC8] overflow-x-hidden">
      
      {/* 1. Immersive Atmospheric Audio status floating badge */}
      {entered && (
        <div id="sticky-audio-guide" className="fixed top-6 left-6 z-40 hidden sm:flex items-center space-x-3 bg-[#232D39]/85 border border-[#C8AA73]/25 px-4 py-2.5 rounded-full shadow-lg backdrop-blur select-none">
          <div className="w-2.5 h-2.5 rounded-full bg-[#C8AA73] animate-pulse" />
          <Music size={12} className="text-[#C8AA73] animate-spin" style={{ animationDuration: '6s' }} />
          <span className="text-[10px] font-serif tracking-[0.2em] text-[#E6DDC8]/80 pl-0.5 whitespace-nowrap">
            余音 · 琵琶风物馆
          </span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {!entered ? (
          /* Introduction interactive threshold gate */
          <motion.div
            key="pipa-intro-pane"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -45, scale: 1.02 }}
            transition={{ duration: 1.0, ease: 'easeInOut' }}
            className="w-full h-screen"
          >
            <PipaIntro onEnterApp={() => setEntered(true)} />
          </motion.div>
        ) : (
          /* Scrolling Main Experience and exhibits */
          <motion.div
            key="main-scrolling-exhibits"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="relative"
          >
            {/* Soft parchment paper overlay filter representing aged silk page backing texture */}
            <div className="absolute inset-0 bg-paper-grain opacity-5 pointer-events-none z-10" />

            {/* A. RIGHT VERTICAL HIGH-END CHAPTER PROGRESS TIMELINE NAVIGATION */}
            <RightTimelineNav 
              activeSection={activeSection}
              onSectionClick={handleSectionClick}
              visible={entered}
            />

            {/* B. CORE SCROLL SECTIONS LIST */}
            
            {/* Section 1: 3D Book view -> 入画 */}
            <div id="book-section" className="w-full">
              <StoryBook />
            </div>

            {/* Section 2: Flowing ink long timeline lyrics -> 读诗 */}
            <div id="textscroll-section" className="w-full">
              <TextScroll />
            </div>

            {/* Section 3: Water lantern heart treehole -> 共鸣 */}
            <div id="resonance-section" className="w-full">
              <ResonanceCave />
            </div>

            {/* Section 4: Outro Sailboat end credits card -> 结尾 */}
            <div id="ending-page-section" className="w-full pb-16">
              <EndPage 
                onRestart={() => handleSectionClick('intro')} 
                onGoToTreehole={handleGoToTreehole}
              />
            </div>

            {/* C. MOBILE STICKY BOTTOM CHAPTER TAB DRAWER BAR */}
            <div 
              id="mobile-bottom-navbar"
              className="fixed bottom-0 inset-x-0 bg-[#232D39]/95 border-t border-[#C8AA73]/20 md:hidden z-45 flex justify-around items-center py-3 px-2 backdrop-blur-md select-none"
            >
              {[
                { id: 'intro', name: '闻弦' },
                { id: 'book', name: '入画' },
                { id: 'scroll', name: '读诗' },
                { id: 'resonance', name: '共鸣' }
              ].map(chapter => {
                const isActive = activeSection === chapter.id || (chapter.id === 'intro' && !entered);
                return (
                  <button
                    key={chapter.id}
                    onClick={() => handleSectionClick(chapter.id)}
                    className="relative flex flex-col items-center py-1 px-3 focus:outline-none"
                  >
                    <span className={`text-[12px] font-serif tracking-widest ${
                      isActive ? 'text-[#C8AA73] font-medium' : 'text-[#586067]'
                    }`}>
                      {chapter.name}
                    </span>
                    {/* Tiny cinnabar stamp line overlay */}
                    {isActive && (
                      <motion.div 
                        layoutId="mobileActiveLine"
                        className="w-4 h-[1.5px] bg-[#7A4038] mt-1 pr-1"
                      />
                    )}
                  </button>
                );
              })}
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
